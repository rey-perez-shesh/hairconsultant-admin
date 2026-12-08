"use client";

import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BrandMark } from "@/components/admin-shell";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/admin-api";
import { auth } from "@/lib/firebase";

/** Four of the app's own styles, shown in gold-ringed wells on the brand panel. */
const SHOWCASE = [
  { src: "/thumbs/thumb_curtains.webp", name: "Curtains" },
  { src: "/thumbs/thumb_french_crop.webp", name: "French Crop" },
  { src: "/thumbs/thumb_shaggy_wolfcut.webp", name: "Shaggy Wolfcut" },
  { src: "/thumbs/thumb_long_wavy.webp", name: "Long Wavy Hair" },
];

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [loading, user, router]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    if (!email.trim()) {
      toast.info("Enter your email first.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      toast.success("Password reset email sent.");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] bg-background lg:grid-cols-2 lg:grid-rows-none">
      <section className="relative flex flex-col justify-between gap-6 overflow-hidden bg-sidebar px-6 pt-6 pb-10 lg:gap-10 text-sidebar-foreground sm:px-12 lg:px-16 lg:pt-12 lg:pb-16">
        <div className="flex items-center gap-3">
          <BrandMark className="size-11" />
          <div className="leading-tight">
            <p className="font-heading text-[1.375rem] font-bold tracking-[0.04em] uppercase">HairConsultant</p>
            <p className="text-[0.8125rem] text-sidebar-muted">Admin dashboard</p>
          </div>
        </div>

        <div className="max-w-xl space-y-5">
          <h1 className="font-heading text-[2.25rem] leading-[0.98] font-bold tracking-[0.02em] text-balance uppercase sm:text-6xl">
            The shop&apos;s back room
          </h1>
          <p className="hidden text-lg leading-relaxed text-sidebar-muted sm:block">
            Edit the styles the app recommends, see which face shapes the scanner finds, and read what customers say.
          </p>
          <ul className="hidden flex-wrap gap-4 pt-2 sm:flex" aria-label="Styles from the app">
            {SHOWCASE.map(({ src, name }) => (
              <li
                key={name}
                className="thumb-well flex size-18 items-center justify-center rounded-full ring-2 ring-brand-gold sm:size-21"
                // Light wells on the navy panel in both modes, so the dark hair stays visible.
                style={{ "--well": "#e8e6df", "--well-lamp": "#f7f6f2" } as React.CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={name} className="size-[78%] object-contain" />
              </li>
            ))}
          </ul>
        </div>

        <p className="hidden text-[0.8125rem] text-sidebar-muted lg:block">For salon staff and the app&apos;s owners.</p>
        <div className="pole-stripe absolute inset-x-0 bottom-0 h-2.5" aria-hidden />
      </section>

      <section className="flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-sm animate-in fade-in-0 zoom-in-[0.98] duration-300 ease-out">
          <form onSubmit={submit} className="space-y-5 rounded-lg border bg-card p-8 shadow-(--card-shadow)">
            <div className="space-y-1.5">
              <h2 className="font-heading text-4xl leading-none font-bold tracking-[0.02em] uppercase">Sign in</h2>
              <p className="text-[0.9375rem] text-muted-foreground">Use your admin account.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                className="h-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  className="text-sm font-semibold text-highlight underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                  onClick={resetPassword}
                >
                  Forgot password?
                </button>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                className="h-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="h-11 w-full text-[0.9375rem]" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </Button>
            <p className="text-[0.8125rem] text-muted-foreground">Only accounts with admin access can open the dashboard.</p>
          </form>
        </div>
      </section>
    </div>
  );
}
