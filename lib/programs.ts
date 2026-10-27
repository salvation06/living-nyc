import raw from "@/data/nyc-programs.raw.json";
import manifest from "@/data/manifest.json";
export const SOURCE_URL = "https://data.cityofnewyork.us/d/kvhd-5fmu";
export const SNAPSHOT_DATE = new Date(manifest.fetchedAt).toLocaleDateString(
  "en-CA",
  { timeZone: "America/Chicago" },
);
export const CATEGORIES = [
  "All programs",
  "Food",
  "Healthcare",
  "Housing",
  "Transportation",
  "Money",
  "Family",
  "Education",
] as const;
export type Category = (typeof CATEGORIES)[number];
export type Program = {
  id: string;
  name: string;
  title: string;
  description: string;
  category: Category;
  agency: string;
  population: string;
  eligibility: string;
  documents: string;
  apply: string;
  help: string;
  details: string;
  url: string;
  updated: string;
  source: string;
  raw: Record<string, string>;
};
export function plain(value: unknown): string {
  if (typeof value !== "string" || ["NULL", "N/A"].includes(value.trim()))
    return "";
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<\/(?:p|li|h\d)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#(?:39|8217);/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n\s*\n/g, "\n")
    .trim();
}
export function safeUrl(value: string): string {
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}
function category(row: Record<string, string>): Category {
  if (
    /fair fares|access-a-ride|mta reduced-fare|ferry discount/i.test(
      row.program_name || "",
    )
  )
    return "Transportation";
  const v = (row.program_category || "").toLowerCase();
  if (/food/.test(v)) return "Food";
  if (/health/.test(v)) return "Healthcare";
  if (/housing/.test(v)) return "Housing";
  if (/transport/.test(v)) return "Transportation";
  if (/cash|work|tax/.test(v)) return "Money";
  if (/education/.test(v)) return "Education";
  return "Family";
}
export const programs: Program[] = (raw as Record<string, string>[])
  .filter((r) => r.language === "English")
  .map((r) => ({
    id: r.unique_id_number,
    name: plain(r.program_name),
    title: plain(r.plain_language_program_name) || plain(r.program_name),
    description: plain(r.brief_excerpt) || plain(r.program_description),
    category: category(r),
    agency: plain(r.government_agency),
    population: plain(r.population_served),
    eligibility: plain(r.plain_language_eligibility),
    documents: plain(r.required_documents_summary),
    apply: [
      r.how_to_apply_summary,
      r.how_to_apply_or_enroll_online,
      r.how_to_apply_or_enroll_by_phone,
      r.how_to_apply_or_enroll_in_person,
    ]
      .map(plain)
      .filter(Boolean)
      .join("\n"),
    help: [
      r.get_help_summary,
      r.get_help_online,
      r.get_help_by_calling_other_than_311,
      r.get_help_by_calling_311,
    ]
      .map(plain)
      .filter(Boolean)
      .join("\n"),
    details: plain(r.heads_up),
    url: safeUrl(r.url_of_online_application) || SOURCE_URL,
    updated: r.updated_at?.slice(0, 10) || "",
    source: SOURCE_URL,
    raw: r,
  }))
  .filter((p) => p.id && p.name);
const priority = [
  "Community Food",
  "NYC Care",
  "Fair Fares",
  "Supplemental Nutrition",
  "Home Delivered",
  "Health Insurance",
  "Cooling",
  "Emergency Food",
];
programs.sort((a, b) => {
  const rank = (p: Program) => {
    const i = priority.findIndex((s) => p.name.includes(s));
    return i < 0 ? 999 : i;
  };
  return rank(a) - rank(b) || a.name.localeCompare(b.name);
});
export function isNYCZip(zip: string): boolean {
  return /^(10[0-4]\d{2}|11[0-4]\d{2}|116\d{2})$/.test(zip);
}
export function searchPrograms(
  list: Program[],
  query: string,
  categoryName: string,
): Program[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return list
    .filter(
      (p) => categoryName === "All programs" || p.category === categoryName,
    )
    .map((p) => ({
      p,
      score: terms.reduce(
        (n, t) =>
          n +
          (p.name.toLowerCase().includes(t) ? 5 : 0) +
          (p.title.toLowerCase().includes(t) ? 3 : 0) +
          (`${p.description} ${p.population} ${p.category}`
            .toLowerCase()
            .includes(t)
            ? 1
            : 0),
        0,
      ),
    }))
    .filter((v) => !terms.length || v.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((v) => v.p);
}
export function evidenceFor(p: Program) {
  return {
    name: p.name,
    purpose: p.title,
    description: p.description,
    agency: p.agency,
    population: p.population,
    eligibility: p.eligibility,
    documents: p.documents,
    application: p.apply,
    help: p.help,
    importantDetails: p.details,
    sourceUpdated: p.updated,
    source: p.source,
    applicationUrl: p.url,
  };
}
export function csvCell(value: string) {
  const s = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${s.replace(/"/g, '""')}"`;
}
