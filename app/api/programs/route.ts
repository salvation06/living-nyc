import { programs, SNAPSHOT_DATE, SOURCE_URL } from "@/lib/programs";
export function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const p = programs.find((p) => p.id === id);
    return p
      ? Response.json(p)
      : Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({
    snapshot: SNAPSHOT_DATE,
    source: SOURCE_URL,
    count: programs.length,
    programs: programs.map(({ raw, ...p }) => p),
  });
}
