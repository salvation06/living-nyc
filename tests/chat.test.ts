import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/chat/route";
import { programs } from "../lib/programs";
const request = (body: unknown, origin = "http://localhost") =>
  new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify(body),
  });
test("chat rejects cross-origin requests and unknown records", async () => {
  assert.equal(
    (
      await POST(
        request(
          { programId: programs[0].id, question: "hello" },
          "https://evil.example",
        ),
      )
    ).status,
    403,
  );
  assert.equal(
    (await POST(request({ programId: "missing", question: "hello" }))).status,
    404,
  );
});
test("chat validates length and makes no AI claims without a key", async () => {
  delete process.env.AI_GATEWAY_API_KEY;
  assert.equal(
    (
      await POST(
        request({ programId: programs[0].id, question: "x".repeat(1201) }),
      )
    ).status,
    400,
  );
  const p = programs.find((p) => p.eligibility)!;
  const result = await (
    await POST(request({ programId: p.id, question: "Who qualifies?" }))
  ).json();
  assert.equal(result.mode, "source-extract");
  assert.ok(result.answer.includes(p.eligibility));
  assert.ok(
    result.citations.every((c: { url: string }) =>
      c.url.startsWith("https://"),
    ),
  );
});
test("availability question cannot manufacture appointment inventory", async () => {
  delete process.env.AI_GATEWAY_API_KEY;
  const result = await (
    await POST(
      request({ programId: programs[0].id, question: "Is this open today?" }),
    )
  ).json();
  assert.match(result.answer, /does not establish live appointments/);
});
