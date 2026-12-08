"use client";

import { ImageOff, RefreshCw, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/admin-api";
import { formatNumber } from "@/lib/format";
import { bundledThumbnail, displayThumbnail, type Haircut } from "@/lib/model";
import { cn } from "@/lib/utils";

export function BackfillButton({ label = "Recalculate stats" }: { label?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="outline"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const counts = await api.backfillStats();
          toast.success(
            `Stats rebuilt from ${formatNumber(counts.users)} users, ${formatNumber(counts.consultations)} consultations and ${formatNumber(counts.feedback)} reviews.`,
          );
        } catch (error) {
          toast.error(errorMessage(error));
        } finally {
          setBusy(false);
        }
      }}
    >
      <RefreshCw className={busy ? "animate-spin" : undefined} />
      {busy ? "Recalculating…" : label}
    </Button>
  );
}

/** An account's status with a light: green for Active, red for Disabled. The word carries the meaning too. */
export function StatusBadge({ disabled }: { disabled: boolean }) {
  return (
    <Badge variant={disabled ? "attention" : "secondary"} className="gap-1.5 pl-1.5">
      <span
        className={cn(
          "size-2 rounded-full ring-2",
          disabled ? "bg-status-off ring-status-off/25" : "bg-status-on ring-status-on/25",
        )}
        aria-hidden
      />
      {disabled ? "Disabled" : "Active"}
    </Badge>
  );
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={n <= rating ? "size-3.5 fill-highlight text-highlight" : "size-3.5 text-muted-foreground/35"}
        />
      ))}
    </span>
  );
}

/**
 * Controlled confirmation dialog. With [confirmText], the action stays disabled until that exact
 * text is typed (used for irreversible deletes).
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  destructive = false,
  confirmText,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  actionLabel: string;
  destructive?: boolean;
  confirmText?: string;
  onConfirm: () => Promise<void> | void;
}) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const blocked = confirmText !== undefined && typed.trim() !== confirmText;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setTyped("");
        onOpenChange(next);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {confirmText !== undefined && (
          <div className="space-y-2 text-sm">
            <p>
              Type <span className="font-mono font-medium">{confirmText}</span> to confirm.
            </p>
            <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus />
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            disabled={blocked || busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                setTyped("");
                onOpenChange(false);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Working…" : actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Fixed ink per face shape, used on every tag, chart and filter so a shape reads the same everywhere. */
export const FACE_SHAPE_INK: Record<string, string> = {
  OVAL: "bg-face-oval",
  ROUND: "bg-face-round",
  SQUARE: "bg-face-square",
  HEART: "bg-face-heart",
  DIAMOND: "bg-face-diamond",
};

/**
 * A haircut's picture in the app's lit well. Tries the uploaded thumbnail, then the dashboard's copy
 * of the app drawable (so built-in styles still show while Storage is down), then a placeholder.
 */
export function HaircutThumb({
  haircut,
  className,
  imageClassName = "size-[88%]",
}: {
  haircut: Pick<Haircut, "thumbnailUrl" | "imageUrl">;
  className?: string;
  imageClassName?: string;
}) {
  const sources = [displayThumbnail(haircut), bundledThumbnail(haircut.imageUrl)].filter(
    (src, i, all): src is string => Boolean(src) && all.indexOf(src) === i,
  );
  const [failed, setFailed] = useState<string[]>([]);
  const src = sources.find((s) => !failed.includes(s));
  return (
    <div
      className={cn("thumb-well flex items-center justify-center overflow-hidden rounded-md text-muted-foreground", className)}
      title={src ? undefined : "No picture for this style yet"}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt=""
          className={cn("object-contain", imageClassName)}
          loading="lazy"
          onError={() => setFailed((f) => [...f, src])}
        />
      ) : (
        <ImageOff className="size-5" aria-hidden />
      )}
    </div>
  );
}

export function FaceShapeTag({ shape, label, className = "text-xs" }: { shape: string; label: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${className}`}>
      <span className={`size-2 rounded-[2px] ${FACE_SHAPE_INK[shape] ?? "bg-muted-foreground"}`} aria-hidden />
      {label}
    </span>
  );
}
