"use client";

import { Box, LayoutGrid, List, Pencil, Plus, Search, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin-shell";
import { filterOptions, OptionSelect } from "@/components/filter-select";
import { FaceShapeTag, HaircutThumb } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { errorMessage } from "@/lib/admin-api";
import { setHaircutActive, upgradeLegacyHaircuts } from "@/lib/catalogue";
import { useHaircuts } from "@/lib/hooks";
import {
  AR_TYPE_LABELS,
  AR_TYPES,
  GENDER_STYLES,
  HAIR_LENGTHS,
  HAIR_TEXTURES,
  isUpgraded,
  label,
  type Haircut,
} from "@/lib/model";
import { cn } from "@/lib/utils";

type View = "lookbook" | "table";
const VIEW_KEY = "catalogue-view";
const viewListeners = new Set<() => void>();

function subscribeView(onChange: () => void) {
  viewListeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    viewListeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Lookbook or table, remembered in this browser. */
function useCatalogueView(): [View, (view: View) => void] {
  const view = useSyncExternalStore<View>(
    subscribeView,
    () => (localStorage.getItem(VIEW_KEY) === "table" ? "table" : "lookbook"),
    () => "lookbook",
  );
  const setView = (next: View) => {
    localStorage.setItem(VIEW_KEY, next);
    viewListeners.forEach((listener) => listener());
  };
  return [view, setView];
}

function ArBadge({ haircut }: { haircut: Haircut }) {
  const type = haircut.arType ?? "AUTO";
  if (type === "NONE") return <Badge variant="outline" className="bg-card">No try-on</Badge>;
  if (type === "AUTO") return <Badge variant="secondary">App default</Badge>;
  return (
    <Badge>
      {type === "GLB" ? <Box /> : <Sparkles />}
      {type === "GLB" ? "3D" : "DeepAR"}
      {haircut.arAssetUrl ? ` v${haircut.arAssetVersion}` : " (no file)"}
    </Badge>
  );
}

/** Shown until every legacy document has the fields the dashboard edits. */
function SetupCard({ haircuts }: { haircuts: Haircut[] }) {
  const legacyCount = haircuts.filter((h) => !isUpgraded(h)).length;
  const [busy, setBusy] = useState(false);

  if (legacyCount === 0) return null;

  const upgrade = async () => {
    setBusy(true);
    try {
      const count = await upgradeLegacyHaircuts(haircuts);
      toast.success(`Upgraded ${count} styles.`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Finish catalogue setup</CardTitle>
        <CardDescription>
          The app used to copy its built-in catalogue into Firestore. This one-time step makes those styles fully
          editable here.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p>
          <span className="font-semibold">Upgrade {legacyCount} styles</span>{" "}
          <span className="text-muted-foreground">— adds visibility, order and try-on settings.</span>
        </p>
        <Button onClick={upgrade} disabled={busy}>
          <Wand2 /> {busy ? "Upgrading…" : "Upgrade"}
        </Button>
      </CardContent>
    </Card>
  );
}

const editHref = (h: Haircut) => `/catalogue/edit?id=${encodeURIComponent(h.id)}`;

/** One style as a lookbook card: its picture in the lit well, what it is, who it suits, and its switch. */
function StyleCard({ haircut: h, onToggle }: { haircut: Haircut; onToggle: (h: Haircut, active: boolean) => void }) {
  const hidden = h.isActive === false;
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-(--card-shadow)">
      <div className="relative">
        <HaircutThumb
          haircut={h}
          className={cn("aspect-4/3 w-full rounded-none", hidden && "[&_img]:opacity-45 [&_img]:grayscale")}
          imageClassName="h-[84%] w-[72%]"
        />
        <div className="absolute top-2.5 right-2.5">
          <ArBadge haircut={h} />
        </div>
        {hidden && (
          <Badge variant="attention" className="absolute top-2.5 left-2.5">
            Hidden
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-4 py-3.5">
        <Link href={editHref(h)} className="text-[1.0625rem] leading-snug font-semibold hover:underline">
          {h.name}
        </Link>
        <p className="text-[0.8125rem] text-muted-foreground">
          {label(h.length)} · {label(h.texture)} · {label(h.genderStyle)}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {(h.recommendedFaceShapes ?? []).map((shape) => (
            <FaceShapeTag key={shape} shape={shape} label={label(shape)} className="text-[0.8125rem]" />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t py-1 pr-1 pl-4">
        <div className="flex items-center gap-2.5 text-[0.8125rem] text-muted-foreground">
          <Switch
            checked={!hidden}
            disabled={!isUpgraded(h)}
            onCheckedChange={(checked) => onToggle(h, checked)}
            aria-label={`Show ${h.name} in the app`}
          />
          {hidden ? "Hidden" : "Visible"}
        </div>
        <div className="flex items-center gap-1">
          {typeof h.sortOrder === "number" && (
            <span className="text-xs text-muted-foreground tabular-nums">Order {h.sortOrder}</span>
          )}
          <Link href={editHref(h)} className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label={`Edit ${h.name}`}>
            <Pencil />
          </Link>
        </div>
      </div>
    </li>
  );
}

function ViewSwitch({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  const option = (value: View, text: string, icon: React.ReactNode) => (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={view === value}
      onClick={() => onChange(value)}
      className={cn(
        "h-7 px-2.5 text-muted-foreground hover:bg-transparent",
        view === value && "bg-card text-foreground shadow-sm hover:bg-card",
      )}
    >
      {icon}
      {text}
    </Button>
  );
  return (
    <div role="group" aria-label="Catalogue view" className="flex rounded-lg bg-secondary p-[3px]">
      {option("lookbook", "Lookbook", <LayoutGrid />)}
      {option("table", "Table", <List />)}
    </div>
  );
}

export default function CataloguePage() {
  const { data: haircuts, loading, error } = useHaircuts();
  const [view, setView] = useCatalogueView();
  const [search, setSearch] = useState("");
  const [length, setLength] = useState("ALL");
  const [texture, setTexture] = useState("ALL");
  const [gender, setGender] = useState("ALL");
  const [arType, setArType] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return haircuts.filter(
      (h) =>
        (!q || h.name.toLowerCase().includes(q) || h.id.toLowerCase().includes(q)) &&
        (length === "ALL" || h.length === length) &&
        (texture === "ALL" || h.texture === texture) &&
        (gender === "ALL" || h.genderStyle === gender) &&
        (arType === "ALL" || (h.arType ?? "AUTO") === arType) &&
        (status === "ALL" || (status === "ACTIVE") === (h.isActive !== false)),
    );
  }, [haircuts, search, length, texture, gender, arType, status]);

  const toggle = async (haircut: Haircut, active: boolean) => {
    try {
      await setHaircutActive(haircut, active);
      toast.success(`${haircut.name} is now ${active ? "visible" : "hidden"} in the app.`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const emptyText =
    haircuts.length === 0
      ? "No styles in Firestore yet. Open the app once (it seeds the bundled catalogue) or add a style."
      : "No styles match these filters.";

  return (
    <>
      <PageHeader
        title="Catalogue"
        description={`${haircuts.length} styles · ${haircuts.filter((h) => h.isActive !== false).length} visible in the app`}
        actions={
          <>
            <ViewSwitch view={view} onChange={setView} />
            <Link href="/catalogue/edit" className={buttonVariants()}>
              <Plus /> New style
            </Link>
          </>
        }
      />

      {!loading && <SetupCard haircuts={haircuts} />}

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name or id"
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search styles"
          />
        </div>
        <OptionSelect ariaLabel="Length" value={length} onChange={setLength} options={filterOptions("All lengths", HAIR_LENGTHS, label)} />
        <OptionSelect ariaLabel="Texture" value={texture} onChange={setTexture} options={filterOptions("All textures", HAIR_TEXTURES, label)} />
        <OptionSelect ariaLabel="Style for" value={gender} onChange={setGender} options={filterOptions("All genders", GENDER_STYLES, label)} />
        <OptionSelect
          ariaLabel="Try-on"
          value={arType}
          onChange={setArType}
          options={filterOptions("All try-on types", AR_TYPES, (v) => AR_TYPE_LABELS[v as keyof typeof AR_TYPE_LABELS])}
        />
        <OptionSelect
          ariaLabel="Visibility"
          value={status}
          onChange={setStatus}
          options={{ ALL: "Visible and hidden", ACTIVE: "Visible only", HIDDEN: "Hidden only" }}
        />
      </div>

      {error && <p className="mb-4 text-sm text-destructive">Couldn&apos;t load the catalogue: {error}</p>}

      {view === "lookbook" ? (
        <>
          {!loading && filtered.length === 0 && (
            <Card>
              <CardContent className="py-6 text-center text-sm text-muted-foreground">{emptyText}</CardContent>
            </Card>
          )}
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
            {loading &&
              Array.from({ length: 8 }, (_, i) => (
                <li key={i} className="overflow-hidden rounded-lg border bg-card">
                  <Skeleton className="aspect-4/3 w-full rounded-none" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </li>
              ))}
            {filtered.map((h) => (
              <StyleCard key={h.id} haircut={h} onToggle={toggle} />
            ))}
          </ul>
        </>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16" />
                <TableHead>Style</TableHead>
                <TableHead className="hidden md:table-cell">Length · Texture</TableHead>
                <TableHead className="hidden lg:table-cell">Face shapes</TableHead>
                <TableHead className="hidden sm:table-cell">Try-on</TableHead>
                <TableHead className="hidden sm:table-cell text-right">Order</TableHead>
                <TableHead>Visible</TableHead>
                <TableHead className="hidden w-12 sm:table-cell" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading &&
                Array.from({ length: 6 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={8}>
                      <Skeleton className="h-10 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                    {emptyText}
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((h) => (
                <TableRow key={h.id} className={h.isActive === false ? "[&_img]:opacity-50 [&_img]:grayscale" : undefined}>
                  <TableCell>
                    <HaircutThumb haircut={h} className="size-12" />
                  </TableCell>
                  <TableCell>
                    <Link href={editHref(h)} className="font-semibold hover:underline">
                      {h.name}
                    </Link>
                    {h.isActive === false && (
                      <Badge variant="attention" className="ml-2 align-middle">
                        Hidden
                      </Badge>
                    )}
                    <div className="font-mono text-xs text-muted-foreground">{h.id}</div>
                    <div className="text-xs text-muted-foreground md:hidden">
                      {label(h.length)} · {label(h.texture)}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {label(h.length)} · {label(h.texture)}
                    <div className="text-xs text-muted-foreground">{label(h.genderStyle)}</div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {(h.recommendedFaceShapes ?? []).map((shape) => (
                        <FaceShapeTag key={shape} shape={shape} label={label(shape)} />
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <ArBadge haircut={h} />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-right tabular-nums">{h.sortOrder ?? "—"}</TableCell>
                  <TableCell>
                    <Switch
                      checked={h.isActive !== false}
                      disabled={!isUpgraded(h)}
                      onCheckedChange={(checked) => toggle(h, checked)}
                      aria-label={`Show ${h.name} in the app`}
                    />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Link
                      href={editHref(h)}
                      className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                      aria-label={`Edit ${h.name}`}
                    >
                      <Pencil />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  );
}
