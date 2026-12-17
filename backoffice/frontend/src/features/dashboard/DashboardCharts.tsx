import { Link } from "@tanstack/react-router";
import { useId, type CSSProperties, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  SUBMISSION_KINDS,
  type DailyCount,
  type SubmissionKind,
  type SubmissionStatsByKind,
  type WeeklySubmissionStats,
} from "@/lib/api/types";
import type { CollectionDefinition } from "@/lib/collections";

// Graphiques du tableau de bord : une couleur par thème, des libellés courts et des infobulles
// lisibles. Recharts rend le SVG, Tailwind gère le cadre.

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
] as const;

// Une couleur par rôle : la teinte reste la même d'un graphique à l'autre.
const TREND_COLOR = CHART_COLORS[0];
const PUBLISHED_COLOR = CHART_COLORS[1];
const STATUS_COLOR = CHART_COLORS[2];
const DRAFT_COLOR = CHART_COLORS[3];

// Une couleur fixe par type de demande : même teinte dans l'anneau et les barres hebdomadaires.
const SUBMISSION_KIND_COLORS: Record<SubmissionKind, string> = {
  contact: CHART_COLORS[0],
  training_application: CHART_COLORS[1],
  job_application: CHART_COLORS[2],
  spontaneous_application: CHART_COLORS[3],
  partnership_request: CHART_COLORS[4],
};

const AXIS_TICK = { fill: "var(--color-muted-foreground)", fontSize: 12 } as const;
const GRID_STROKE = "var(--color-border)";

// Recharts ne reconnaît `<Tooltip>` que posé directement dans le graphique (il compare le nom du
// composant) : un composant intermédiaire serait ignoré. On partage donc seulement ses styles.
const TOOLTIP_STYLE = {
  contentStyle: {
    backgroundColor: "var(--color-popover)",
    border: "1px solid var(--color-border)",
    borderRadius: "0.75rem",
    color: "var(--color-popover-foreground)",
    fontSize: "0.8125rem",
    boxShadow: "0 12px 24px -12px rgb(0 0 0 / 0.35)",
  },
  labelStyle: { color: "var(--color-muted-foreground)", fontWeight: 600 },
  itemStyle: { color: "var(--color-foreground)" },
} satisfies Record<string, CSSProperties>;

const numberFormat = new Intl.NumberFormat("fr-FR");
const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});
const fullDayFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const weekTickFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const weekLongFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const formatCount = (value: number) => numberFormat.format(value);
const formatDay = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));
const formatFullDay = (date: string) => fullDayFormat.format(new Date(`${date}T00:00:00Z`));
const formatWeekTick = (date: string) => weekTickFormat.format(new Date(`${date}T00:00:00Z`));
const formatWeekLong = (date: string) =>
  `Semaine du ${weekLongFormat.format(new Date(`${date}T00:00:00Z`))}`;
const demandeLabel = (count: number) => (count > 1 ? "demandes" : "demande");

function isSubmissionKind(value: unknown): value is SubmissionKind {
  return (SUBMISSION_KINDS as readonly unknown[]).includes(value);
}

function ChartEmpty({ children }: { children: ReactNode }) {
  return (
    <p className="grid h-60 place-items-center text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

/** Courbe des demandes reçues jour par jour sur les 30 derniers jours. */
export function SubmissionsTrendChart({ trend }: { trend: DailyCount[] }) {
  // `useId` contient des caractères réservés en CSS : on les retire pour l'identifiant du dégradé SVG.
  const gradientId = `submissions-trend-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const total = trend.reduce((sum, point) => sum + point.count, 0);
  if (total === 0) return <ChartEmpty>Aucune demande reçue sur les 30 derniers jours.</ChartEmpty>;

  return (
    <div>
      <p className="mb-4 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold tabular-nums text-foreground">
          {formatCount(total)}
        </span>
        <span className="text-sm text-muted-foreground">{demandeLabel(total)} sur 30 jours</span>
      </p>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            accessibilityLayer
            title="Demandes reçues par jour sur les 30 derniers jours"
            data={trend}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={TREND_COLOR} stopOpacity={0.35} />
                <stop offset="95%" stopColor={TREND_COLOR} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={GRID_STROKE} strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDay}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              minTickGap={26}
            />
            <YAxis
              allowDecimals={false}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip
              {...TOOLTIP_STYLE}
              labelFormatter={(label) => formatFullDay(String(label))}
              formatter={(value) => [formatCount(Number(value)), "Demandes"]}
            />
            <Area
              type="monotone"
              dataKey="count"
              name="Demandes"
              stroke={TREND_COLOR}
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only">
        {trend.map((point) => `${formatFullDay(point.date)} : ${point.count}`).join(", ")}
      </p>
    </div>
  );
}

interface WeeklyTooltipPayload {
  dataKey?: string | number | undefined;
  value?: number | string | undefined;
}

function WeeklySubmissionsTooltip({
  active,
  payload,
  label,
  labelFor,
}: {
  active?: boolean | undefined;
  payload?: readonly WeeklyTooltipPayload[] | undefined;
  label?: string | number | undefined;
  labelFor: (kind: SubmissionKind) => string;
}) {
  if (!active || !payload?.length || label === undefined) return null;
  const entries = payload.flatMap((entry) => {
    const count = Number(entry.value ?? 0);
    return isSubmissionKind(entry.dataKey) && count > 0 ? [{ kind: entry.dataKey, count }] : [];
  });
  if (entries.length === 0) return null;
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <div className="min-w-52 rounded-xl border border-border bg-popover p-3 text-xs text-popover-foreground shadow-xl">
      <p className="font-semibold text-foreground">{formatWeekLong(String(label))}</p>
      <p className="mt-1 text-muted-foreground">
        {formatCount(total)} {demandeLabel(total)}
      </p>
      <ul className="mt-2 space-y-1.5">
        {entries.map((entry) => (
          <li key={entry.kind} className="flex items-center justify-between gap-4">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: SUBMISSION_KIND_COLORS[entry.kind] }}
                aria-hidden="true"
              />
              <span className="truncate">{labelFor(entry.kind)}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums">{formatCount(entry.count)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Barres empilées des demandes reçues par semaine, une couleur par type. */
export function WeeklySubmissionsChart({
  weeks,
  labelFor,
}: {
  weeks: WeeklySubmissionStats[];
  labelFor: (kind: SubmissionKind) => string;
}) {
  const totalsByKind = Object.fromEntries(SUBMISSION_KINDS.map((kind) => [kind, 0])) as Record<
    SubmissionKind,
    number
  >;
  for (const week of weeks) {
    for (const entry of week.byKind) totalsByKind[entry.kind] += entry.count;
  }
  const total = SUBMISSION_KINDS.reduce((sum, kind) => sum + totalsByKind[kind], 0);
  if (total === 0)
    return <ChartEmpty>Aucune demande reçue sur les 8 dernières semaines.</ChartEmpty>;

  const data = weeks.map((week) => {
    const row: Record<SubmissionKind | "week", string | number> = {
      week: week.week,
      contact: 0,
      training_application: 0,
      job_application: 0,
      spontaneous_application: 0,
      partnership_request: 0,
    };
    for (const entry of week.byKind) row[entry.kind] = entry.count;
    return row;
  });

  return (
    <div>
      <ul
        className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm"
        aria-label="Légende des types de demandes"
      >
        {SUBMISSION_KINDS.map((kind) => (
          <li key={kind} className="inline-flex items-center gap-2 text-muted-foreground">
            <span
              className="size-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: SUBMISSION_KIND_COLORS[kind] }}
              aria-hidden="true"
            />
            {labelFor(kind)}
            <span className="font-semibold tabular-nums text-foreground">
              {formatCount(totalsByKind[kind])}
            </span>
          </li>
        ))}
      </ul>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            accessibilityLayer
            title="Demandes reçues par semaine et par type sur les 8 dernières semaines"
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            barCategoryGap="22%"
          >
            <CartesianGrid vertical={false} stroke={GRID_STROKE} strokeDasharray="3 3" />
            <XAxis
              dataKey="week"
              tickFormatter={formatWeekTick}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={12}
            />
            <YAxis
              allowDecimals={false}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={32}
            />
            <Tooltip
              content={<WeeklySubmissionsTooltip labelFor={labelFor} />}
              cursor={{ fill: "var(--color-muted)", opacity: 0.45 }}
              wrapperStyle={{ outline: "none" }}
            />
            {SUBMISSION_KINDS.map((kind) => (
              <Bar
                key={kind}
                dataKey={kind}
                name={labelFor(kind)}
                stackId="demandes"
                fill={SUBMISSION_KIND_COLORS[kind]}
                maxBarSize={44}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only">
        {weeks
          .map((week) => {
            const details = week.byKind
              .map((entry) => `${labelFor(entry.kind)} : ${formatCount(entry.count)}`)
              .join(", ");
            return `${formatWeekLong(week.week)} : ${formatCount(week.total)} ${demandeLabel(week.total)}${
              details ? ` (${details})` : ""
            }`;
          })
          .join(" ; ")}
      </p>
    </div>
  );
}

/** Anneau de répartition des demandes par type, avec une légende qui mène aux demandes filtrées. */
export function SubmissionsByKindChart({
  rows,
  labelFor,
}: {
  rows: SubmissionStatsByKind[];
  labelFor: (kind: SubmissionKind) => string;
}) {
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  if (total === 0) return <ChartEmpty>Aucune demande pour le moment.</ChartEmpty>;

  const data = rows.map((row) => ({
    kind: row.kind,
    name: labelFor(row.kind),
    value: row.total,
    color: SUBMISSION_KIND_COLORS[row.kind],
  }));

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer title="Répartition des demandes par type">
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="60%"
              outerRadius="88%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.kind} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              {...TOOLTIP_STYLE}
              formatter={(value, name) => [
                `${formatCount(Number(value))} ${demandeLabel(Number(value))}`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-3xl font-extrabold tabular-nums text-foreground">
              {formatCount(total)}
            </p>
            <p className="text-xs text-muted-foreground">{demandeLabel(total)}</p>
          </div>
        </div>
      </div>
      <ul className="space-y-2">
        {data.map((entry) => (
          <li key={entry.kind} className="flex items-center gap-2 text-sm">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            <Link
              to="/demandes"
              search={{ kind: entry.kind }}
              title={entry.name}
              className="min-w-0 flex-1 truncate hover:underline"
            >
              {entry.name}
            </Link>
            <span className="shrink-0 font-semibold tabular-nums text-foreground">
              {formatCount(entry.value)}
            </span>
            <span className="w-10 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
              {Math.round((entry.value / total) * 100)} %
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface ContentStatusRow {
  collection: CollectionDefinition;
  published: number;
  draft: number;
}

function ChartLegend({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-muted-foreground">
      <span
        className="size-2.5 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {label}
      <span className="font-semibold tabular-nums text-foreground">{formatCount(value)}</span>
    </span>
  );
}

/** Barres empilées des contenus publiés et brouillons, collection par collection. */
export function ContentStatusChart({ rows }: { rows: ContentStatusRow[] }) {
  const published = rows.reduce((sum, row) => sum + row.published, 0);
  const draft = rows.reduce((sum, row) => sum + row.draft, 0);
  if (rows.length === 0) return <ChartEmpty>Aucun contenu à afficher.</ChartEmpty>;

  const data = rows.map((row) => ({
    name: row.collection.label,
    published: row.published,
    draft: row.draft,
  }));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <ChartLegend color={PUBLISHED_COLOR} label="Publiés" value={published} />
        <ChartLegend color={DRAFT_COLOR} label="Brouillons" value={draft} />
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            accessibilityLayer
            title="Contenus publiés et brouillons par collection"
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
            barCategoryGap={10}
          >
            <CartesianGrid horizontal={false} stroke={GRID_STROKE} strokeDasharray="3 3" />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={136}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              {...TOOLTIP_STYLE}
              cursor={{ fill: "var(--color-muted)", opacity: 0.4 }}
              formatter={(value, name) => [formatCount(Number(value)), name]}
            />
            <Bar
              dataKey="published"
              name="Publiés"
              stackId="contenus"
              fill={PUBLISHED_COLOR}
              radius={[4, 0, 0, 4]}
            />
            <Bar
              dataKey="draft"
              name="Brouillons"
              stackId="contenus"
              fill={DRAFT_COLOR}
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only">
        {data
          .map(
            (row) =>
              `${row.name} : ${formatCount(row.published)} publié(s), ${formatCount(row.draft)} brouillon(s)`,
          )
          .join(", ")}
      </p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {rows.map(({ collection }) => (
          <li key={collection.key}>
            <Link
              to="/contenus/$collection"
              params={{ collection: collection.key }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground transition hover:border-brand-green hover:text-foreground"
            >
              <collection.Icon aria-hidden="true" className="size-3.5 text-brand-green" />
              {collection.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Barres horizontales du nombre de demandes par statut de traitement. */
export function SubmissionsStatusChart({
  rows,
  labelFor,
}: {
  rows: { value: string; count: number }[];
  labelFor: (status: string) => string;
}) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  if (total === 0) return <ChartEmpty>Aucune demande pour le moment.</ChartEmpty>;

  const data = rows.map((row) => ({ name: labelFor(row.value), count: row.count }));

  return (
    <div className="w-full" style={{ height: Math.max(data.length * 34 + 24, 220) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          accessibilityLayer
          title="Demandes par statut de traitement"
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
          barCategoryGap={8}
        >
          <CartesianGrid horizontal={false} stroke={GRID_STROKE} strokeDasharray="3 3" />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={122}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            {...TOOLTIP_STYLE}
            cursor={{ fill: "var(--color-muted)", opacity: 0.4 }}
            formatter={(value) => [formatCount(Number(value)), "Demandes"]}
          />
          <Bar dataKey="count" name="Demandes" fill={STATUS_COLOR} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <p className="sr-only">
        {data
          .map((row) => `${row.name} : ${formatCount(row.count)} ${demandeLabel(row.count)}`)
          .join(", ")}
      </p>
    </div>
  );
}
