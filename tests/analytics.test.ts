import test from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_FILTERS,
  filterAnalytics,
  groupCount,
  qualitySummary,
  ageInDays,
  reportParams,
  readReportParams,
  type AnalyticsProgram,
} from "../lib/analytics";
function record(
  id: string,
  changes: Partial<AnalyticsProgram>,
): AnalyticsProgram {
  return {
    id,
    name: id,
    title: "Program",
    description: "Food support",
    category: "Food",
    agency: "Agency A",
    population: "Families, Families",
    eligibility: "Requirements",
    documents: "ID",
    apply: "Apply online",
    help: "Contact",
    details: "Published details",
    url: "https://example.gov",
    updated: "2026-07-01",
    source: "https://example.gov/source",
    ...changes,
  };
}
const rows = [
  record("a", {}),
  record("b", {
    category: "Healthcare",
    agency: "Agency B",
    population: "Older adults",
    documents: "",
    updated: "2026-01-01",
  }),
  record("c", {
    population: "Families, Older adults",
    eligibility: "",
    updated: "",
  }),
];
test("slicers intersect, while selected categories use OR", () => {
  assert.deepEqual(
    filterAnalytics(rows, {
      ...EMPTY_FILTERS,
      categories: ["Food", "Healthcare"],
      population: "Older adults",
      agency: "Agency B",
    }).map((p) => p.id),
    ["b"],
  );
  assert.deepEqual(
    filterAnalytics(rows, { ...EMPTY_FILTERS, from: "2026-06-01" }).map(
      (p) => p.id,
    ),
    ["a"],
  );
  assert.equal(
    filterAnalytics(rows, { ...EMPTY_FILTERS, categories: ["Housing"] }).length,
    0,
  );
});
test("quality coverage uses field slots, not a misleading record percentage", () => {
  const s = qualitySummary(rows);
  assert.equal(s.coverage, 75);
  assert.equal(s.complete, 1);
  assert.equal(s.incomplete, 2);
  assert.equal(s.fields.find((f) => f.key === "documents")?.missing, 1);
  assert.equal(qualitySummary([]).coverage, 0);
  assert.deepEqual(
    filterAnalytics(rows, { ...EMPTY_FILTERS, quality: "documents" }).map(
      (p) => p.id,
    ),
    ["b"],
  );
});
test("category totals reconcile; overlapping population labels are counted once per record", () => {
  assert.equal(
    groupCount(rows, "category").reduce((n, g) => n + g.count, 0),
    3,
  );
  assert.equal(
    groupCount(rows, "population").find((g) => g.name === "Families")?.count,
    2,
  );
  assert.equal(
    groupCount(rows, "population").find((g) => g.name === "Older adults")
      ?.count,
    2,
  );
  assert.equal(
    groupCount(rows, "month").find((g) => g.name === "Unknown")?.count,
    1,
  );
});
test("population qualifiers do not become fictitious standalone groups", () => {
  const groups = groupCount(
    [
      record("qualified", {
        population: "All New Yorkers, regardless of immigration status",
      }),
    ],
    "population",
  );
  assert.deepEqual(groups, [
    { name: "All New Yorkers — regardless of immigration status", count: 1 },
  ]);
});
test("shared reports restore public slicers without exposing private keyword searches", () => {
  const f = {
    ...EMPTY_FILTERS,
    categories: ["Food"],
    population: "Families",
    query: "private question",
    quality: "incomplete",
    from: "2026-01-01",
  };
  const p = reportParams(f, "quality");
  assert.equal(p.get("query"), null);
  assert.equal(p.toString().includes("private"), false);
  assert.deepEqual(readReportParams(p), { ...f, query: "" });
});
test("source freshness distinguishes snapshot age, missing dates, and future dates", () => {
  assert.equal(ageInDays("2026-10-26", "2026-10-26"), 0);
  assert.equal(ageInDays("2026-10-27", "2026-10-26"), -1);
  assert.equal(ageInDays("", "2026-10-26"), null);
  assert.equal(ageInDays("not-a-date", "2026-10-26"), null);
});
