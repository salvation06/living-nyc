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
export function isNYCZip(zip: string): boolean {
  return /^(10[0-4]\d{2}|11[0-4]\d{2}|116\d{2})$/.test(zip);
}
export function searchPrograms<T extends Omit<Program, "raw">>(
  list: T[],
  query: string,
  categoryName: string,
): T[] {
  const stop = new Set([
    "i",
    "a",
    "an",
    "the",
    "need",
    "want",
    "help",
    "with",
    "for",
    "to",
    "my",
    "me",
    "and",
    "or",
    "is",
    "it",
    "in",
    "can",
    "cant",
    "t",
    "do",
    "how",
    "get",
    "some",
    "please",
    "nyc",
  ]);
  const aliases: Record<string, string> = {
    groceries: "food",
    grocery: "food",
    dentist: "dental",
    doctors: "health",
    doctor: "health",
    homeless: "housing",
    bus: "transportation",
    subway: "transportation",
  };
  const terms = [
    ...new Set(
      (query.toLowerCase().match(/[a-z0-9]+/g) || [])
        .filter((t) => t.length > 1 && !stop.has(t))
        .map((t) => aliases[t] || t),
    ),
  ];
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
          (`${p.description} ${p.population} ${p.category} ${p.details} ${p.eligibility}`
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
export function csvCell(value: string) {
  const s = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${s.replace(/"/g, '""')}"`;
}
