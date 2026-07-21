import assert from "node:assert/strict";
import test from "node:test";

process.env.OPENAI_ADVOCACY_ENABLED = "false";

async function getWorker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${Math.random()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker;
}

function runtimeEnv() {
  return {
    OPENAI_ADVOCACY_ENABLED: "false",
    ASSETS: {
      fetch: async () => new Response("Not found", { status: 404 }),
    },
  };
}

const context = {
  waitUntil() {},
  passThroughOnException() {},
};

test("server-renders the Black Boyle Heights public-interest experience", async () => {
  const worker = await getWorker();
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    runtimeEnv(),
    context,
  );

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Black Boyle Heights \| Know what happened\. Build your record\.<\/title>/i);
  assert.match(html, /85 million pounds is not an abstract number/i);
  assert.match(html, /Your evidence stays local/i);
  assert.match(html, /Advocacy Draft Builder/i);
  assert.match(html, /Private Evidence Locker/i);
  assert.match(html, /Verified public fact/i);
  assert.match(html, /Community demand/i);
  assert.match(html, /resident-built public-interest tool/i);
  assert.doesNotMatch(html, /Your site is taking shape|react-loading-skeleton|codex-preview/i);
});

test("creates a private, review-only offline advocacy draft when AI is disabled", async () => {
  const worker = await getWorker();
  const response = await worker.fetch(
    new Request("http://localhost/api/draft", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        origin: "http://localhost",
      },
      body: JSON.stringify({
        issue: "odor_air",
        agency: "cd14",
        incidentDate: "2026-07-20",
        facts: "At about 7:30 AM, I smelled a strong decomposing odor near my block.",
        outcome: "Please provide a written response and cleanup timeline.",
        language: "English",
        clientSession: "test-session-no-private-data",
      }),
    }),
    runtimeEnv(),
    context,
  );

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const result = await response.json();
  assert.equal(result.mode, "template");
  assert.match(result.draft.subject, /Boyle Heights/i);
  assert.match(result.draft.opening, /Council District 14/i);
  assert.match(result.notice, /review every line/i);
});

test("rejects cross-origin drafting requests", async () => {
  const worker = await getWorker();
  const response = await worker.fetch(
    new Request("http://localhost/api/draft", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://example.com",
      },
      body: "{}",
    }),
    runtimeEnv(),
    context,
  );

  assert.equal(response.status, 403);
});
