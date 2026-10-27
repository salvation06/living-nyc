import { z } from "zod";
import { programs } from "@/lib/programs";
export const runtime = "nodejs";
class BodyTooLarge extends Error {}
async function readBoundedBody(request: Request) {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      void reader.cancel().catch(() => {});
      reject(new Error("Read timeout"));
    }, 5000);
  });
  try {
    while (true) {
      const { done, value } = await Promise.race([reader.read(), timeout]);
      if (done) break;
      size += value.byteLength;
      if (size > 8000) {
        void reader.cancel().catch(() => {});
        throw new BodyTooLarge();
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}
const schema = z.object({
  programId: z.string().max(80),
  question: z.string().trim().min(1).max(1200),
});

export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return Response.json({ error: "Expected JSON." }, { status: 415 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  if (Number(request.headers.get("content-length") || 0) > 8000)
    return Response.json({ error: "Message too large." }, { status: 413 });
  let parsed;
  try {
    const text = await readBoundedBody(request);
    if (text.length > 8000)
      return Response.json({ error: "Message too large." }, { status: 413 });
    parsed = schema.safeParse(JSON.parse(text));
  } catch (error) {
    if (error instanceof BodyTooLarge)
      return Response.json({ error: "Message too large." }, { status: 413 });
    return Response.json({ error: "Invalid message." }, { status: 400 });
  }
  if (!parsed.success)
    return Response.json(
      {
        error: "Choose a program and enter a question under 1,200 characters.",
      },
      { status: 400 },
    );
  const p = programs.find((p) => p.id === parsed.data.programId);
  if (!p)
    return Response.json({ error: "Program not found." }, { status: 404 });
  const q = parsed.data.question;
  const citations = [
    { title: "NYC Benefits and Programs source record", url: p.source },
    { title: "Published application / information link", url: p.url },
  ];
  // An extractive response is deliberately labeled; it is not an LLM impersonation.
  let field = "Program overview";
  let answer = p.description;
  if (/eligib|qualif|income|age|insurance|undocumented/i.test(q)) {
    field = "Published eligibility";
    answer = p.eligibility;
  } else if (/document|bring|proof|paper/i.test(q)) {
    field = "Published document requirements";
    answer = p.documents;
  } else if (/apply|enroll|sign up|application/i.test(q)) {
    field = "Published application instructions";
    answer = p.apply;
  } else if (/cost|free|pay|cover|offer/i.test(q)) {
    field = "Published program details";
    answer = p.details || p.description;
  } else if (/contact|call|help|phone/i.test(q)) {
    field = "Published help information";
    answer = p.help;
  } else if (/open|available|appointment|zip|near|today/i.test(q)) {
    field = "Availability and service area";
    answer =
      "This source does not establish live appointments, current enrollment, or ZIP-specific availability. Check the official program contact and application information.";
  }
  const fallback = {
    answer: `${field}\n\n${answer || "This field is not provided in the source snapshot. Use the official information link to confirm."}\n\nSource record updated: ${p.updated || "not provided"}. Confirm current requirements with the program.`,
    mode: "source-extract",
    citations,
  };
  // Public release intentionally cannot invoke a paid model. Re-enable only after
  // shared atomic quotas, spend controls and grounded-answer evaluations ship.
  return Response.json(fallback, { headers: { "Cache-Control": "no-store" } });
}
