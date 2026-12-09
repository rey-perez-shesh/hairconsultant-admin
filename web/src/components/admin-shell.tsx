"use client";

import { sendEmailVerification, signOut } from "firebase/auth";
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Moon,
  Scissors,
  ShieldCheck,
  Sun,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { StorageStatus } from "@/components/storage-status";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/admin-api";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/catalogue", label: "Catalogue", icon: Scissors },
  { href: "/users", label: "Users", icon: Users },
  { href: "/feedback", label: "Feedback", icon: MessageSquareHeart },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admins", label: "Admins & audit", icon: ShieldCheck },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Ghost icon button for the navy sidebar: cream icon, a faint cream wash on hover. */
const ON_NAVY_ICON = "size-10 text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground aria-expanded:bg-white/10 aria-expanded:text-sidebar-foreground focus-visible:ring-sidebar-ring/60";

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      className={ON_NAVY_ICON}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

/** Shown to signed-in accounts without the admin claim: verification + first-admin setup. */
function NoAccess() {
  const { user, refreshClaims } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const claim = async () => {
    setBusy(true);
    try {
      await refreshClaims();
      await api.bootstrapAdmin();
      await refreshClaims();
      toast.success("You're now an admin.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>No admin access</CardTitle>
          <CardDescription>
            {user.email} is signed in but isn&apos;t an admin. Ask an existing admin to add you under
            &ldquo;Admins &amp; audit&rdquo;.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            First-time setup: if this is the bootstrap email set in <code>functions/.env</code>, verify it, then claim the
            first admin role.
          </p>
          <div className="flex flex-wrap gap-2">
            {!user.emailVerified && (
              <Button
                variant="outline"
                onClick={() =>
                  sendEmailVerification(user)
                    .then(() => toast.success("Verification email sent. Open the link, then come back."))
                    .catch((error) => toast.error(errorMessage(error)))
                }
              >
                Send verification email
              </Button>
            )}
            <Button onClick={claim} disabled={busy}>
              {busy ? "Checking…" : "Claim first admin role"}
            </Button>
            <Button variant="ghost" onClick={() => signOut(auth)}>
              Sign out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Fades each page in, rising a few pixels, whenever the address changes; the sidebar stays put.
 * Runs before the new page is painted, so it never shows for a frame first. Reduced motion keeps
 * the fade and drops the rise, as everywhere else.
 */
function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const page = ref.current;
    if (!page || typeof page.animate !== "function") return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation = page.animate(
      still
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
      { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
    return () => animation.cancel();
  }, [pathname]);

  return <div ref={ref}>{children}</div>;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  }
  if (!isAdmin) return <NoAccess />;

  const nav = (
    <nav aria-label="Dashboard sections" className="flex flex-col gap-1 px-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
            className={cn(
              "flex h-10 items-center gap-3 rounded-md px-3 text-[0.9375rem] font-medium text-sidebar-foreground transition-colors duration-150 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-sidebar-ring",
              active && "bg-sidebar-accent font-semibold text-sidebar-accent-foreground hover:bg-sidebar-accent",
            )}
          >
            <Icon
              className={cn("size-[1.125rem] text-sidebar-muted", active && "text-sidebar-accent-foreground")}
              strokeWidth={1.8}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="mx-3 flex items-center gap-0.5 rounded-lg bg-white/6 py-1 pr-1 pl-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={user.email ?? ""}>
          {user.email}
        </p>
        <p className="text-xs text-sidebar-muted">Admin</p>
      </div>
      <ThemeToggle />
      <Button
        variant="ghost"
        size="icon"
        className={ON_NAVY_ICON}
        aria-label="Sign out"
        title="Sign out"
        onClick={() => signOut(auth)}
      >
        <LogOut />
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-sidebar-border bg-sidebar pb-4 text-sidebar-foreground lg:flex">
        <Brand />
        <div className="pole-stripe" aria-hidden />
        <div className="flex-1 pt-4">{nav}</div>
        {footer}
      </aside>

      <header className="sticky top-0 z-30 bg-sidebar text-sidebar-foreground lg:hidden">
        <div className="flex h-15 items-center justify-between pr-2">
          <Brand />
          <Button
            variant="ghost"
            size="icon"
            className={ON_NAVY_ICON}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
        <div className="pole-stripe" aria-hidden />
      </header>
      {menuOpen && (
        <div className="fixed inset-x-0 top-[66px] z-20 space-y-4 bg-sidebar py-3 text-sidebar-foreground shadow-[0_16px_32px_-16px_rgb(0_0_0/0.35)] animate-in fade-in-0 slide-in-from-top-2 duration-200 ease-out lg:hidden">
          {nav}
          {footer}
        </div>
      )}

      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8 xl:px-10">
        <StorageStatus />
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}

/** The app's mark: gold scissors in a navy disc with a gold ring, over the name in signage capitals. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-navy text-brand-gold ring-2 ring-brand-gold",
        className,
      )}
      aria-hidden
    >
      <Scissors className="size-5" strokeWidth={1.8} />
    </span>
  );
}

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 px-5 py-4 focus-visible:outline-2 focus-visible:outline-sidebar-ring lg:pt-5"
    >
      <BrandMark />
      <span className="leading-tight">
        <span className="block font-heading text-[1.3125rem] font-bold tracking-[0.04em] uppercase">HairConsultant</span>
        <span className="block text-[0.8125rem] text-sidebar-muted">Admin dashboard</span>
      </span>
    </Link>
  );
}

function subscribeClock(onTick: () => void) {
  const timer = setInterval(onTick, 30_000);
  return () => clearInterval(timer);
}

/** Today's date and the live time in Philippine time, as a chip for the Overview header. */
export function TodayChip() {
  // Snapshot is the current 30-second bucket, so it stays stable between ticks; null on the server.
  const bucket = useSyncExternalStore(subscribeClock, () => Math.floor(Date.now() / 30_000), () => null);
  if (bucket === null) return null;
  const now = new Date(bucket * 30_000);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", ...options }).format(now);
  return (
    <time
      dateTime={now.toISOString()}
      className="inline-flex h-8 items-center gap-2 rounded-full border bg-card pr-3 pl-2.5 text-sm text-muted-foreground"
    >
      <span className="size-1.5 rounded-full bg-highlight" aria-hidden />
      <span className="font-medium text-foreground">{part({ weekday: "short", day: "numeric", month: "short" })}</span>
      {part({ hour: "numeric", minute: "2-digit" })} PHT
    </time>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="font-heading text-[2.25rem] leading-none font-bold tracking-[0.02em] text-balance uppercase md:text-[2.75rem]">
          {title}
        </h1>
        {description && <p className="mt-2 text-[0.9375rem] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
