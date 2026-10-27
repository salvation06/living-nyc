import test from "node:test";
import assert from "node:assert/strict";
import { programs, plain, safeUrl } from "../lib/programs";
import { searchPrograms, csvCell, isNYCZip } from "../lib/catalog";
test("current dataset is real, uniquely identified, and source-linked", () => {
  assert.ok(programs.length > 50);
  assert.equal(new Set(programs.map((p) => p.id)).size, programs.length);
  assert.ok(programs.every((p) => p.source.includes("kvhd-5fmu")));
  assert.ok(programs.some((p) => p.name.includes("Fair Fares")));
});
test("source HTML becomes inert text and null sentinels become missing fields", () => {
  assert.equal(plain("NULL"), "");
  assert.equal(
    plain("<p>Hello &amp; welcome</p><script>alert(1)</script>"),
    "Hello & welcome",
  );
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl("http://unsafe.example"), "");
});
test("search finds source-backed programs and category constraints hold", () => {
  const fares = searchPrograms(programs, "Fair Fares", "All programs");
  assert.ok(fares.length > 0);
  assert.ok(fares[0].name.includes("Fair Fares"));
  assert.ok(
    searchPrograms(programs, "", "Food").every((p) => p.category === "Food"),
  );
  assert.equal(
    searchPrograms(programs, "zzzznonexistent", "All programs").length,
    0,
  );
});
test("CSV neutralizes spreadsheet formulas and escapes quotes", () => {
  assert.equal(csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(csvCell("a,b"), '"a,b"');
});
test("ZIP context validation rejects obvious non-NYC inputs", () => {
  assert.equal(isNYCZip("10001"), true);
  assert.equal(isNYCZip("11201"), true);
  assert.equal(isNYCZip("90210"), false);
  assert.equal(isNYCZip("1000"), false);
});
test("buried dental services and plain-language food needs are discoverable", () => {
  const dental = searchPrograms(programs, "dentist", "All programs");
  assert.ok(dental.length > 0);
  assert.ok(
    dental.every((p) =>
      `${p.description} ${p.details} ${p.eligibility} ${p.name} ${p.title} ${p.population} ${p.category}`
        .toLowerCase()
        .includes("dental"),
    ),
  );
  const food = searchPrograms(
    programs,
    "I need help with groceries",
    "All programs",
  );
  assert.ok(food.length > 0 && food.length < programs.length);
  assert.ok(
    searchPrograms(programs, "", "Transportation").some((p) =>
      p.name.includes("Fair Fares"),
    ),
  );
});
