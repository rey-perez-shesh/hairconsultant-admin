"use client";

import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader, TodayChip } from "@/components/admin-shell";
import { ChartCard, DailyBars, FIGURE_STRIP, StatTile } from "@/components/charts";
import { BackfillButton, FACE_SHAPE_INK, FaceShapeTag, HaircutThumb, Stars } from "@/components/common";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/firebase";
import { formatDay, formatNumber, formatTime, shortDay } from "@/lib/format";
import { useDailyStats, useGlobalStats, useHaircuts } from "@/lib/hooks";
import { FACE_SHAPES, label, type Feedback, type GlobalStats, type Haircut } from "@/lib/model";

const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex min-h-38 flex-col gap-2 rounded-lg border bg-background/50 p-4">
      <div className="flex items-center gap-2">
        <span
          className="flex size-5.5 items-center justify-center rounded-sm bg-primary font-heading text-sm font-bold text-primary-foreground"
          aria-hidden
        >
          {n}
        </span>
        <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">{title}</span>
      </div>
      {children}
    </li>
  );
}

function Figure({ value, unit }: { value: string; unit?: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-heading text-[2.125rem] leading-none font-semibold tabular-nums">{value}</span>
      {unit && <span className="text-sm">{unit}</span>}
    </p>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[0.8125rem] text-muted-foreground">{children}</p>
);

/**
 * The app's loop in four steps, all time: a face is scanned, the scanner finds its shape, the
 * customer picks a style, and rates the app. The panel the thesis panel reads first.
 */
function FaceToRating({ stats, haircuts, loading }: { stats: GlobalStats | null; haircuts: Haircut[]; loading: boolean }) {
  const c = stats?.consultations;
  const total = c?.total ?? 0;
  const scans = c?.bySource?.FACE_SCAN ?? 0;
  const uploads = c?.bySource?.IMAGE_UPLOAD ?? 0;

  const shapes = FACE_SHAPES.map((shape) => ({ shape, count: c?.byFaceShape?.[shape] ?? 0 }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);
  const shapeTotal = shapes.reduce((sum, s) => sum + s.count, 0);
  const [topShape, ...otherShapes] = shapes;

  const chosen = Object.entries(c?.byHaircut ?? {})
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);
  const [topId, topCount] = chosen[0] ?? [];
  const nameOf = (id: string) => haircuts.find((h) => h.id === id)?.name ?? id;
  const topHaircut = haircuts.find((h) => h.id === topId);
  const tied = chosen.filter(([id, count]) => id !== topId && count === topCount).map(([id]) => nameOf(id));

  const f = stats?.feedback;
  const reviews = f?.total ?? 0;
  const average = reviews > 0 ? (f?.ratingSum ?? 0) / reviews : null;
  const satisfied = (f?.byRating?.["4"] ?? 0) + (f?.byRating?.["5"] ?? 0);

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>From face to rating</CardTitle>
        <CardDescription>Every consultation so far, from the scan to the customer&apos;s rating.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-38" />
            ))}
          </div>
        ) : (
          <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Step n={1} title="Scanned">
              <Figure value={formatNumber(total)} unit={total === 1 ? "consultation" : "consultations"} />
              {total > 0 ? (
                <>
                  <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                    <span className="bg-series-1" style={{ flexGrow: scans }} />
                    <span className="bg-series-1/40" style={{ flexGrow: uploads }} />
                  </div>
                  <Note>
                    {formatNumber(scans)} face scans · {formatNumber(uploads)} photo uploads
                  </Note>
                </>
              ) : (
                <Note>No consultations yet.</Note>
              )}
            </Step>

            <Step n={2} title="Face shape found">
              {topShape ? (
                <>
                  <Figure value={label(topShape.shape)} unit={`most common, ${percent(topShape.count, shapeTotal)}%`} />
                  <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                    {shapes.map(({ shape, count }) => (
                      <span key={shape} className={FACE_SHAPE_INK[shape]} style={{ flexGrow: count }} />
                    ))}
                  </div>
                  {otherShapes.length > 0 && (
                    <Note>
                      Then{" "}
                      {otherShapes
                        .slice(0, 2)
                        .map((s) => `${label(s.shape).toLowerCase()} ${percent(s.count, shapeTotal)}%`)
                        .join(" and ")}
                    </Note>
                  )}
                </>
              ) : (
                <Note>No face shapes recorded yet.</Note>
              )}
            </Step>

            <Step n={3} title="Style chosen">
              {topId ? (
                <div className="flex items-center gap-3">
                  {topHaircut && <HaircutThumb haircut={topHaircut} className="size-16 shrink-0" />}
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[1.0625rem] leading-snug font-semibold">{nameOf(topId)}</p>
                    <Note>
                      Top pick, chosen {formatNumber(topCount)} {topCount === 1 ? "time" : "times"}.
                      {tied.length > 0 &&
                        ` Tied with ${tied.slice(0, 2).join(" and ")}${tied.length > 2 ? ` and ${tied.length - 2} more` : ""}.`}
                    </Note>
                  </div>
                </div>
              ) : (
                <Note>No style chosen after a consultation yet.</Note>
              )}
            </Step>

            <Step n={4} title="Rated">
              {average !== null ? (
                <>
                  <Figure value={`${average.toFixed(1)} / 5`} unit={`from ${formatNumber(reviews)} ${reviews === 1 ? "review" : "reviews"}`} />
                  <Stars rating={Math.round(average)} />
                  <Note>{percent(satisfied, reviews)}% rated it 4 or 5 stars</Note>
                </>
              ) : (
                <Note>No reviews yet.</Note>
              )}
            </Step>
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

export default function OverviewPage() {
  const { data: stats, loading } = useGlobalStats();
  const { data: daily, loading: dailyLoading } = useDailyStats(30);
  const { data: haircuts, loading: haircutsLoading } = useHaircuts();
  const [recentFeedback, setRecentFeedback] = useState<Feedback[] | null>(null);

  useEffect(
    () =>
      onSnapshot(query(collection(db, "feedback"), orderBy("createdAtEpochMillis", "desc"), limit(5)), (snap) =>
        setRecentFeedback(snap.docs.map((d) => ({ ...(d.data() as Omit<Feedback, "id">), id: d.id }))),
      ),
    [],
  );

  const sum = (rows: typeof daily, field: "newUsers" | "consultations" | "aiRequests") =>
    rows.reduce((total, row) => total + (row[field] ?? 0), 0);
  const last7 = daily.slice(-7);
  const feedbackTotal = stats?.feedback?.total ?? 0;
  const avgRating = feedbackTotal > 0 ? (stats?.feedback?.ratingSum ?? 0) / feedbackTotal : null;
  const consultationsSeries = daily.map((d) => ({ label: shortDay(d.date), value: d.consultations ?? 0 }));
  // Same rule as the Catalogue: a style without the isActive field (not upgraded yet) is visible.
  const activeStyles = haircuts.filter((h) => h.isActive !== false).length;

  const faceShapes = FACE_SHAPES.map((shape) => ({ shape, count: stats?.consultations?.byFaceShape?.[shape] ?? 0 }));
  const faceShapeTotal = faceShapes.reduce((total, f) => total + f.count, 0);

  return (
    <>
      <PageHeader
        title="Overview"
        description="How HairConsultant is being used right now."
        actions={
          <>
            <TodayChip />
            <BackfillButton />
          </>
        }
      />

      {!loading && !stats && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>No stats yet</CardTitle>
            <CardDescription>
              Stats are counted by Cloud Functions as users scan, upload and review. To include everything recorded
              before the functions were deployed, recalculate once.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BackfillButton label="Calculate stats now" />
          </CardContent>
        </Card>
      )}

      <div className={`${FIGURE_STRIP} grid-cols-2 md:grid-cols-3 xl:grid-cols-6`}>
        <StatTile
          label="Users"
          loading={loading || dailyLoading}
          value={formatNumber(stats?.users?.total)}
          hint={`+${formatNumber(sum(last7, "newUsers"))} in the last 7 days`}
        />
        <StatTile label="Consultations" loading={loading} value={formatNumber(stats?.consultations?.total)} hint="All time" />
        <StatTile
          label="Last 7 days"
          loading={dailyLoading}
          value={formatNumber(sum(last7, "consultations"))}
          hint="Consultations"
        />
        <StatTile
          label="Satisfaction"
          loading={loading}
          value={avgRating === null ? "—" : `${avgRating.toFixed(1)} / 5`}
          hint={`${formatNumber(feedbackTotal)} reviews`}
        />
        <StatTile label="Active styles" loading={haircutsLoading} value={formatNumber(activeStyles)} hint="Shown in the app" />
        <StatTile
          label="AI stylist"
          loading={dailyLoading}
          value={formatNumber(sum(last7, "aiRequests"))}
          hint="Requests, last 7 days"
        />
      </div>

      <FaceToRating stats={stats} haircuts={haircuts} loading={loading || haircutsLoading} />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_384px]">
        <div className="min-w-0 space-y-6">
          <ChartCard
            title="Consultations per day"
            description="Face scans and photo uploads over the last 30 days, Philippine time. Today is in brass."
            data={consultationsSeries}
            valueLabel="Consultations"
            emptyText="No consultations in the last 30 days."
            loading={dailyLoading}
          >
            <DailyBars data={consultationsSeries} valueLabel="Consultations" />
          </ChartCard>

          <Card>
            <CardHeader>
              <CardTitle>Face shapes scanned</CardTitle>
              <CardDescription>All consultations, by the face shape the scanner found</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-20 w-full" />
              ) : faceShapeTotal === 0 ? (
                <p className="text-sm text-muted-foreground">No scans recorded yet.</p>
              ) : (
                <>
                  <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                    {faceShapes.map(({ shape, count }) =>
                      count > 0 ? (
                        <span key={shape} className={FACE_SHAPE_INK[shape]} style={{ flexGrow: count }} />
                      ) : null,
                    )}
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-y-3 sm:grid-cols-5">
                    {faceShapes.map(({ shape, count }) => (
                      <div key={shape}>
                        <dt>
                          <FaceShapeTag shape={shape} label={label(shape)} className="text-[0.8125rem]" />
                        </dt>
                        <dd className="mt-1 font-heading text-[1.625rem] leading-none font-semibold tabular-nums">
                          {Math.round((count / faceShapeTotal) * 100)}%
                          <span className="ml-1.5 font-sans text-xs font-normal text-muted-foreground">{formatNumber(count)}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Latest feedback</CardTitle>
            <CardDescription>{loading ? "Loading reviews…" : `${formatNumber(feedbackTotal)} reviews in total`}</CardDescription>
          </CardHeader>
          <CardContent>
            {recentFeedback === null ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentFeedback.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet. They appear here as soon as someone rates a style in the app.</p>
            ) : (
              <ol className="-my-1">
                {recentFeedback.map((f) => (
                  <li key={f.id} className="space-y-1 border-b py-3 last:border-b-0">
                    <div className="flex items-center justify-between gap-3">
                      <Stars rating={f.rating} />
                      <time className="text-xs text-muted-foreground">
                        {formatDay(f.createdAtEpochMillis)}, {formatTime(f.createdAtEpochMillis)}
                      </time>
                    </div>
                    <p className="line-clamp-2 text-sm">
                      {f.comment || <span className="text-muted-foreground">No comment</span>}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            <Link href="/feedback" className={buttonVariants({ variant: "outline", className: "mt-3 w-full" })}>
              View all feedback
            </Link>
          </CardContent>
        </Card>
      </div>

      <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Sparkles className="size-3.5" /> Totals update live as the app writes data.
      </p>
    </>
  );
}
