"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { attachSectionAI, reportResult, usePersistentState, useSuite } from "@/lib/suite/store";
import { SectionPdfButton } from "@/components/suite/report-menu";
import { askAI, sourceLabel } from "@/lib/suite/ai";
import { Markdown } from "@/components/suite/markdown";

const EXAMPLES: Record<string, { vision: string; mission: string }> = {
  apple: {
    vision: "We believe that we are on the face of the earth to make great products and that's not changing.",
    mission: "To bring the best user experience to customers through innovative hardware, software, and services.",
  },
  linkedin: {
    vision: "Create economic opportunity for every member of the global workforce.",
    mission: "To connect the world's professionals to make them more productive and successful.",
  },
  fedex: {
    vision: "To be the world's greatest and most successful transportation company.",
    mission: "FedEx Corporation will produce superior financial returns for its shareowners by providing high value-added logistics, transportation and related business services through focused operating companies.",
  },
  wtgrant: {
    vision: "",
    mission: "We are unsure whether to be a Kmart or a J.C. Penney. We tried to be both and ended up being neither.",
  },
  jnj: {
    vision: "To be the world's most trusted healthcare company.",
    mission: "Our Credo: We believe our first responsibility is to the patients, doctors and nurses, to mothers and fathers and all others who use our products and services. We are responsible to our employees. We are responsible to the communities in which we live and work and to the world community. Our final responsibility is to our stockholders.",
  },
  disney: {
    vision: "To be one of the world's leading producers and providers of entertainment and information.",
    mission: "The Walt Disney Company's mission is to entertain, inform and inspire people around the globe through the power of unparalleled storytelling, reflecting the iconic brands, creative minds and innovative technologies that make ours the world's premier entertainment company.",
  },
  starbucks: {
    vision: "To establish Starbucks as the premier purveyor of the finest coffee in the world while maintaining our uncompromising principles while we grow.",
    mission: "To inspire and nurture the human spirit — one person, one cup and one neighborhood at a time.",
  },
};

const VISION_TRAITS = ["Aspirational", "Future-Oriented", "Concise", "Inspiring", "Unique"];
const MISSION_COMPONENTS = [
  "Customers", "Products/Services", "Markets", "Technology",
  "Survival/Growth/Profit", "Philosophy", "Self-Concept",
  "Public Image", "Employees"
];

function analyzeStatement(vision: string, mission: string) {
  const combined = (vision + " " + mission).toLowerCase();
  const visionLower = vision.toLowerCase();

  const checkVision = (trait: string): boolean => {
    if (!vision.trim()) return false;
    switch (trait) {
      case "Aspirational": return /dream|great|best|lead|premier|inspir|vision|strive|aspir|become|world/i.test(visionLower);
      case "Future-Oriented": return /will|future|become|creat|establish|tomorro|next|beyond|forward|opportunit/i.test(visionLower);
      case "Concise": return vision.split(/\s+/).length <= 30;
      case "Inspiring": return /inspir|great|power|impact|transform|chang|believe|passion|extraordinary/i.test(visionLower);
      case "Unique": return /only|unique|different|unparallel|unlike|first|premier|finest/i.test(visionLower);
      default: return false;
    }
  };

  const checkMission = (comp: string): boolean => {
    if (!mission.trim()) return false;
    switch (comp) {
      case "Customers": return /customer|client|user|patient|people|member|consumer|mother|father|doctor|nurse/i.test(combined);
      case "Products/Services": return /product|service|solution|software|hardware|coffee|entertainment|logistics|transport/i.test(combined);
      case "Markets": return /world|global|market|region|everywhere|communit|neighborhood/i.test(combined);
      case "Technology": return /technolog|innovat|digital|platform|system|creative/i.test(combined);
      case "Survival/Growth/Profit": return /growth|profit|return|revenue|financial|sustain|succeed|success|grow|survival/i.test(combined);
      case "Philosophy": return /believe|value|principle|integrit|trust|responsib|credo|ethic|uncompromis/i.test(combined);
      case "Self-Concept": return /lead|best|premier|great|superior|finest|trusted|iconic/i.test(combined);
      case "Public Image": return /community|social|environment|public|responsib|world community|society/i.test(combined);
      case "Employees": return /employee|team|people|workforce|staff|talent|member|professional/i.test(combined);
      default: return false;
    }
  };

  const visionResults = VISION_TRAITS.map(t => ({ name: t, present: checkVision(t) }));
  const missionResults = MISSION_COMPONENTS.map(c => ({ name: c, present: checkMission(c) }));

  const visionScore = visionResults.filter(r => r.present).length;
  const missionScore = missionResults.filter(r => r.present).length;
  const totalScore = Math.round(((visionScore / 5) * 40 + (missionScore / 9) * 60));

  return { visionResults, missionResults, visionScore, missionScore, totalScore };
}

const DiagnoseTab = () => {
  const [vision, setVision] = usePersistentState("vision-compass:vision", "");
  const [mission, setMission] = usePersistentState("vision-compass:mission", "");
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = usePersistentState<ReturnType<typeof analyzeStatement> | null>("vision-compass:results", null);
  const [aiBusy, setAiBusy] = useState(false);
  const savedResult = useSuite().results["vision-compass"];
  const saved = savedResult?.sections?.find(x => x.id === "diagnose");

  useEffect(() => {
    if (!results) return;
    const missingM = results.missionResults.filter(r => !r.present).map(r => r.name);
    const missingV = results.visionResults.filter(r => !r.present).map(r => r.name);
    reportResult("vision-compass", {
      score: results.totalScore,
      headline: `${getScoreLabel(results.totalScore).title}: ${results.visionScore}/5 vision traits and ${results.missionScore}/9 mission components present.`,
      metrics: [
        { label: "Statement strength (0-100)", value: results.totalScore },
        { label: "Vision traits present", value: `${results.visionScore} of 5` },
        { label: "Mission components present", value: `${results.missionScore} of 9` },
        { label: "Vision length", value: `${wordCount(vision)} words` },
        { label: "Mission length", value: `${wordCount(mission)} words` },
      ],
      highlights: [
        vision ? `Vision: "${vision}"` : "No vision statement entered.",
        mission ? `Mission: "${mission}"` : "No mission statement entered.",
        missingV.length ? `Missing vision traits: ${missingV.join(", ")}.` : "All five vision traits are present.",
        missingM.length ? `Missing mission components: ${missingM.join(", ")}.` : "All nine mission components are present.",
      ],
      sections: [{
        id: "diagnose",
        title: "Statement diagnosis",
        headline: `${getScoreLabel(results.totalScore).title}: score ${results.totalScore}/100.`,
        metrics: [
          { label: "Statement strength (0-100)", value: results.totalScore },
          { label: "Vision traits present", value: `${results.visionScore} of 5` },
          { label: "Mission components present", value: `${results.missionScore} of 9` },
        ],
        highlights: [vision ? `Vision: "${vision}"` : "No vision statement entered.", mission ? `Mission: "${mission}"` : "No mission statement entered."],
        tables: [{
        title: "Component checklist",
        columns: ["Type", "Component", "Present"],
        rows: [
          ...results.visionResults.map(r => ["Vision trait", r.name, r.present ? "Yes" : "No"]),
          ...results.missionResults.map(r => ["Mission component", r.name, r.present ? "Yes" : "No"]),
        ],
      }],
      }],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results]);

  const runAI = async () => {
    if (!results) return;
    setAiBusy(true);
    const a = await askAI({ task: "vision-compass", payload: {
      vision, mission, visionScore: results.visionScore, missionScore: results.missionScore, totalScore: results.totalScore,
      missing: [...results.visionResults, ...results.missionResults].filter(r => !r.present).map(r => r.name),
    }});
    attachSectionAI("vision-compass", "diagnose", "Statement diagnosis", a.text, a.source);
    setAiBusy(false);
  };

  const loadExample = (key: string) => {
    const ex = EXAMPLES[key];
    if (ex) {
      setVision(ex.vision);
      setMission(ex.mission);
      setResults(null);
    }
  };

  const runAnalysis = () => {
    if (!vision.trim() && !mission.trim()) return;
    setAnalyzing(true);
    setResults(null);
    setTimeout(() => {
      setResults(analyzeStatement(vision, mission));
      setAnalyzing(false);
    }, 1200);
  };

  const wordCount = (text: string) => text.trim() ? text.trim().split(/\s+/).length : 0;

  const getScoreColor = (score: number) => {
    if (score >= 75) return { bg: "bg-teal-light", border: "border-teal", text: "text-teal-dark", circle: "bg-teal text-teal-foreground" };
    if (score >= 45) return { bg: "bg-amber-light", border: "border-amber", text: "text-amber", circle: "bg-amber text-card" };
    return { bg: "bg-app-red-light", border: "border-app-red", text: "text-app-red-dark", circle: "bg-app-red text-card" };
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return { title: "Excellent — Strong Attractor", desc: "This statement exhibits a dominant schema with most critical components present. The organization has a stable attractor that can guide agent behavior through disruptions." };
    if (score >= 65) return { title: "Good — Emerging Attractor", desc: "A solid foundation. Address the missing components below to strengthen the attractor and create more organizational coherence." };
    if (score >= 45) return { title: "Fair — Weak Attractor", desc: "Several key components are missing. The statement may not generate enough gravitational pull to align behavior across the organization." };
    return { title: "Poor — Unstable Attractor", desc: "Critical gaps risk creating the W.T. Grant scenario — divergent interpretations of purpose that can destabilize the entire system." };
  };

  return (
    <div>
      {/* Intro Banner */}
      <div className="bg-gradient-to-br from-primary to-[#2e2560] rounded-lg p-6 flex gap-5 items-start mb-7 text-primary-foreground">
        <div className="w-11 h-11 rounded-[10px] bg-primary-foreground/10 flex items-center justify-center flex-shrink-0 text-[22px]">
          🔬
        </div>
        <div>
          <h2 className="text-base font-semibold mb-1">Statement Diagnostic Engine</h2>
          <p className="text-[13px] text-primary-foreground/70 leading-relaxed">
            Paste any company's vision or mission statement below. The engine checks all 9 mission components and 5 vision traits, showing exactly what is present and what is missing — with a CAS health score.
          </p>
          <span className="inline-block text-[10px] font-semibold tracking-[0.1em] uppercase px-2.5 py-0.5 rounded-full bg-primary-foreground/15 text-primary-foreground/90 mt-2">
            CAS · Stable Attractor Analysis
          </span>
        </div>
      </div>

      {/* Example Pills */}
      <div className="mb-7">
        <label className="text-xs font-semibold tracking-[0.06em] uppercase text-ink-faint block mb-2.5">
          Load an example
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            { key: "apple", label: "🍎 Apple" },
            { key: "linkedin", label: "💼 LinkedIn" },
            { key: "fedex", label: "📦 FedEx" },
            { key: "wtgrant", label: "⚠️ W.T. Grant (failed)" },
            { key: "jnj", label: "💊 Johnson & Johnson" },
            { key: "disney", label: "✨ Disney" },
            { key: "starbucks", label: "☕ Starbucks" },
          ].map(ex => (
            <button
              key={ex.key}
              onClick={() => loadExample(ex.key)}
              className="px-3.5 py-1.5 border border-border rounded-full bg-card text-xs font-medium text-ink-muted hover:bg-accent-glow hover:border-accent-light hover:text-primary transition-all cursor-pointer"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="bg-card border border-border rounded-lg p-6 shadow-sm mb-5">
        <div className="mb-5">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[13px] font-semibold text-foreground flex items-center gap-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold tracking-[0.04em] bg-accent-glow text-primary">VISION</span>
              Vision Statement
            </span>
            <span className="text-xs text-ink-faint">{wordCount(vision)} words</span>
          </div>
          <textarea
            value={vision}
            onChange={e => { setVision(e.target.value); setResults(null); }}
            placeholder="Paste the vision statement here…"
            className="w-full border-[1.5px] border-border rounded-md px-3.5 py-3 text-sm font-body bg-surface text-foreground focus:outline-none focus:border-primary focus:bg-card transition-colors resize-y min-h-[88px] leading-relaxed placeholder:text-ink-faint"
          />
        </div>
        <div className="mb-5">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[13px] font-semibold text-foreground flex items-center gap-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold tracking-[0.04em] bg-teal-light text-teal-dark">MISSION</span>
              Mission Statement
            </span>
            <span className="text-xs text-ink-faint">{wordCount(mission)} words</span>
          </div>
          <textarea
            value={mission}
            onChange={e => { setMission(e.target.value); setResults(null); }}
            placeholder="Paste the mission statement here…"
            className="w-full border-[1.5px] border-border rounded-md px-3.5 py-3 text-sm font-body bg-surface text-foreground focus:outline-none focus:border-primary focus:bg-card transition-colors resize-y min-h-[88px] leading-relaxed placeholder:text-ink-faint"
          />
        </div>

        <button
          onClick={runAnalysis}
          disabled={!vision.trim() && !mission.trim()}
          className="px-7 py-3 bg-primary text-primary-foreground rounded-md text-sm font-semibold cursor-pointer transition-all hover:bg-primary/90 hover:-translate-y-px hover:shadow-lg disabled:bg-border disabled:text-ink-faint disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none inline-flex items-center gap-2"
        >
          ⚡ Analyze Statement
        </button>

        {analyzing && (
          <div className="flex items-center gap-2.5 mt-5 px-4 py-3 bg-accent-glow rounded-md text-primary text-[13px] font-medium">
            <div className="spinner" />
            Analyzing components…
          </div>
        )}
      </div>

      {/* Results */}
      {results && (
        <div className="animate-fade-up">
          {/* Score Banner */}
          {(() => {
            const colors = getScoreColor(results.totalScore);
            const label = getScoreLabel(results.totalScore);
            return (
              <div className={`flex items-center gap-5 p-6 rounded-lg mb-6 border ${colors.bg} ${colors.border} sm:flex-row flex-col sm:text-left text-center`}>
                <div className={`w-[72px] h-[72px] rounded-full flex flex-col items-center justify-center flex-shrink-0 text-[22px] font-bold leading-none ${colors.circle}`}>
                  {results.totalScore}
                  <small className="text-[10px] font-medium mt-0.5">/100</small>
                </div>
                <div>
                  <h3 className={`text-[17px] font-semibold mb-1 ${colors.text}`}>{label.title}</h3>
                  <p className={`text-[13px] leading-relaxed ${colors.text}`}>{label.desc}</p>
                </div>
              </div>
            );
          })()}

          {/* Vision Progress */}
          <div className="flex justify-between mb-1.5">
            <span className="text-[13px] font-semibold text-foreground">Vision Traits</span>
            <span className="text-[13px] font-semibold text-primary">{results.visionScore}/5</span>
          </div>
          <div className="h-2 bg-surface rounded-full overflow-hidden border border-border mb-5">
            <div className="h-full rounded-full bg-primary transition-all duration-1000" style={{ width: `${(results.visionScore / 5) * 100}%` }} />
          </div>

          {/* Vision Grid */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5 mb-6">
            {results.visionResults.map((r, i) => (
              <div
                key={i}
                className={`rounded-md p-2.5 border transition-transform hover:-translate-y-0.5 animate-fade-up ${
                  r.present ? "border-teal bg-teal-light" : "border-app-red bg-app-red-light"
                }`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    r.present ? "bg-teal text-teal-foreground" : "bg-app-red text-card"
                  }`}>
                    {r.present ? "✓" : "✗"}
                  </div>
                  <span className={`text-xs font-semibold ${r.present ? "text-teal-dark" : "text-app-red-dark"}`}>{r.name}</span>
                </div>
                <p className={`text-[11px] leading-snug ${r.present ? "text-teal-dark" : "text-app-red-dark"}`}>
                  {r.present ? "Detected in statement" : "Not found — consider adding"}
                </p>
              </div>
            ))}
          </div>

          {/* Mission Progress */}
          <div className="flex justify-between mb-1.5">
            <span className="text-[13px] font-semibold text-foreground">Mission Components</span>
            <span className="text-[13px] font-semibold text-teal">{results.missionScore}/9</span>
          </div>
          <div className="h-2 bg-surface rounded-full overflow-hidden border border-border mb-5">
            <div className="h-full rounded-full bg-teal transition-all duration-1000" style={{ width: `${(results.missionScore / 9) * 100}%` }} />
          </div>

          {/* Mission Grid */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5 mb-6">
            {results.missionResults.map((r, i) => (
              <div
                key={i}
                className={`rounded-md p-2.5 border transition-transform hover:-translate-y-0.5 animate-fade-up ${
                  r.present ? "border-teal bg-teal-light" : "border-app-red bg-app-red-light"
                }`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    r.present ? "bg-teal text-teal-foreground" : "bg-app-red text-card"
                  }`}>
                    {r.present ? "✓" : "✗"}
                  </div>
                  <span className={`text-xs font-semibold ${r.present ? "text-teal-dark" : "text-app-red-dark"}`}>{r.name}</span>
                </div>
                <p className={`text-[11px] leading-snug ${r.present ? "text-teal-dark" : "text-app-red-dark"}`}>
                  {r.present ? "Detected in statement" : "Not found — consider adding"}
                </p>
              </div>
            ))}
          </div>

          {/* Insights */}
          <div className="flex items-center gap-3 my-8">
            <div className="flex-1 h-px bg-border" />
            <h3 className="text-[11px] font-semibold text-ink-muted tracking-[0.04em] uppercase whitespace-nowrap">Key Insights</h3>
            <div className="flex-1 h-px bg-border" />
          </div>

          {results.missionResults.filter(r => !r.present).length > 0 && (
            <div className="rounded-md p-4 mb-3 border border-app-red/30 bg-app-red-light animate-fade-up">
              <h4 className="text-[13px] font-semibold text-app-red-dark mb-1">⚠️ Missing Components</h4>
              <p className="text-[13px] leading-relaxed text-app-red-dark">
                The following mission components were not detected: {results.missionResults.filter(r => !r.present).map(r => r.name).join(", ")}. 
                Adding these will strengthen the organizational attractor.
              </p>
            </div>
          )}

          {results.visionResults.filter(r => r.present).length >= 4 && (
            <div className="rounded-md p-4 mb-3 border border-teal bg-teal-light animate-fade-up">
              <h4 className="text-[13px] font-semibold text-teal-dark mb-1">✅ Strong Vision</h4>
              <p className="text-[13px] leading-relaxed text-teal-dark">
                The vision statement exhibits most key traits. This creates a compelling future-state that can serve as a stable attractor for the organization.
              </p>
            </div>
          )}

          {results.totalScore < 45 && (
            <div className="rounded-md p-4 mb-3 border border-border bg-surface animate-fade-up">
              <h4 className="text-[13px] font-semibold text-ink-muted mb-1">🔄 CAS Warning: Unstable Attractor</h4>
              <p className="text-[13px] leading-relaxed text-ink-muted">
                Like W.T. Grant, a weak or absent mission creates an unstable attractor. Without clear purpose, agent behavior becomes unpredictable and the system risks collapse. Consider using the Build tab to draft a comprehensive statement.
              </p>
            </div>
          )}

          <div className="mt-8 rounded-xl border border-primary/25 bg-gradient-to-br from-accent-glow to-card p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4 text-secondary" /> AI critique and rewrite</h3>
                <p className="text-[13px] text-ink-muted">Goes beyond keyword checks: a consultant's verdict plus a stronger vision and mission.</p>
              </div>
              <button onClick={runAI} disabled={aiBusy} className="inline-flex items-center gap-2 rounded-md bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground hover:brightness-110 disabled:opacity-60">
                {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {saved?.ai ? "Regenerate" : "Generate critique"}
              </button>
            </div>
            {saved?.ai && (
              <div className="mt-5 border-t border-border pt-4">
                <Markdown>{saved.ai.text}</Markdown>
                <p className="mt-3 text-[11px] text-ink-faint">Source: {sourceLabel(saved.ai.source)}</p>
              </div>
            )}
            <div className="mt-5 flex justify-end border-t border-border pt-4">
              <SectionPdfButton id="vision-compass" section="diagnose" label="Download diagnosis PDF" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiagnoseTab;
