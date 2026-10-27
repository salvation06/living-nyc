import { writeFile, rename } from "node:fs/promises";
import { createHash } from "node:crypto";
const url = "https://data.cityofnewyork.us/resource/kvhd-5fmu.json?$limit=1000";
const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
if (!response.ok) throw new Error(`NYC source returned ${response.status}`);
const rows = await response.json();
if (
  !Array.isArray(rows) ||
  rows.length < 20 ||
  rows.length >= 1000 ||
  rows.some((r) => !r.unique_id_number || !r.program_name)
)
  throw new Error(
    "Unexpected source shape/count; review before replacing snapshot.",
  );
const data = JSON.stringify(rows, null, 2) + "\n";
await writeFile(
  new URL("../data/nyc-programs.raw.json.tmp", import.meta.url),
  data,
);
await rename(
  new URL("../data/nyc-programs.raw.json.tmp", import.meta.url),
  new URL("../data/nyc-programs.raw.json", import.meta.url),
);
await writeFile(
  new URL("../data/manifest.json", import.meta.url),
  JSON.stringify(
    {
      source: url,
      fetchedAt: new Date().toISOString(),
      records: rows.length,
      sha256: createHash("sha256").update(data).digest("hex"),
    },
    null,
    2,
  ) + "\n",
);
console.log(`Saved ${rows.length} NYC source records.`);
