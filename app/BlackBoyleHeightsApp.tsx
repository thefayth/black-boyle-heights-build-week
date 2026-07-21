"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type EvidenceEntry = {
  id: string;
  date: string;
  category: string;
  area: string;
  observation: string;
  impact: string;
  caseNumber: string;
};

type Draft = {
  subject: string;
  opening: string;
  chronology: string[];
  impact: string;
  requestedRemedy: string[];
  closing: string;
};

type DraftResponse = {
  mode: "ai" | "template";
  model?: string;
  draft: Draft;
  notice: string;
};

function isEvidenceEntry(value: unknown): value is EvidenceEntry {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<EvidenceEntry>;
  return [item.id, item.date, item.category, item.area, item.observation, item.impact, item.caseNumber]
    .every((field) => typeof field === "string");
}

const ISSUE_OPTIONS = [
  ["odor_air", "Odor, smoke or air quality"],
  ["pests", "Rats, flies or other pests"],
  ["housing", "Housing costs, displacement or habitability"],
  ["anti_black", "Anti-Black treatment or unequal access"],
  ["infrastructure", "Power, water or public infrastructure"],
  ["relief", "Relief, benefits or resource access"],
] as const;

const AGENCY_OPTIONS = [
  ["cd14", "Council District 14 / Councilmember Jurado"],
  ["la311", "Los Angeles 311"],
  ["aqmd", "South Coast AQMD"],
  ["crd", "California Civil Rights Department"],
  ["hud", "HUD Fair Housing"],
  ["doj", "U.S. DOJ Civil Rights"],
] as const;

const AGENCY_NAMES = Object.fromEntries(AGENCY_OPTIONS);
const ISSUE_NAMES = Object.fromEntries(ISSUE_OPTIONS);

const SOURCE_CARDS = [
  {
    label: "Verified public fact",
    title: "City emergency order",
    body: "Fire timeline, 85 million pounds of stored food, public costs, cleanup authority and the 45-day removal requirement.",
    href: "https://mayor.lacity.gov/sites/g/files/wph2066/files/2026-06/Boyle%20Heights%20Fire%20Response%20%26%20Recovery%20Actions%20%28EO%202%29%20-%20Unified%20Recovery%20Command%20.pdf",
  },
  {
    label: "Verified public fact",
    title: "South Coast AQMD response",
    body: "Current complaint instructions, public-nuisance violations, air-quality information and residential purifier resources.",
    href: "https://www.aqmd.gov/palos",
  },
  {
    label: "Verified public fact",
    title: "City recovery resources",
    body: "City updates covering cleanup, testing, pest control and assistance available to impacted residents and businesses.",
    href: "https://mayor.lacity.gov/news/latest-updates-lineage-warehouse-fire-recovery-and-resources-impacted-residents",
  },
  {
    label: "Comparison case",
    title: "Delanco, New Jersey",
    body: "A 2013 cold-storage fire where 35 million pounds of spoiled food were removed in roughly two weeks after access.",
    href: "https://patch.com/new-jersey/cinnaminson/dietz--watson-fire-completely-extinguished",
  },
  {
    label: "Comparison case",
    title: "Finley, Washington",
    body: "A 2024 Lineage fire that smoldered for weeks, followed by a months-long cleanup and continuing resident concerns.",
    href: "https://www.nwpb.org/nw-news/2025-02-26/finley-residents-hire-attorneys-to-investigate-cold-storage-warehouse-fire",
  },
  {
    label: "Scale source",
    title: "NOAA blue-whale benchmark",
    body: "NOAA lists a maximum blue-whale weight of 330,000 pounds, used only to make the food inventory understandable.",
    href: "https://www.fisheries.noaa.gov/species/blue-whale",
  },
];

function draftToText(draft: Draft, agency: string) {
  return [
    `To: ${agency}`,
    `Subject: ${draft.subject}`,
    "",
    draft.opening,
    "",
    ...draft.chronology.map((item) => `• ${item}`),
    "",
    `Impact: ${draft.impact}`,
    "",
    "Requested action:",
    ...draft.requestedRemedy.map((item) => `• ${item}`),
    "",
    draft.closing,
    "",
    "This draft reflects the resident's own account and has not been independently verified by Black Boyle Heights.",
  ].join("\n");
}

function buildTemplateDraft(issue: string, agency: string, date: string, facts: string, outcome: string): Draft {
  const issueName = ISSUE_NAMES[issue] ?? "community impact";
  const agencyName = AGENCY_NAMES[agency] ?? "the responsible agency";
  return {
    subject: `Request for documented action regarding ${issueName} in Boyle Heights`,
    opening: `I am asking ${agencyName} to document, investigate, and respond to conditions affecting people who live, work, or visit Boyle Heights.`,
    chronology: [`On or around ${date || "the date noted in my records"}, I observed: ${facts || "conditions recorded in my evidence log"}.`],
    impact: "These conditions have affected my household, safety, housing stability, health, finances, or ability to use public resources as described in my attached record.",
    requestedRemedy: [outcome || "Provide a written response, case number, responsible department, action timeline, and available relief.", "Preserve this complaint and all related records.", "Explain how Black residents and other impacted residents will be included in outreach and relief."],
    closing: "Please confirm receipt, provide a tracking number, and respond in writing. I reserve the right to supplement this record as conditions continue.",
  };
}

function downloadFile(name: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function BlackBoyleHeightsApp() {
  const [issue, setIssue] = useState("odor_air");
  const [agency, setAgency] = useState("cd14");
  const [incidentDate, setIncidentDate] = useState("2026-07-21");
  const [facts, setFacts] = useState("");
  const [outcome, setOutcome] = useState("");
  const [language, setLanguage] = useState("English");
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [draftResult, setDraftResult] = useState<DraftResponse | null>(null);
  const [draftStatus, setDraftStatus] = useState("");
  const [isDrafting, setIsDrafting] = useState(false);

  const [entries, setEntries] = useState<EvidenceEntry[]>([]);
  const [evidenceLoaded, setEvidenceLoaded] = useState(false);
  const [entryDate, setEntryDate] = useState("2026-07-21");
  const [entryCategory, setEntryCategory] = useState("Odor / air");
  const [entryArea, setEntryArea] = useState("");
  const [entryObservation, setEntryObservation] = useState("");
  const [entryImpact, setEntryImpact] = useState("");
  const [entryCase, setEntryCase] = useState("");
  const [evidenceStatus, setEvidenceStatus] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("bbh-evidence-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as unknown;
          if (!Array.isArray(parsed) || !parsed.every(isEvidenceEntry)) throw new Error("Invalid evidence record");
          setEntries(parsed);
        }
      } catch {
        setEvidenceStatus("A saved record could not be opened. New entries can still be kept on this device.");
      } finally {
        setEvidenceLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!evidenceLoaded) return;
    window.localStorage.setItem("bbh-evidence-v1", JSON.stringify(entries));
  }, [entries, evidenceLoaded]);

  const evidenceSummary = useMemo(
    () => entries.map((entry, index) => [
      `${index + 1}. ${entry.date} — ${entry.category}`,
      `Area: ${entry.area || "Not recorded"}`,
      `Observed: ${entry.observation}`,
      `Impact/cost: ${entry.impact || "Not recorded"}`,
      `Agency case number: ${entry.caseNumber || "Not recorded"}`,
    ].join("\n")).join("\n\n"),
    [entries]
  );

  async function handleDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!privacyChecked) {
      setDraftStatus("Confirm that you removed private identifying information before generating a draft.");
      return;
    }
    if (facts.trim().length < 20) {
      setDraftStatus("Add at least one specific, dated observation before generating a draft.");
      return;
    }

    setIsDrafting(true);
    setDraftStatus("Building a clear, evidence-bounded draft…");
    setDraftResult(null);

    try {
      let clientSession = window.localStorage.getItem("bbh-client-session");
      if (!clientSession) {
        clientSession = crypto.randomUUID();
        window.localStorage.setItem("bbh-client-session", clientSession);
      }

      const response = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issue, agency, incidentDate, facts, outcome, language, clientSession }),
      });
      if (!response.ok) throw new Error("Draft request failed");
      const result = (await response.json()) as DraftResponse;
      setDraftResult(result);
      setDraftStatus(result.notice);
    } catch {
      const fallback = buildTemplateDraft(issue, agency, incidentDate, facts.trim(), outcome.trim());
      setDraftResult({ mode: "template", draft: fallback, notice: "The live drafting service was unavailable, so your facts were placed into the offline template." });
      setDraftStatus("Offline template created. Review every line before sending.");
    } finally {
      setIsDrafting(false);
    }
  }

  function addEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (entryObservation.trim().length < 10) {
      setEvidenceStatus("Add a concrete observation before saving the entry.");
      return;
    }
    const entry: EvidenceEntry = {
      id: crypto.randomUUID(),
      date: entryDate,
      category: entryCategory,
      area: entryArea.trim(),
      observation: entryObservation.trim(),
      impact: entryImpact.trim(),
      caseNumber: entryCase.trim(),
    };
    setEntries((current) => [entry, ...current]);
    setEntryObservation("");
    setEntryImpact("");
    setEntryCase("");
    setEvidenceStatus("Saved only in this browser on this device.");
  }

  const currentDraftText = draftResult ? draftToText(draftResult.draft, AGENCY_NAMES[agency]) : "";

  return (
    <div className="siteShell">
      <a className="skipLink" href="#main">Skip to main content</a>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Black Boyle Heights home">
          <span className="brandMark" aria-hidden="true">BBH</span>
          <span className="brandText">Black Boyle Heights</span>
        </a>
        <nav className="navLinks" aria-label="Primary navigation">
          <a href="#facts">What happened</a>
          <a href="#act">Get help</a>
          <a href="#demands">Our demands</a>
          <a className="navAction" href="#tools">Build your record</a>
        </nav>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="heroInner">
            <p className="eyebrow"><span className="pulseDot" aria-hidden="true" /> Resident-built · Updated July 21, 2026</p>
            <h1>Black <span>Boyle Heights</span></h1>
            <p className="heroLead">Know what happened. Build your record. Press for repair. A Black-centered guide for people who live, work, love, and pass through Boyle Heights.</p>
            <div className="buttonRow">
              <a className="button" href="#tools">Build a complaint</a>
              <a className="button secondary" href="#act">Find help now</a>
            </div>
          </div>
        </section>

        <div className="trustStrip" aria-label="Site principles">
          <div className="trustItem">Facts carry sources</div>
          <div className="trustItem">Your evidence stays local</div>
          <div className="trustItem">Black experience is not erased</div>
          <div className="trustItem">You review before sending</div>
        </div>

        <section className="section" id="facts">
          <div className="sectionInner">
            <p className="sectionKicker">The scale, without the fog</p>
            <h2 className="sectionTitle">85 million pounds is not an abstract number.</h2>
            <p className="sectionIntro">City records say approximately 85 million pounds of frozen food were stored at the Lineage facility when refrigeration was lost. Stored, burned, and spoiled are different claims. This site keeps them separate.</p>
            <div className="labelLegend" aria-label="Evidence labels">
              <span className="factTag verified">Verified public fact</span>
              <span className="factTag account">Faith’s account</span>
              <span className="factTag demand">Community demand</span>
              <span className="factTag open">Awaiting an answer</span>
            </div>

            <div className="scaleGrid">
              <div className="scaleNumberCard">
                <div>
                  <span className="factTag verified">Scale comparison</span>
                  <p className="scaleNumber">258</p>
                  <p className="scaleUnit">maximum-size blue-whale equivalents</p>
                </div>
                <p>Not literal whales. A visual translation of the reported inventory.</p>
              </div>
              <div className="scaleExplain">
                <div className="whaleField" aria-hidden="true">
                  {Array.from({ length: 258 }, (_, index) => <span className="whaleDot" key={index} />)}
                </div>
                <div className="mathCard">
                  <strong>85,000,000 ÷ 330,000 = 257.6</strong>
                  <p>NOAA lists blue whales at up to 330,000 pounds. We round the comparison to 258.</p>
                </div>
                <div className="mathCard">
                  <strong>Why the distinction matters</strong>
                  <p>The city described 85 million pounds as stored inventory and said loss of refrigeration caused spoilage and decomposition of all or substantially all of it. That does not mean all 85 million pounds burned.</p>
                </div>
              </div>
            </div>

            <div className="timeline" aria-label="Incident timeline">
              <div className="timelineItem"><div className="timelineDate">June 17</div><div><h3>Fire begins</h3><p>The fire ignited inside an approximately 491,000-square-foot cold-storage facility.</p></div></div>
              <div className="timelineItem"><div className="timelineDate">Eight days</div><div><h3>Firefighting continues</h3><p>City records describe around-the-clock operations and more than $5 million in LAFD costs by June 22.</p></div></div>
              <div className="timelineItem"><div className="timelineDate">June 29</div><div><h3>Emergency recovery order</h3><p>The mayor directed a unified recovery command, environmental monitoring, public reporting and removal deadlines.</p></div></div>
              <div className="timelineItem"><div className="timelineDate">July 12–15</div><div><h3>AQMD violations</h3><p>South Coast AQMD posted repeated public-nuisance violations connected to confirmed odor complaints during cleanup.</p></div></div>
              <div className="timelineItem"><div className="timelineDate">August 13</div><div><h3>Removal deadline</h3><p>The city’s 45-day requirement is a deadline, not proof that all remediation or neighborhood impacts end that day.</p></div></div>
            </div>
          </div>
        </section>

        <section className="section alt" id="act">
          <div className="sectionInner">
            <p className="sectionKicker">Choose the right door</p>
            <h2 className="sectionTitle">Report it once. Keep the number.</h2>
            <p className="sectionIntro">Different systems do different jobs. Save every confirmation number, date, photo, receipt, symptom note, and name of the office you contacted.</p>
            <div className="actionGrid">
              <article className="actionCard emergency"><p className="cardLabel">Immediate danger</p><p className="actionNumber">911</p><p>Fire, gas odor, severe breathing difficulty, chest pain, collapse, violence, or an emergency happening now.</p><a className="smallButton dark" href="tel:911">Call 911</a></article>
              <article className="actionCard help"><p className="cardLabel">Relief and referrals</p><p className="actionNumber">211</p><p>Ask for housing, food, health, legal and local disaster-resource navigation. Write down the referral and case number.</p><a className="smallButton dark" href="tel:211">Call 211</a></article>
              <article className="actionCard"><p className="cardLabel">City service record</p><p className="actionNumber">311</p><p>Create a city record for pests, illegal dumping, sanitation, street conditions and other city-service problems.</p><a className="smallButton dark" href="https://myla311.lacity.gov/s/" target="_blank" rel="noreferrer">Open MyLA311</a></article>
              <article className="actionCard air"><p className="cardLabel">Odor / air complaint</p><p className="actionNumber">AQMD</p><p>Report odors, smoke and air-quality concerns. Complaint patterns can support inspection and enforcement.</p><a className="smallButton dark" href="https://www.aqmd.gov/home/air-quality/complaints" target="_blank" rel="noreferrer">File AQMD complaint</a></article>
              <article className="actionCard"><p className="cardLabel">Council District 14</p><p className="actionNumber">CD14</p><p>Ask Councilmember Ysabel Jurado’s office for a written response, responsible department, relief route and timeline.</p><a className="smallButton dark" href="https://cd14.lacity.gov/about" target="_blank" rel="noreferrer">CD14 offices and phones</a></article>
              <article className="actionCard"><p className="cardLabel">Civil rights / housing</p><p className="actionNumber">Rights</p><p>Use the route matching what happened: California Civil Rights, HUD Fair Housing, or the U.S. DOJ Civil Rights portal.</p><a className="smallButton dark" href="https://calcivilrights.ca.gov/complaintprocess/" target="_blank" rel="noreferrer">Start with California CRD</a></article>
            </div>
          </div>
        </section>

        <section className="section darkSection" id="tools">
          <div className="sectionInner">
            <p className="sectionKicker">Resident tools</p>
            <h2 className="sectionTitle">Memory becomes leverage when it has dates and receipts.</h2>
            <p className="sectionIntro">These tools help you organize what you already know. They do not decide whether a law was violated, replace an attorney, or submit anything for you.</p>
            <div className="privacyBanner">
              <div className="privacyIcon" aria-hidden="true">✓</div>
              <div><strong>Privacy boundary</strong>Evidence entries stay in this browser. The drafting tool receives only the words you deliberately send. Do not enter names, a child’s information, an exact home address, medical records, passwords, or legal documents.</div>
            </div>

            <div className="toolGrid">
              <section className="toolPanel" aria-labelledby="draft-title">
                <p className="cardLabel">Powered by GPT‑5.6</p>
                <h3 id="draft-title">Advocacy Draft Builder</h3>
                <p>Turn dated observations into a firm, reviewable complaint. You stay the author and sender.</p>
                <form onSubmit={handleDraft}>
                  <div className="formGrid">
                    <div className="field"><label htmlFor="issue">What happened?</label><select id="issue" value={issue} onChange={(e) => setIssue(e.target.value)}>{ISSUE_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></div>
                    <div className="field"><label htmlFor="agency">Who should answer?</label><select id="agency" value={agency} onChange={(e) => setAgency(e.target.value)}>{AGENCY_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></div>
                    <div className="field"><label htmlFor="incident-date">Date observed</label><input id="incident-date" type="date" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} /></div>
                    <div className="field"><label htmlFor="language">Draft language</label><select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}><option>English</option><option>Spanish</option></select></div>
                    <div className="field full"><label htmlFor="facts">Only the facts you personally know</label><textarea id="facts" maxLength={1500} required value={facts} onChange={(e) => setFacts(e.target.value)} placeholder="Example: On July 20 at approximately 7:30 AM, I smelled a strong decomposing odor near Soto Street. I reported it to AQMD and received case number…" /><span className="fieldHint">{facts.length}/1500 characters. Avoid conclusions you cannot document.</span></div>
                    <div className="field full"><label htmlFor="outcome">What response or remedy do you want?</label><textarea id="outcome" maxLength={500} value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="Written response, inspection, relocation support, reimbursement process, daily cleanup milestones…" /><span className="fieldHint">{outcome.length}/500 characters.</span></div>
                  </div>
                  <label className="checkRow"><input type="checkbox" checked={privacyChecked} onChange={(e) => setPrivacyChecked(e.target.checked)} /><span>I removed names, an exact home address, children’s information, medical records, passwords, and legal documents. I understand I must review the draft before sending.</span></label>
                  <button className="button dark" type="submit" disabled={isDrafting}>{isDrafting ? "Drafting…" : "Build my draft"}</button>
                  <p className="statusText" role="status" aria-live="polite">{draftStatus}</p>
                </form>
                {draftResult && <div className="resultCard"><div className="resultHeader"><h4>Your review copy</h4><span className="modeChip">{draftResult.mode === "ai" ? "GPT‑5.6 draft" : "Offline template"}</span></div><div className="draftText">{currentDraftText}</div><div className="buttonCluster"><button className="smallButton dark" type="button" onClick={async () => { await navigator.clipboard.writeText(currentDraftText); setDraftStatus("Draft copied. Review it before sending."); }}>Copy draft</button><button className="smallButton" type="button" onClick={() => downloadFile("black-boyle-heights-advocacy-draft.txt", currentDraftText, "text/plain")}>Download .txt</button></div></div>}
              </section>

              <section className="toolPanel" aria-labelledby="evidence-title">
                <p className="cardLabel">Stored on this device only</p>
                <h3 id="evidence-title">Private Evidence Locker</h3>
                <p>Create a chronological receipt. Photograph evidence with your own camera; this tool does not upload images.</p>
                <form onSubmit={addEvidence}>
                  <div className="formGrid">
                    <div className="field"><label htmlFor="entry-date">Date</label><input id="entry-date" type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} /></div>
                    <div className="field"><label htmlFor="entry-category">Category</label><select id="entry-category" value={entryCategory} onChange={(e) => setEntryCategory(e.target.value)}><option>Odor / air</option><option>Pests</option><option>Housing / utilities</option><option>Health impact</option><option>Unequal treatment</option><option>Cost / lost property</option><option>Agency contact</option></select></div>
                    <div className="field full"><label htmlFor="entry-area">Approximate area — not an exact address</label><input id="entry-area" maxLength={100} value={entryArea} onChange={(e) => setEntryArea(e.target.value)} placeholder="Cross streets or general block" /></div>
                    <div className="field full"><label htmlFor="entry-observation">What you directly observed</label><textarea id="entry-observation" maxLength={1000} required value={entryObservation} onChange={(e) => setEntryObservation(e.target.value)} placeholder="Time, smell, visible pests, outage duration, words said, action taken…" /></div>
                    <div className="field full"><label htmlFor="entry-impact">Impact or cost</label><textarea id="entry-impact" maxLength={500} value={entryImpact} onChange={(e) => setEntryImpact(e.target.value)} placeholder="Hotel, cleaning, food loss, missed work, replacement filters…" /></div>
                    <div className="field full"><label htmlFor="entry-case">Agency case number</label><input id="entry-case" maxLength={100} value={entryCase} onChange={(e) => setEntryCase(e.target.value)} placeholder="311, AQMD, insurer or other reference" /></div>
                  </div>
                  <button className="button dark" type="submit">Save on this device</button>
                  <p className="statusText" role="status" aria-live="polite">{evidenceStatus}</p>
                </form>
                <div className="evidenceList" aria-label="Saved evidence entries">
                  {entries.length === 0 ? <div className="emptyState">No entries yet. Your first saved observation will appear here.</div> : entries.map((entry) => <article className="evidenceItem" key={entry.id}><div className="evidenceItemHeader"><span>{entry.date} · {entry.category}</span><button className="textButton" type="button" onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))}>Remove</button></div><p><strong>Area:</strong> {entry.area || "Not recorded"}</p><p>{entry.observation}</p>{entry.impact && <p><strong>Impact/cost:</strong> {entry.impact}</p>}{entry.caseNumber && <p><strong>Case:</strong> {entry.caseNumber}</p>}</article>)}
                </div>
                {entries.length > 0 && <div className="buttonCluster"><button className="smallButton dark" type="button" onClick={() => downloadFile(`black-boyle-heights-evidence-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), notice: "Resident-authored, not independently verified by Black Boyle Heights.", entries }, null, 2), "application/json")}>Export JSON receipt</button><button className="smallButton" type="button" onClick={async () => { await navigator.clipboard.writeText(evidenceSummary); setEvidenceStatus("Evidence summary copied."); }}>Copy summary</button></div>}
              </section>
            </div>
          </div>
        </section>

        <section className="section" id="comparisons">
          <div className="sectionInner">
            <p className="sectionKicker">What other places show</p>
            <h2 className="sectionTitle">Cleanup speed is a policy choice, not just a calendar.</h2>
            <p className="sectionIntro">These are comparison cases, not promises. They show why residents should ask for daily tonnage, access dates, truck counts, independent monitoring and a government step-in trigger.</p>
            <div className="comparisonGrid">
              <article className="storyCard" data-year="2013"><span className="factTag verified">Comparison case</span><p className="storyNumber">35 million lbs</p><h3>Delanco, New Jersey</h3><p>Reportedly removed in roughly two weeks after crews obtained access—much faster than the original eight-week expectation.</p></article>
              <article className="storyCard" data-year="2024"><span className="factTag verified">Comparison case</span><p className="storyNumber">Months</p><h3>Finley, Washington</h3><p>A Lineage facility burned and smoldered for weeks; cleanup continued for months while residents documented odor, irritation and environmental concerns.</p></article>
            </div>
          </div>
        </section>

        <section className="section alt" id="demands">
          <div className="sectionInner">
            <p className="sectionKicker">Community demands</p>
            <h2 className="sectionTitle">Relief must find Black residents, not erase us from the count.</h2>
            <p className="sectionIntro">These are organizing positions—not claims that government has already agreed. Black residents, unhoused neighbors, renters, homeowners, workers and visitors deserve an explicit place in the recovery.</p>
            <div className="demandGrid">
              <article className="demandCard"><span className="factTag demand">Demand 01</span><h3>Publish daily cleanup milestones</h3><p>Tonnage removed, truck counts, odors, pest treatment, missed targets and the party responsible for each delay.</p></article>
              <article className="demandCard"><span className="factTag demand">Demand 02</span><h3>Independent air, water and soil review</h3><p>Methods, locations, detection limits and results released in language ordinary residents can use.</p></article>
              <article className="demandCard"><span className="factTag demand">Demand 03</span><h3>Replacement and relocation support</h3><p>Hotel stays, cleaning, air filters, food replacement, pest treatment, rent impact and lost work.</p></article>
              <article className="demandCard"><span className="factTag demand">Demand 04</span><h3>Black-specific outreach and data</h3><p>Measure who receives relief, who is missed, who was already displaced and who cannot safely navigate existing systems.</p></article>
              <article className="demandCard"><span className="factTag demand">Demand 05</span><h3>Reparative housing relief</h3><p>Include Black people pushed into homelessness, substandard housing or displacement by long-term exclusion and present crisis costs.</p></article>
              <article className="demandCard"><span className="factTag demand">Demand 06</span><h3>Automatic enforcement and step-in</h3><p>Penalties for missed milestones and a public trigger for government-led removal when private cleanup fails.</p></article>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="sectionInner">
            <div className="founderStatement">
              <div className="founderMark" aria-hidden="true">FC</div>
              <div><span className="factTag account">Faith’s organizing position</span><p className="founderPosition">Black residents should not have to disappear from a neighborhood before anyone notices what happened to us. Even if mine is the last Black family in Boyle Heights, our memories, costs, complaints, relationships and plans belong in the record—and we can organize from them.</p><cite>Faith Cheltenham · Founder, Black Boyle Heights</cite><div className="buttonRow"><a className="button" href="https://faithcheltenham.com/contact/" target="_blank" rel="noreferrer">Press and ally contact</a></div></div>
            </div>
          </div>
        </section>

        <section className="section alt" id="sources">
          <div className="sectionInner">
            <p className="sectionKicker">Receipts, not vibes</p>
            <h2 className="sectionTitle">Read the source. Check the date.</h2>
            <p className="sectionIntro">Public conditions and resources change. Follow the official page, preserve screenshots and record when an agency answer differs from what was published.</p>
            <div className="sourceGrid">{SOURCE_CARDS.map((source) => <article className="sourceCard" key={source.title}><p className="cardLabel">{source.label}</p><h3>{source.title}</h3><p>{source.body}</p><a href={source.href} target="_blank" rel="noreferrer">Open source ↗</a></article>)}</div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footerInner">
          <div><h2>Black Boyle Heights</h2><p>A resident-built public-interest tool. Black-centered, publicly accessible, and designed to preserve evidence without extracting it.</p><p className="finePrint">Not legal or medical advice. Drafts and evidence entries are resident-authored and are not independently verified by Black Boyle Heights. In an emergency, call 911.</p></div>
          <div className="footerLinks"><a href="#top">Back to top</a><a href="https://github.com/thefayth/black-boyle-heights-build-week" target="_blank" rel="noreferrer">Source code · AGPL-3.0</a><a href="https://www.aqmd.gov/palos" target="_blank" rel="noreferrer">AQMD incident page</a><a href="https://civilrights.justice.gov/report/" target="_blank" rel="noreferrer">U.S. DOJ Civil Rights</a><a href="https://www.hud.gov/program_offices/fair_housing_equal_opp/complaint-process" target="_blank" rel="noreferrer">HUD Fair Housing</a></div>
        </div>
      </footer>
    </div>
  );
}
