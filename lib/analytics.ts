import { searchPrograms, type Program } from "./catalog";
export type AnalyticsProgram = Omit<Program, "raw">;
export const QUALITY_FIELDS = [
  "eligibility",
  "documents",
  "apply",
  "updated",
] as const;
export type QualityField = (typeof QUALITY_FIELDS)[number];
export type Filters = {
  categories: string[];
  agency: string;
  population: string;
  query: string;
  from: string;
  to: string;
  quality: string;
};
export const EMPTY_FILTERS: Filters = {
  categories: [],
  agency: "",
  population: "",
  query: "",
  from: "",
  to: "",
  quality: "",
};
export function populations(p: AnalyticsProgram): string[] {
  return [
    ...new Set(
      p.population
        .replace(/,\s*(regardless of [^,]+)/gi, " — $1")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
}
export function hasField(p: AnalyticsProgram, key: QualityField) {
  return key === "updated"
    ? /^\d{4}-\d{2}-\d{2}$/.test(p.updated)
    : Boolean(p[key]?.trim());
}
export function filterAnalytics(
  list: AnalyticsProgram[],
  f: Filters,
): AnalyticsProgram[] {
  return searchPrograms(list, f.query, "All programs").filter(
    (p) =>
      (!f.categories.length || f.categories.includes(p.category)) &&
      (!f.agency || p.agency === f.agency) &&
      (!f.population || populations(p).includes(f.population)) &&
      (!f.from || (Boolean(p.updated) && p.updated >= f.from)) &&
      (!f.to || (Boolean(p.updated) && p.updated <= f.to)) &&
      (!f.quality ||
        (f.quality === "complete"
          ? QUALITY_FIELDS.every((k) => hasField(p, k))
          : f.quality === "incomplete"
            ? QUALITY_FIELDS.some((k) => !hasField(p, k))
            : QUALITY_FIELDS.includes(f.quality as QualityField) &&
              !hasField(p, f.quality as QualityField))),
  );
}
export function groupCount(
  list: AnalyticsProgram[],
  key: "category" | "agency" | "population" | "month",
): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of list) {
    const keys =
      key === "population"
        ? populations(p)
        : [
            key === "month"
              ? p.updated?.slice(0, 7) || "Unknown"
              : p[key] || "Unknown",
          ];
    for (const k of keys) counts.set(k, (counts.get(k) || 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
export function qualitySummary(list: AnalyticsProgram[]) {
  const fields = QUALITY_FIELDS.map((key) => ({
    key,
    present: list.filter((p) => hasField(p, key)).length,
    missing: list.filter((p) => !hasField(p, key)).length,
  }));
  const complete = list.filter((p) =>
    QUALITY_FIELDS.every((k) => hasField(p, k)),
  ).length;
  const present = fields.reduce((s, f) => s + f.present, 0);
  return {
    fields,
    complete,
    incomplete: list.length - complete,
    coverage: list.length
      ? Math.round((present / (list.length * QUALITY_FIELDS.length)) * 100)
      : 0,
  };
}
export function ageInDays(updated: string, snapshot: string): number | null {
  if (!updated) return null;
  const delta =
    (Date.parse(snapshot + "T00:00:00Z") - Date.parse(updated + "T00:00:00Z")) /
    86400000;
  return Number.isFinite(delta) ? Math.floor(delta) : null;
}
export function reportParams(f: Filters, page: string) {
  const p = new URLSearchParams({ view: "analytics", report: page });
  if (f.categories.length) p.set("categories", f.categories.join(","));
  if (f.agency) p.set("agency", f.agency);
  if (f.population) p.set("population", f.population);
  if (f.from) p.set("from", f.from);
  if (f.to) p.set("to", f.to);
  if (f.quality) p.set("quality", f.quality);
  return p;
}
export function readReportParams(p: URLSearchParams): Filters {
  return {
    ...EMPTY_FILTERS,
    categories: (p.get("categories") || "").split(",").filter(Boolean),
    agency: p.get("agency") || "",
    population: p.get("population") || "",
    from: p.get("from") || "",
    to: p.get("to") || "",
    quality: p.get("quality") || "",
  };
}
