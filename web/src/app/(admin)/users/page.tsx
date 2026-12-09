"use client";

import { collection, getDocs, limit, orderBy, query, where, type Query } from "firebase/firestore";
import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin-shell";
import { StatusBadge } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { errorMessage } from "@/lib/admin-api";
import { db } from "@/lib/firebase";
import { formatDate, formatNumber } from "@/lib/format";
import { useGlobalStats } from "@/lib/hooks";
import { usePagedQuery } from "@/lib/paged";
import { label, type UserProfile } from "@/lib/model";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 25;
/** Matches fetched per spelling; a full batch means there may be more, so the page says so. */
const SEARCH_LIMIT = 25;

type Status = "all" | "active" | "disabled";

/**
 * Spellings to try for a username prefix. Firestore compares text exactly and the app stores
 * usernames as typed, so "ana" alone would miss "Ana".
 */
function nameSpellings(term: string) {
  const lower = term.toLowerCase();
  return [...new Set([term, lower, lower.charAt(0).toUpperCase() + lower.slice(1)])];
}

function startsWith(field: "email" | "username", prefix: string): Query {
  return query(
    collection(db, "users"),
    where(field, ">=", prefix),
    where(field, "<=", `${prefix}`),
    orderBy(field),
    limit(SEARCH_LIMIT),
  );
}

type SearchResult = { term: string; rows: UserProfile[]; capped: boolean };

/** Users whose email or username starts with [term], merged and sorted by name; null while loading. */
function useUserSearch(term: string): SearchResult | null {
  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    if (!term) return;
    let active = true;
    const queries = [startsWith("email", term.toLowerCase()), ...nameSpellings(term).map((s) => startsWith("username", s))];
    Promise.all(queries.map((q) => getDocs(q)))
      .then((snaps) => {
        if (!active) return;
        const byId = new Map<string, UserProfile>();
        for (const snap of snaps) {
          for (const d of snap.docs) byId.set(d.id, { ...(d.data() as Omit<UserProfile, "id">), id: d.id });
        }
        const nameOf = (u: UserProfile) => (u.username || u.email || "").toLowerCase();
        setResult({
          term,
          rows: [...byId.values()].sort((a, b) => nameOf(a).localeCompare(nameOf(b))),
          capped: snaps.some((snap) => snap.size === SEARCH_LIMIT),
        });
      })
      .catch((error) => {
        if (!active) return;
        toast.error(errorMessage(error));
        setResult({ term, rows: [], capped: false });
      });
    return () => {
      active = false;
    };
  }, [term]);

  return term && result?.term === term ? result : null;
}

/** All / Active / Disabled, with the same lights as the status badges. */
function StatusFilter({ value, onChange }: { value: Status; onChange: (value: Status) => void }) {
  const option = (status: Status, text: string, light?: string) => (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={value === status}
      onClick={() => onChange(status)}
      className={cn(
        "h-7 px-2.5 text-muted-foreground hover:bg-transparent",
        value === status && "bg-card text-foreground shadow-sm hover:bg-card",
      )}
    >
      {light && <span className={cn("size-2 rounded-full", light)} aria-hidden />}
      {text}
    </Button>
  );
  return (
    <div role="group" aria-label="Account status" className="flex w-fit rounded-lg bg-secondary p-[3px]">
      {option("all", "All")}
      {option("active", "Active", "bg-status-on")}
      {option("disabled", "Disabled", "bg-status-off")}
    </div>
  );
}

export default function UsersPage() {
  const { data: stats } = useGlobalStats();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState<Status>("all");

  // Disabled accounts carry disabled: true, so Firestore can list just those. Active ones can't be
  // asked for directly ("!=" skips the many profiles without the field), so they're filtered here.
  const disabledOnly = status === "disabled";
  const browse = useMemo(
    () =>
      disabledOnly
        ? query(collection(db, "users"), where("disabled", "==", true))
        : query(collection(db, "users"), orderBy("createdAtEpochMillis", "desc")),
    [disabledOnly],
  );
  const paged = usePagedQuery<UserProfile>(browse, PAGE_SIZE);
  const found = useUserSearch(term);

  const searching = term !== "";
  const matchesStatus = (u: UserProfile) => status === "all" || (status === "disabled") === (u.disabled === true);
  const source = searching
    ? (found?.rows ?? [])
    : disabledOnly
      ? [...paged.rows].sort((a, b) => (b.createdAtEpochMillis ?? 0) - (a.createdAtEpochMillis ?? 0))
      : paged.rows;
  const rows = source.filter(matchesStatus);
  const loading = searching ? found === null : paged.loading;

  const statusWord = status === "all" ? "" : `${status} `;
  const emptyText = searching
    ? `No ${statusWord}users whose name or email starts with “${term}”.`
    : status === "disabled"
      ? "No disabled accounts."
      : status === "active" && paged.hasMore
        ? "No active users in what's loaded so far."
        : "No users yet.";

  return (
    <>
      <PageHeader
        title="Users"
        description={`${formatNumber(stats?.users?.total)} registered app users`}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form
          className="flex w-full max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setTerm(search.trim());
          }}
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-8"
              placeholder="Name or email starts with…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search by name or email"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
          {searching && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearch("");
                setTerm("");
              }}
            >
              Clear
            </Button>
          )}
        </form>
        <StatusFilter value={status} onChange={setStatus} />
      </div>

      {searching && found && (
        <p className="mb-3 text-sm text-muted-foreground" role="status">
          {found.capped
            ? `Showing the first ${formatNumber(rows.length)} matches. Type more of the name or email to narrow it down.`
            : `${formatNumber(rows.length)} ${rows.length === 1 ? "match" : "matches"}.`}
        </p>
      )}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead className="hidden md:table-cell">Gender</TableHead>
              <TableHead className="hidden lg:table-cell">Preferred hair</TableHead>
              <TableHead className="hidden sm:table-cell">Joined</TableHead>
              <TableHead className="hidden sm:table-cell">Last active</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-8" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  {emptyText}
                </TableCell>
              </TableRow>
            )}
            {rows.map((u) => (
              <TableRow key={u.id} className="relative">
                <TableCell>
                  <Link href={`/users/detail?uid=${encodeURIComponent(u.id)}`} className="font-medium after:absolute after:inset-0">
                    {u.username || "(no username)"}
                  </Link>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{label(u.gender)}</TableCell>
                <TableCell className="hidden lg:table-cell">
                  {u.preferredHairLength || u.preferredHairTexture
                    ? [label(u.preferredHairLength), label(u.preferredHairTexture)].join(" · ")
                    : "—"}
                </TableCell>
                <TableCell className="hidden sm:table-cell">{formatDate(u.createdAtEpochMillis)}</TableCell>
                <TableCell className="hidden sm:table-cell">{formatDate(u.lastActiveAtEpochMillis)}</TableCell>
                <TableCell>
                  <StatusBadge disabled={u.disabled === true} />
                </TableCell>
                <TableCell>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="mt-4 flex justify-center">
        {!searching && paged.hasMore && (
          <Button variant="outline" disabled={paged.loadingMore} onClick={paged.loadMore}>
            {paged.loadingMore ? "Loading…" : "Load more"}
          </Button>
        )}
        {loading && rows.length === 0 && (
          <p className="text-sm text-muted-foreground">{searching ? "Searching…" : "Loading…"}</p>
        )}
      </div>
    </>
  );
}
