"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  Database,
  Filter,
  Layers3,
  LayoutDashboard,
  PanelRightOpen,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { CATEGORIES, csvCell } from "@/lib/catalog";
import {
  ageInDays,
  EMPTY_FILTERS,
  filterAnalytics,
  groupCount,
  hasField,
  populations,
  QUALITY_FIELDS,
  qualitySummary,
  readReportParams,
  reportParams,
  type AnalyticsProgram,
  type Filters,
} from "@/lib/analytics";
type Page = "overview" | "populations" | "quality";
const COLORS: Record<string, string> = {
  Food: "#6b8b51",
  Healthcare: "#c6795b",
  Housing: "#628f9b",
  Transportation: "#d1a245",
  Money: "#8b7fa9",
  Family: "#b69676",
  Education: "#719c87",
};
const FIELD_LABELS = {
  eligibility: "Eligibility",
  documents: "Documents",
  apply: "Application",
  updated: "Source date",
};
export function AnalyticsWorkspace({
  programs,
  snapshot,
  open,
}: {
  programs: AnalyticsProgram[];
  snapshot: string;
  open: (p: AnalyticsProgram) => void;
}) {
  const params = useSearchParams();
  const incomingReport = reportParams(
    readReportParams(new URLSearchParams(params.toString())),
    params.get("report") || "overview",
  ).toString();
  const [f, setF] = useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = useState<Page>("overview");
  const [filterOpen, setFilterOpen] = useState(true);
  const [blade, setBlade] = useState<AnalyticsProgram | null>(null);
  const [toast, setToast] = useState("");
  const [sort, setSort] = useState<"name" | "newest" | "missing">("name");
  const [limit, setLimit] = useState(15);
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const report = new URLSearchParams(incomingReport);
    setF(readReportParams(report));
    const p = report.get("report");
    if (p === "overview" || p === "populations" || p === "quality") setPage(p);
  }, [incomingReport]);
  useEffect(() => {
    if (blade) drawer.current?.showModal();
    else drawer.current?.close();
  }, [blade]);
  useEffect(() => {
    setLimit(15);
  }, [f]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(id);
  }, [toast]);
  const list = useMemo(() => filterAnalytics(programs, f), [programs, f]);
  const categoryFacet = useMemo(
    () =>
      groupCount(
        filterAnalytics(programs, { ...f, categories: [] }),
        "category",
      ),
    [programs, f],
  );
  const populationFacet = useMemo(
    () =>
      groupCount(
        filterAnalytics(programs, { ...f, population: "" }),
        "population",
      ),
    [programs, f],
  );
  const agencies = useMemo(
    () => [...new Set(programs.map((p) => p.agency).filter(Boolean))].sort(),
    [programs],
  );
  const populationOptions = useMemo(
    () =>
      groupCount(programs, "population")
        .map((g) => g.name)
        .sort(),
    [programs],
  );
  const quality = qualitySummary(list);
  const allQuality = qualitySummary(programs);
  const monthly = groupCount(list, "month").sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const fresh = list.filter((p) => {
    const age = ageInDays(p.updated, snapshot);
    return age !== null && age >= 0 && age <= 90;
  }).length;
  const agencyGroups = groupCount(list, "agency");
  const sorted = [...list].sort((a, b) =>
    sort === "newest"
      ? b.updated.localeCompare(a.updated)
      : sort === "missing"
        ? QUALITY_FIELDS.filter((k) => !hasField(b, k)).length -
          QUALITY_FIELDS.filter((k) => !hasField(a, k)).length
        : a.name.localeCompare(b.name),
  );
  const active =
    f.categories.length +
    Number(Boolean(f.agency)) +
    Number(Boolean(f.population)) +
    Number(Boolean(f.query)) +
    Number(Boolean(f.from || f.to)) +
    Number(Boolean(f.quality));
  const change = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setF((old) => ({ ...old, [key]: value }));
  function toggleCategory(c: string) {
    setF((old) => ({
      ...old,
      categories: old.categories.includes(c)
        ? old.categories.filter((v) => v !== c)
        : [...old.categories, c],
    }));
  }
  function reset() {
    setF({ ...EMPTY_FILTERS, categories: [] });
    setToast("All slicers cleared.");
  }
  function monthFilter(month: string) {
    if (month === "Unknown") {
      change("quality", "updated");
      return;
    }
    const end = new Date(
      Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0),
    )
      .toISOString()
      .slice(0, 10);
    setF((old) => ({
      ...old,
      from: old.from === month + "-01" ? "" : month + "-01",
      to: old.from === month + "-01" ? "" : end,
    }));
  }
  function exportData() {
    const keys = [
      "id",
      "name",
      "category",
      "agency",
      "population",
      "updated",
      "source",
    ] as const;
    const text = [
      keys.map(csvCell).join(","),
      ...list.map((p) => keys.map((k) => csvCell(p[k])).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `living-nyc-report-${snapshot}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${list.length} filtered records.`);
  }
  async function share() {
    const url = new URL(window.location.origin);
    url.search = reportParams(f, page).toString();
    try {
      await navigator.clipboard.writeText(url.href);
      setToast("Report link copied. Your keyword search stays private.");
    } catch {
      setToast("Copy report link: " + url.href);
    }
  }
  return (
    <section
      className="bi-workspace"
      aria-label="Interactive analytics workspace"
    >
      <div className="bi-heading">
        <div>
          <span className="bi-kicker">
            <Database size={13} /> LIVING NYC / ANALYTICS STUDIO
          </span>
          <h1>
            A different view of <em>your city.</em>
          </h1>
          <p>Slice the data. Follow the patterns. Find what’s missing.</p>
        </div>
        <div className="bi-top-actions">
          <button className="bi-button" onClick={share}>
            <Share2 size={15} />
            Share report
          </button>
          <button className="bi-button primary-bi" onClick={exportData}>
            <ArrowDownToLine size={15} />
            Export data
          </button>
        </div>
      </div>
      <div
        className="bi-report-tabs"
        role="tablist"
        aria-label="Analytics pages"
      >
        {(
          [
            {
              key: "overview",
              label: "Program landscape",
              icon: LayoutDashboard,
            },
            { key: "populations", label: "People & programs", icon: Users },
            { key: "quality", label: "Data health", icon: ShieldCheck },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={page === t.key}
            onClick={() => setPage(t.key)}
          >
            <t.icon size={16} />
            {t.label}
          </button>
        ))}
        <span className="bi-snapshot">
          <i /> SNAPSHOT {snapshot}
        </span>
      </div>
      <div className="bi-toolbar">
        <span>
          <SlidersHorizontal size={15} />
          <strong>
            {active
              ? `${active} active slicer${active === 1 ? "" : "s"}`
              : "All programs"}
          </strong>
          <span className="bi-toolbar-count">
            {list.length} of {programs.length} records
          </span>
        </span>
        <div>
          <button onClick={reset}>
            <RotateCcw size={13} />
            Reset
          </button>
          <button
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((v) => !v)}
          >
            <Filter size={14} />
            {filterOpen ? "Hide slicers" : "Show slicers"}
            <ChevronDown size={13} />
          </button>
        </div>
      </div>
      <div className={"bi-layout " + (!filterOpen ? "bi-slicers-hidden" : "")}>
        {filterOpen && (
          <aside className="bi-slicers" aria-label="Report slicers">
            <div className="bi-slicer-title">
              <SlidersHorizontal size={16} />
              <h2>Shape your view</h2>
            </div>
            <label className="bi-input-label">
              Search the dataset
              <div className="bi-slicer-search">
                <Search size={14} />
                <input
                  aria-label="Search analytics dataset"
                  value={f.query}
                  placeholder="e.g. food, dental…"
                  onChange={(e) => change("query", e.target.value)}
                />
              </div>
            </label>
            <fieldset>
              <legend>
                Program category <span>multi-select</span>
              </legend>
              {CATEGORIES.slice(1).map((c) => (
                <label className="bi-check" key={c}>
                  <input
                    type="checkbox"
                    checked={f.categories.includes(c)}
                    onChange={() => toggleCategory(c)}
                  />
                  <i style={{ background: COLORS[c] }} />
                  <span>{c}</span>
                  <small>
                    {categoryFacet.find((g) => g.name === c)?.count || 0}
                  </small>
                </label>
              ))}
            </fieldset>
            <label className="bi-input-label">
              Population listed
              <select
                aria-label="Population slicer"
                value={f.population}
                onChange={(e) => change("population", e.target.value)}
              >
                <option value="">All populations</option>
                {populationOptions.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="bi-input-label">
              Administering agency
              <select
                aria-label="Agency slicer"
                value={f.agency}
                onChange={(e) => change("agency", e.target.value)}
              >
                <option value="">All agencies</option>
                {agencies.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <fieldset>
              <legend>Source record date</legend>
              <label className="bi-date-label">
                From
                <input
                  aria-label="Updated from"
                  type="date"
                  value={f.from}
                  onChange={(e) => change("from", e.target.value)}
                />
              </label>
              <label className="bi-date-label">
                To
                <input
                  aria-label="Updated through"
                  type="date"
                  value={f.to}
                  onChange={(e) => change("to", e.target.value)}
                />
              </label>
              {f.from && f.to && f.from > f.to && (
                <p className="bi-range-warning" role="alert">
                  From is after To. Adjust the range to see results.
                </p>
              )}
            </fieldset>
            <label className="bi-input-label">
              Record completeness
              <select
                aria-label="Completeness slicer"
                value={f.quality}
                onChange={(e) => change("quality", e.target.value)}
              >
                <option value="">All records</option>
                <option value="complete">All key fields present</option>
                <option value="incomplete">Any key field missing</option>
                {QUALITY_FIELDS.map((k) => (
                  <option value={k} key={k}>
                    Missing {FIELD_LABELS[k].toLowerCase()}
                  </option>
                ))}
              </select>
            </label>
            <div className="bi-slicer-note">
              <ShieldCheck size={16} />
              <p>
                Program records, not people served. Geographic eligibility and
                live capacity aren’t available in this dataset.
              </p>
            </div>
          </aside>
        )}
        <div
          className="bi-canvas"
          role="tabpanel"
          aria-label={
            page === "overview"
              ? "Program landscape"
              : page === "populations"
                ? "People and programs"
                : "Data health"
          }
        >
          {active > 0 && (
            <div className="bi-active-chips" aria-label="Active filters">
              {f.categories.map((c) => (
                <button key={c} onClick={() => toggleCategory(c)}>
                  {c}
                  <X size={11} />
                </button>
              ))}
              {f.population && (
                <button onClick={() => change("population", "")}>
                  {f.population}
                  <X size={11} />
                </button>
              )}
              {f.agency && (
                <button onClick={() => change("agency", "")}>
                  Agency selected
                  <X size={11} />
                </button>
              )}
              {f.quality && (
                <button onClick={() => change("quality", "")}>
                  {f.quality === "complete"
                    ? "Complete records"
                    : f.quality === "incomplete"
                      ? "Incomplete records"
                      : `Missing ${FIELD_LABELS[f.quality as keyof typeof FIELD_LABELS]}`}
                  <X size={11} />
                </button>
              )}
              {(f.from || f.to) && (
                <button
                  onClick={() => setF((old) => ({ ...old, from: "", to: "" }))}
                >
                  {f.from || "Any date"} → {f.to || "Latest"}
                  <X size={11} />
                </button>
              )}
              {f.query && (
                <button onClick={() => change("query", "")}>
                  Search: {f.query}
                  <X size={11} />
                </button>
              )}
            </div>
          )}
          <div className="bi-kpis">
            <KPI
              label="PROGRAMS IN VIEW"
              value={String(list.length)}
              detail={`of ${programs.length} public records`}
              icon={<Layers3 size={17} />}
              trend={
                list.length === programs.length
                  ? "Full snapshot"
                  : "Filtered selection"
              }
            />
            <KPI
              label="AGENCIES REPRESENTED"
              value={String(agencyGroups.length)}
              detail="Distinct published agency labels"
              icon={<Database size={17} />}
              trend="Multiple agencies may share a label"
            />
            <KPI
              label="KEY-FIELD COVERAGE"
              value={`${quality.coverage}%`}
              detail="Eligibility · documents · apply · date"
              icon={<ShieldCheck size={17} />}
              trend={`${quality.complete} fully populated records`}
            />
            <KPI
              label="UPDATED WITHIN 90 DAYS"
              value={String(fresh)}
              detail={`Relative to ${snapshot}`}
              icon={<BarChart3 size={17} />}
              trend="Source edits, not service availability"
            />
          </div>
          {!list.length && (
            <div className="bi-zero" role="status">
              <Filter size={25} />
              <h3>No records match this combination.</h3>
              <p>
                Clear a slicer or widen the date range. An empty result does not
                establish that services are unavailable.
              </p>
              <button className="bi-button" onClick={reset}>
                Reset all slicers
              </button>
            </div>
          )}
          {page === "overview" && (
            <>
              <div className="bi-chart-row">
                <ChartPanel
                  title="The program landscape"
                  subtitle="Select a slice or legend to cross-filter"
                  badge="CATEGORY MIX"
                >
                  <Donut
                    groups={categoryFacet}
                    selected={f.categories}
                    total={list.length}
                    onSelect={toggleCategory}
                  />
                </ChartPanel>
                <ChartPanel
                  title="Who programs mention"
                  subtitle="Click a bar to select a population"
                  badge="TOP 8 POPULATIONS"
                >
                  <Bars
                    groups={populationFacet.slice(0, 8)}
                    selected={f.population}
                    color="#78957b"
                    onSelect={(name) =>
                      change("population", f.population === name ? "" : name)
                    }
                  />
                  <p className="bi-chart-foot">
                    Populations overlap. Counts do not add up to unique people.
                  </p>
                </ChartPanel>
              </div>
              <div className="bi-chart-row bi-wide-left">
                <ChartPanel
                  title="When source records changed"
                  subtitle="Select a month to filter the report"
                  badge="RECORD UPDATES"
                >
                  <Histogram groups={monthly} onSelect={monthFilter} />
                  <p className="bi-chart-foot">
                    Each record appears once by its latest source date. This is
                    not enrollment or historical growth.
                  </p>
                </ChartPanel>
                <ChartPanel
                  title="The information behind the answers"
                  subtitle="Select a missing-field bar to investigate"
                  badge="FIELD COVERAGE"
                >
                  <QualityBars
                    list={list}
                    onSelect={(k) =>
                      change("quality", f.quality === k ? "" : k)
                    }
                  />
                </ChartPanel>
              </div>
            </>
          )}
          {page === "populations" && (
            <>
              <div className="bi-chart-row bi-wide-left">
                <ChartPanel
                  title="Program pathways by population"
                  subtitle="Rows are published population labels; columns are program categories"
                  badge="CROSS-FILTER MATRIX"
                >
                  <div className="bi-heat-wrap">
                    <table className="bi-heat">
                      <thead>
                        <tr>
                          <th>Population</th>
                          {CATEGORIES.slice(1).map((c) => (
                            <th key={c}>
                              <span>{c}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {populationFacet.slice(0, 10).map((g) => (
                          <tr key={g.name}>
                            <th>{g.name}</th>
                            {CATEGORIES.slice(1).map((c) => {
                              const n = programs.filter(
                                (p) =>
                                  p.category === c &&
                                  populations(p).includes(g.name) &&
                                  filterAnalytics([p], {
                                    ...f,
                                    population: "",
                                    categories: [],
                                  }).length,
                              ).length;
                              return (
                                <td key={c}>
                                  <button
                                    aria-label={`${g.name}, ${c}: ${n} programs`}
                                    title={`${g.name} · ${c}: ${n}`}
                                    style={{
                                      background: `rgba(86,128,101,${n ? Math.min(0.16 + n * 0.065, 0.85) : 0.035})`,
                                      color: n > 8 ? "#fff" : "#35533e",
                                    }}
                                    onClick={() =>
                                      setF((old) => ({
                                        ...old,
                                        population: g.name,
                                        categories: [c],
                                      }))
                                    }
                                  >
                                    {n || "—"}
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="bi-chart-foot">
                    Click a cell to select both population and category. Labels
                    describe program text, not verified individual eligibility.
                  </p>
                </ChartPanel>
                <ChartPanel
                  title="Agencies behind the programs"
                  subtitle="Top 8 exact agency labels in this view"
                  badge="PROGRAM COUNTS"
                >
                  <Bars
                    groups={agencyGroups.slice(0, 8)}
                    selected={f.agency}
                    color="#8398ae"
                    onSelect={(name) =>
                      change("agency", f.agency === name ? "" : name)
                    }
                  />
                </ChartPanel>
              </div>
              <ChartPanel
                title="Population coverage, expanded"
                subtitle="Click a population to explore its programs"
                badge="ALL PUBLISHED GROUPS"
              >
                <div className="bi-population-grid">
                  {populationFacet.map((g) => (
                    <button
                      className={f.population === g.name ? "chosen" : ""}
                      key={g.name}
                      onClick={() =>
                        change(
                          "population",
                          f.population === g.name ? "" : g.name,
                        )
                      }
                    >
                      <Users size={17} />
                      <span>
                        {g.name}
                        <small>Programs mentioning this group</small>
                      </span>
                      <strong>{g.count}</strong>
                      <ChevronRight size={14} />
                    </button>
                  ))}
                </div>
              </ChartPanel>
            </>
          )}
          {page === "quality" && (
            <>
              <div className="bi-chart-row">
                <ChartPanel
                  title="Ready to explain?"
                  subtitle="Presence of four key fields, not fact verification"
                  badge="RECORD COMPLETENESS"
                >
                  <Donut
                    groups={[
                      { name: "Complete", count: quality.complete },
                      { name: "Missing fields", count: quality.incomplete },
                    ]}
                    selected={
                      f.quality === "complete"
                        ? ["Complete"]
                        : f.quality === "incomplete"
                          ? ["Missing fields"]
                          : []
                    }
                    total={list.length}
                    onSelect={(name) =>
                      change(
                        "quality",
                        f.quality ===
                          (name === "Complete" ? "complete" : "incomplete")
                          ? ""
                          : name === "Complete"
                            ? "complete"
                            : "incomplete",
                      )
                    }
                  />
                </ChartPanel>
                <ChartPanel
                  title="Where the gaps are"
                  subtitle="Click a field to find records missing that information"
                  badge="ACTIONABLE GAPS"
                >
                  <QualityBars
                    list={list}
                    onSelect={(key) => change("quality", key)}
                  />
                  <div className="bi-quality-baseline">
                    Full-snapshot baseline: {allQuality.coverage}% field
                    coverage across {programs.length} records.
                  </div>
                </ChartPanel>
              </div>
              <div className="bi-chart-row">
                <ChartPanel
                  title="Source-age distribution"
                  subtitle={`Days between source update and ${snapshot}`}
                  badge="FRESHNESS"
                >
                  <Bars
                    groups={[
                      "0–30 days",
                      "31–90 days",
                      "91–180 days",
                      "181+ days",
                      "Missing date",
                      "Future date",
                    ].map((name, i) => ({
                      name,
                      count: list.filter((p) => {
                        const d = ageInDays(p.updated, snapshot);
                        return i === 0
                          ? d !== null && d >= 0 && d <= 30
                          : i === 1
                            ? d !== null && d > 30 && d <= 90
                            : i === 2
                              ? d !== null && d > 90 && d <= 180
                              : i === 3
                                ? d !== null && d > 180
                                : i === 4
                                  ? d === null
                                  : d !== null && d < 0;
                      }).length,
                    }))}
                    selected=""
                    color="#be9366"
                    onSelect={(name) => {
                      if (name === "Future date") {
                        const tomorrow = new Date(
                          Date.parse(snapshot + "T00:00:00Z") + 86400000,
                        )
                          .toISOString()
                          .slice(0, 10);
                        setF((old) => ({
                          ...old,
                          from: tomorrow,
                          to: "",
                          quality: "",
                        }));
                        return;
                      }
                      const i = [
                        "0–30 days",
                        "31–90 days",
                        "91–180 days",
                        "181+ days",
                      ].indexOf(name);
                      if (i < 0) {
                        setF((old) => ({
                          ...old,
                          quality: "updated",
                          from: "",
                          to: "",
                        }));
                        return;
                      }
                      const daysAgo = (n: number) =>
                        new Date(
                          Date.parse(snapshot + "T00:00:00Z") - n * 86400000,
                        )
                          .toISOString()
                          .slice(0, 10);
                      setF((old) => ({
                        ...old,
                        from: i === 3 ? "" : daysAgo([30, 90, 180, 0][i]),
                        to: daysAgo([0, 31, 91, 181][i]),
                      }));
                    }}
                  />
                  <p className="bi-chart-foot">
                    Select an age band to filter by source date. Missing and
                    future dates are separate inspection groups.
                  </p>
                </ChartPanel>
                <ChartPanel
                  title="Read the evidence, not just the score"
                  subtitle="A few boundaries worth keeping visible"
                  badge="ANALYST NOTES"
                >
                  <ul className="bi-notes">
                    <li>
                      <Check size={15} />
                      Coverage measures non-empty fields. It does not prove
                      accuracy.
                    </li>
                    <li>
                      <Check size={15} />
                      Source age measures edit recency, not enrollment status.
                    </li>
                    <li>
                      <Check size={15} />
                      No claims about people served, budgets, appointments, or
                      borough capacity.
                    </li>
                    <li>
                      <Check size={15} />
                      Every row opens a detail blade with its original-source
                      link.
                    </li>
                  </ul>
                </ChartPanel>
              </div>
            </>
          )}
          <section className="bi-records">
            <div className="bi-records-heading">
              <div>
                <h2>From patterns to programs</h2>
                <p>
                  {list.length} matching records · click a row to open its
                  detail blade
                </p>
              </div>
              <label>
                Sort
                <select
                  aria-label="Sort analytics records"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                >
                  <option value="name">Program name</option>
                  <option value="newest">Newest source date</option>
                  <option value="missing">Most missing fields</option>
                </select>
              </label>
            </div>
            <div className="bi-record-scroll">
              <table className="bi-record-table">
                <caption className="sr-only">
                  Filtered programs with detail blades
                </caption>
                <thead>
                  <tr>
                    <th>PROGRAM</th>
                    <th>CATEGORY</th>
                    <th>SOURCE UPDATED</th>
                    <th>KEY FIELDS</th>
                    <th>
                      <span className="sr-only">Inspect</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.slice(0, limit).map((p) => (
                    <tr key={p.id}>
                      <td>
                        <button onClick={() => setBlade(p)}>
                          {p.name}
                          <small>{p.id}</small>
                        </button>
                      </td>
                      <td>
                        <span className="bi-category-pill">
                          <i style={{ background: COLORS[p.category] }} />
                          {p.category}
                        </span>
                      </td>
                      <td>{p.updated || "Unknown"}</td>
                      <td>
                        <div
                          className="bi-field-dots"
                          aria-label={`${QUALITY_FIELDS.filter((k) => hasField(p, k)).length} of 4 fields present`}
                        >
                          {QUALITY_FIELDS.map((k) => (
                            <span
                              key={k}
                              title={`${FIELD_LABELS[k]}: ${hasField(p, k) ? "present" : "missing"}`}
                              className={hasField(p, k) ? "present" : "missing"}
                            />
                          ))}
                        </div>
                      </td>
                      <td>
                        <button
                          className="bi-inspect"
                          aria-label={`Inspect ${p.name}`}
                          onClick={() => setBlade(p)}
                        >
                          <PanelRightOpen size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {list.length > limit && (
              <button
                className="bi-more"
                onClick={() => setLimit((v) => v + 25)}
              >
                Show 25 more records <ChevronDown size={14} />
              </button>
            )}
          </section>
          <div className="bi-method">
            <Database size={14} />
            <span>
              NYC Benefits Platform · kvhd-5fmu · English snapshot · Slicers
              cross-filter the report; category and population facets keep
              alternatives visible. No inferred borough-level availability.
            </span>
          </div>
        </div>
      </div>
      <dialog
        ref={drawer}
        className="bi-blade"
        aria-labelledby="blade-title"
        onCancel={() => setBlade(null)}
        onClick={(e) => {
          if (e.target === drawer.current) setBlade(null);
        }}
      >
        {blade && (
          <>
            <div className="bi-blade-top">
              <span>
                <PanelRightOpen size={16} /> RECORD INSPECTOR
              </span>
              <button
                aria-label="Close detail blade"
                onClick={() => setBlade(null)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="bi-blade-content">
              <span className="bi-category-pill">
                <i style={{ background: COLORS[blade.category] }} />
                {blade.category}
              </span>
              <h2 id="blade-title">{blade.name}</h2>
              <p className="bi-blade-purpose">{blade.title}</p>
              <div className="bi-blade-meta">
                <span>
                  RECORD ID<strong>{blade.id}</strong>
                </span>
                <span>
                  SOURCE UPDATED<strong>{blade.updated || "Unknown"}</strong>
                </span>
              </div>
              <h3>Evidence coverage</h3>
              <div className="bi-blade-fields">
                {QUALITY_FIELDS.map((k) => (
                  <span key={k} className={hasField(blade, k) ? "" : "absent"}>
                    {hasField(blade, k) ? <Check size={13} /> : <X size={13} />}{" "}
                    {FIELD_LABELS[k]}
                  </span>
                ))}
              </div>
              {Object.entries({
                "Program description": blade.description,
                "Administering agency": blade.agency,
                "Population listed": blade.population,
                "Published eligibility": blade.eligibility,
                "Required documents": blade.documents,
                "How to apply": blade.apply,
              }).map(([label, value]) => (
                <section key={label}>
                  <h3>{label}</h3>
                  <p>{value || "Not provided in this source snapshot."}</p>
                </section>
              ))}
              <a
                className="bi-button"
                href={blade.source}
                target="_blank"
                rel="noreferrer"
              >
                Inspect original dataset
                <ArrowUpRight size={14} />
              </a>
            </div>
            <div className="bi-blade-footer">
              <button
                className="bi-button primary-bi"
                onClick={() => {
                  setBlade(null);
                  open(blade);
                }}
              >
                Talk to this program
                <ArrowRight size={15} />
              </button>
            </div>
          </>
        )}
      </dialog>
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
    </section>
  );
}
function KPI({
  label,
  value,
  detail,
  icon,
  trend,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
  trend: string;
}) {
  return (
    <div className="bi-kpi">
      <div className="bi-kpi-label">
        {label}
        {icon}
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
      <small>{trend}</small>
    </div>
  );
}
function ChartPanel({
  title,
  subtitle,
  badge,
  children,
}: {
  title: string;
  subtitle: string;
  badge: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bi-chart">
      <div className="bi-chart-header">
        <span>{badge}</span>
        <span className="bi-chart-hint">
          <SlidersHorizontal size={12} />
          Interactive
        </span>
      </div>
      <h2>{title}</h2>
      <p className="bi-chart-subtitle">{subtitle}</p>
      {children}
    </section>
  );
}
function Donut({
  groups,
  selected,
  total,
  onSelect,
}: {
  groups: { name: string; count: number }[];
  selected: string[];
  total: number;
  onSelect: (name: string) => void;
}) {
  const sum = groups.reduce((s, g) => s + g.count, 0);
  let offset = 0;
  return (
    <div className="bi-donut-layout">
      <div className="bi-donut">
        <svg
          viewBox="0 0 200 200"
          aria-label="Interactive program distribution"
        >
          <circle
            cx="100"
            cy="100"
            r="72"
            stroke="#edf0e8"
            strokeWidth="27"
            fill="none"
          />
          {groups
            .filter((g) => g.count > 0)
            .map((g, i) => {
              const percent = (g.count / (sum || 1)) * 100;
              const start = offset;
              offset += percent;
              return (
                <circle
                  key={g.name}
                  cx="100"
                  cy="100"
                  r="72"
                  fill="none"
                  stroke={COLORS[g.name] || ["#6d957b", "#d6ad76"][i % 2]}
                  strokeWidth={selected.includes(g.name) ? 32 : 27}
                  pathLength="100"
                  strokeDasharray={`${Math.max(0, percent - 0.6)} ${100 - Math.max(0, percent - 0.6)}`}
                  strokeDashoffset={-start}
                  transform="rotate(-90 100 100)"
                  opacity={
                    !selected.length || selected.includes(g.name) ? 1 : 0.25
                  }
                  tabIndex={0}
                  role="button"
                  aria-label={`Filter ${g.name}: ${g.count} records`}
                  aria-pressed={selected.includes(g.name)}
                  onClick={() => onSelect(g.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(g.name);
                    }
                  }}
                >
                  <title>
                    {g.name}: {g.count}
                  </title>
                </circle>
              );
            })}
          <text x="100" y="99" textAnchor="middle" className="bi-donut-number">
            {total}
          </text>
          <text x="100" y="120" textAnchor="middle" className="bi-donut-label">
            IN VIEW
          </text>
        </svg>
      </div>
      <div className="bi-donut-legend">
        {groups.map((g, i) => (
          <button
            key={g.name}
            aria-pressed={selected.includes(g.name)}
            onClick={() => onSelect(g.name)}
          >
            <i
              style={{
                background: COLORS[g.name] || ["#6d957b", "#d6ad76"][i % 2],
                opacity:
                  !selected.length || selected.includes(g.name) ? 1 : 0.35,
              }}
            />
            <span>{g.name}</span>
            <strong>{g.count}</strong>
            <small>{sum ? Math.round((g.count / sum) * 100) : 0}%</small>
          </button>
        ))}
      </div>
    </div>
  );
}
function Bars({
  groups,
  selected,
  color,
  onSelect,
}: {
  groups: { name: string; count: number }[];
  selected: string;
  color: string;
  onSelect: (name: string) => void;
}) {
  const max = Math.max(1, ...groups.map((g) => g.count));
  return (
    <div className="bi-bars">
      {groups.map((g) => (
        <button
          key={g.name}
          aria-pressed={selected === g.name}
          title={`${g.name}: ${g.count} program records`}
          onClick={() => onSelect(g.name)}
        >
          <span className="bi-bar-label">{g.name}</span>
          <span className="bi-bar-track">
            <i
              style={{ width: `${(g.count / max) * 100}%`, background: color }}
            />
          </span>
          <strong>{g.count}</strong>
        </button>
      ))}
      {!groups.length && (
        <p className="bi-chart-foot">No records in this selection.</p>
      )}
    </div>
  );
}
function Histogram({
  groups,
  onSelect,
}: {
  groups: { name: string; count: number }[];
  onSelect: (name: string) => void;
}) {
  const max = Math.max(1, ...groups.map((g) => g.count));
  return (
    <div
      className="bi-histogram"
      aria-label="Latest source update month distribution"
    >
      {groups.map((g) => (
        <button
          key={g.name}
          onClick={() => onSelect(g.name)}
          aria-label={`Filter source month ${g.name}: ${g.count} records`}
          title={`${g.name}: ${g.count}`}
        >
          <strong>{g.count}</strong>
          <span className="bi-histogram-track">
            <i style={{ height: `${Math.max(3, (g.count / max) * 100)}%` }} />
          </span>
          <small>{g.name === "Unknown" ? "Unknown" : g.name.slice(2)}</small>
        </button>
      ))}
    </div>
  );
}
function QualityBars({
  list,
  onSelect,
}: {
  list: AnalyticsProgram[];
  onSelect: (key: string) => void;
}) {
  return (
    <div className="bi-quality-bars">
      {qualitySummary(list).fields.map((f) => (
        <button
          key={f.key}
          onClick={() => onSelect(f.key)}
          aria-label={`Find missing ${FIELD_LABELS[f.key]}: ${f.missing} records`}
        >
          <span>
            {FIELD_LABELS[f.key]}
            <b>
              {f.present}/{list.length}
            </b>
          </span>
          <span className="bi-quality-track">
            <i
              style={{
                width: `${list.length ? (f.present / list.length) * 100 : 0}%`,
              }}
            />
          </span>
          <small>
            {f.missing ? `${f.missing} missing` : "No missing fields in view"}
          </small>
        </button>
      ))}
    </div>
  );
}
