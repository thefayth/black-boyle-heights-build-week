type DraftRequest = {
  issue?: string;
  agency?: string;
  incidentDate?: string;
  facts?: string;
  outcome?: string;
  language?: string;
  clientSession?: string;
};

type RuntimeBindings = {
  OPENAI_API_KEY?: string;
  OPENAI_ADVOCACY_ENABLED?: string;
};

async function getRuntimeBindings(): Promise<RuntimeBindings> {
  const processBindings: RuntimeBindings = {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_ADVOCACY_ENABLED: process.env.OPENAI_ADVOCACY_ENABLED,
  };

  // Node's test loader does not implement Cloudflare's native module. Avoid
  // loading it when the deterministic path has been explicitly selected.
  if (processBindings.OPENAI_ADVOCACY_ENABLED === "false") return processBindings;

  try {
    const { env } = await import("cloudflare:workers");
    return { ...processBindings, ...(env as unknown as RuntimeBindings) };
  } catch {
    return processBindings;
  }
}

type Draft = {
  subject: string;
  opening: string;
  chronology: string[];
  impact: string;
  requestedRemedy: string[];
  closing: string;
};

const ISSUE_NAMES: Record<string, string> = {
  odor_air: "odor, smoke, or air quality",
  pests: "rats, flies, or other pests",
  housing: "housing costs, displacement, or habitability",
  anti_black: "anti-Black treatment or unequal access",
  infrastructure: "power, water, or public infrastructure",
  relief: "relief, benefits, or resource access",
};

const AGENCY_NAMES: Record<string, string> = {
  cd14: "Council District 14 / Councilmember Ysabel Jurado",
  la311: "Los Angeles 311",
  aqmd: "South Coast Air Quality Management District",
  crd: "California Civil Rights Department",
  hud: "HUD Office of Fair Housing and Equal Opportunity",
  doj: "U.S. Department of Justice Civil Rights Division",
};

function clean(value: unknown, maximum: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, maximum);
}

function templateDraft(payload: Required<Pick<DraftRequest, "issue" | "agency" | "incidentDate" | "facts" | "outcome">>): Draft {
  const issue = ISSUE_NAMES[payload.issue] ?? "community conditions";
  const agency = AGENCY_NAMES[payload.agency] ?? "the responsible agency";
  return {
    subject: `Request for documented action regarding ${issue} in Boyle Heights`,
    opening: `I am asking ${agency} to document, investigate, and respond to conditions affecting people who live, work, or visit Boyle Heights.`,
    chronology: [`On or around ${payload.incidentDate || "the date in my records"}, I observed: ${payload.facts}`],
    impact: "These conditions have affected my household, safety, housing stability, health, finances, or ability to use public resources as described in my record.",
    requestedRemedy: [payload.outcome || "Provide a written response, case number, responsible department, action timeline, and available relief.", "Preserve this complaint and related records.", "Explain how Black residents and other impacted residents will be included in outreach and relief."],
    closing: "Please confirm receipt, provide a tracking number, and respond in writing. I reserve the right to supplement this record as conditions continue.",
  };
}

async function privacyIdentifier(clientSession: string) {
  const bytes = new TextEncoder().encode(`black-boyle-heights:${clientSession}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return `bbh_${Array.from(new Uint8Array(digest)).slice(0, 12).map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function getOutputText(response: Record<string, unknown>) {
  if (typeof response.output_text === "string") return response.output_text;
  const output = Array.isArray(response.output) ? response.output : [];
  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const content = Array.isArray((item as { content?: unknown[] }).content) ? (item as { content: unknown[] }).content : [];
    for (const part of content) {
      if (part && typeof part === "object" && (part as { type?: string }).type === "output_text" && typeof (part as { text?: unknown }).text === "string") {
        return (part as { text: string }).text;
      }
    }
  }
  return "";
}

function isDraft(value: unknown): value is Draft {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Draft>;
  return [item.subject, item.opening, item.impact, item.closing].every((entry) => typeof entry === "string") && Array.isArray(item.chronology) && item.chronology.every((entry) => typeof entry === "string") && Array.isArray(item.requestedRemedy) && item.requestedRemedy.every((entry) => typeof entry === "string");
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 8_000) return Response.json({ error: "Request is too large." }, { status: 413 });

  const origin = request.headers.get("origin");
  if (origin && new URL(origin).origin !== new URL(request.url).origin) return Response.json({ error: "Cross-origin request rejected." }, { status: 403 });

  let body: DraftRequest;
  try {
    body = (await request.json()) as DraftRequest;
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const issue = clean(body.issue, 40);
  const agency = clean(body.agency, 40);
  const incidentDate = clean(body.incidentDate, 20);
  const facts = clean(body.facts, 1500);
  const outcome = clean(body.outcome, 500);
  const language = clean(body.language, 20) || "English";
  const clientSession = clean(body.clientSession, 100);

  if (!ISSUE_NAMES[issue] || !AGENCY_NAMES[agency] || facts.length < 20 || !clientSession) {
    return Response.json({ error: "Required drafting fields are missing or invalid." }, { status: 400 });
  }

  const fallback = templateDraft({ issue, agency, incidentDate, facts, outcome });
  const bindings = await getRuntimeBindings();
  const apiKey = bindings.OPENAI_API_KEY;
  const advocacyEnabled = bindings.OPENAI_ADVOCACY_ENABLED;
  if (!apiKey || advocacyEnabled === "false") {
    return Response.json({ mode: "template", draft: fallback, notice: "A structured offline template was created. Review every line before sending." }, { headers: { "Cache-Control": "no-store" } });
  }

  const instructions = [
    "You are the Black Boyle Heights Advocacy Draft Assistant.",
    "Create a concise, first-person civic complaint from only the resident-provided facts.",
    "Preserve uncertainty. Never state discriminatory intent, causation, toxicity, illness, or a legal violation as proven unless the resident explicitly says an authority made that finding.",
    "When anti-Black treatment is described, preserve the resident's voice using phrases such as 'I experienced,' 'I observed,' or 'I am concerned,' without flattening or sanitizing it.",
    "Be direct, dignified, specific, and non-threatening. Do not provide legal or medical advice.",
    "Ask for a case number, record preservation, a written response, the responsible office, action dates, and applicable relief.",
    `Write in ${language}.`,
  ].join(" ");

  const input = JSON.stringify({
    issue: ISSUE_NAMES[issue],
    recipient: AGENCY_NAMES[agency],
    dateObserved: incidentDate,
    residentFacts: facts,
    requestedOutcome: outcome || "A written response, accountable timeline, and available relief.",
  });

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-5.6-sol",
        instructions,
        input,
        reasoning: { effort: "low" },
        text: {
          verbosity: "low",
          format: {
            type: "json_schema",
            name: "black_boyle_heights_advocacy_draft",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                subject: { type: "string" },
                opening: { type: "string" },
                chronology: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 6 },
                impact: { type: "string" },
                requestedRemedy: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 6 },
                closing: { type: "string" },
              },
              required: ["subject", "opening", "chronology", "impact", "requestedRemedy", "closing"],
            },
          },
        },
        max_output_tokens: 1600,
        store: false,
        safety_identifier: await privacyIdentifier(clientSession),
      }),
    });

    if (!response.ok) throw new Error(`OpenAI request failed with status ${response.status}`);
    const responseJson = (await response.json()) as Record<string, unknown>;
    const outputText = getOutputText(responseJson);
    const parsed = JSON.parse(outputText) as unknown;
    if (!isDraft(parsed)) throw new Error("OpenAI response did not match the advocacy schema");

    return Response.json({ mode: "ai", model: responseJson.model ?? "gpt-5.6-sol", draft: parsed, notice: "GPT‑5.6 created a review copy from the facts you entered. Nothing was submitted." }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ mode: "template", draft: fallback, notice: "The live model was unavailable, so a structured offline template was created. Review every line before sending." }, { headers: { "Cache-Control": "no-store" } });
  }
}
