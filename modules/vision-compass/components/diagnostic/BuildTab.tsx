"use client";

import { useState } from "react";
import { reportSection, usePersistentState } from "@/lib/suite/store";
import { SectionPdfButton } from "@/components/suite/report-menu";

const STEPS = [
  { label: "Company / Organization Name", type: "input" as const, placeholder: "e.g., Acme Corp" },
  { label: "Industry / Sector", type: "input" as const, placeholder: "e.g., Healthcare, Technology, Education" },
  { label: "Who are your primary customers?", type: "input" as const, placeholder: "e.g., Small business owners, students, patients" },
  { label: "What products or services do you offer?", type: "input" as const, placeholder: "e.g., SaaS platform, consulting, medical devices" },
  { label: "What geographic markets do you serve?", type: "input" as const, placeholder: "e.g., North America, Global, Local community" },
  { label: "What core values or philosophy guide you?", type: "textarea" as const, placeholder: "e.g., Innovation, integrity, customer-first" },
  { label: "What makes you unique (self-concept)?", type: "textarea" as const, placeholder: "e.g., Only company with AI-powered diagnostics" },
  { label: "What aspirational future do you envision?", type: "textarea" as const, placeholder: "e.g., A world where every student has access to personalized learning" },
];

const BuildTab = () => {
  const [answers, setAnswers] = usePersistentState<string[]>("vision-compass:build-answers", Array(STEPS.length).fill(""));
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = usePersistentState<{ vision: string; mission: string; analysis: string } | null>("vision-compass:build-draft", null);

  const updateAnswer = (i: number, val: string) => {
    const next = [...answers];
    next[i] = val;
    setAnswers(next);
    setDraft(null);
  };

  const canGenerate = answers[0].trim() && answers[2].trim() && answers[3].trim();

  const generate = () => {
    setGenerating(true);
    setDraft(null);
    setTimeout(() => {
      const [name, industry, customers, products, markets, values, unique, aspiration] = answers;
      
      const vision = aspiration.trim()
        ? `To ${aspiration.trim().replace(/^to\s+/i, "")}${aspiration.trim().endsWith(".") ? "" : "."}`
        : `To be the world's most ${unique.trim() ? unique.trim().split(",")[0].trim().toLowerCase() : "innovative"} ${industry.trim() || "organization"}, creating lasting impact for ${customers.trim() || "the people we serve"}.`;

      const mission = `${name.trim() || "Our organization"} is committed to providing ${products.trim() || "exceptional solutions"} to ${customers.trim() || "our customers"}${markets.trim() ? ` across ${markets.trim()}` : ""}. ${values.trim() ? `Guided by ${values.trim().toLowerCase()}, we` : "We"} strive to deliver superior value through ${unique.trim() ? unique.trim().toLowerCase() : "continuous innovation"}, ensuring sustainable growth while making a positive impact on our employees, communities, and stakeholders.`;

      const analysis = `This draft addresses key mission components: Customers (${customers.trim() || "defined broadly"}), Products/Services (${products.trim() || "general"}), ${markets.trim() ? `Markets (${markets.trim()}), ` : ""}${values.trim() ? "Philosophy, " : ""}Self-Concept, Public Image, and Employees. The vision establishes a future-oriented aspirational statement that can serve as a stable attractor for organizational behavior.`;

      setDraft({ vision, mission, analysis });
      reportSection("vision-compass", {
        id: "build",
        title: "Statement builder: new vision and mission",
        headline: `Draft statements built for ${answers[0] || "the organisation"}.`,
        metrics: [{ label: "Draft vision", value: vision }, { label: "Draft mission", value: mission }],
        highlights: [analysis],
        tables: [{ title: "Builder inputs", columns: ["Question", "Answer"], rows: STEPS.map((st, i) => [st.label, answers[i] || "-"]) }],
      }, ["diagnose", "build"]);
      setGenerating(false);
    }, 1500);
  };

  const clear = () => {
    setAnswers(Array(STEPS.length).fill(""));
    setDraft(null);
  };

  return (
    <div>
      {/* Intro */}
      <div className="bg-gradient-to-br from-primary to-[#2e2560] rounded-lg p-6 flex gap-5 items-start mb-7 text-primary-foreground">
        <div className="w-11 h-11 rounded-[10px] bg-primary-foreground/10 flex items-center justify-center flex-shrink-0 text-[22px]">
          🏗️
        </div>
        <div>
          <h2 className="text-base font-semibold mb-1">Build Your Statement</h2>
          <p className="text-[13px] text-primary-foreground/70 leading-relaxed">
            Answer the guided questions below. The engine will draft a vision and mission statement for your company — covering all 9 mission components and the key vision traits — which you can then diagnose.
          </p>
        </div>
      </div>

      {/* Steps */}
      <div className="bg-card border border-border rounded-lg p-6 shadow-sm mb-5">
        {STEPS.map((step, i) => (
          <div key={i} className="mb-5 last:mb-0">
            <div className="text-[13px] font-semibold text-foreground mb-1.5 flex items-center gap-2">
              <span className="w-[22px] h-[22px] rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                {i + 1}
              </span>
              {step.label}
            </div>
            {step.type === "input" ? (
              <input
                value={answers[i]}
                onChange={e => updateAnswer(i, e.target.value)}
                placeholder={step.placeholder}
                className="w-full border-[1.5px] border-border rounded-md px-3.5 py-2.5 text-sm font-body bg-surface text-foreground focus:outline-none focus:border-primary focus:bg-card transition-colors placeholder:text-ink-faint"
              />
            ) : (
              <textarea
                value={answers[i]}
                onChange={e => updateAnswer(i, e.target.value)}
                placeholder={step.placeholder}
                rows={2}
                className="w-full border-[1.5px] border-border rounded-md px-3.5 py-2.5 text-sm font-body bg-surface text-foreground focus:outline-none focus:border-primary focus:bg-card transition-colors resize-y placeholder:text-ink-faint"
              />
            )}
          </div>
        ))}

        <div className="flex gap-3 mt-6">
          <button
            onClick={generate}
            disabled={!canGenerate}
            className="px-7 py-3 bg-primary text-primary-foreground rounded-md text-sm font-semibold cursor-pointer transition-all hover:bg-primary/90 hover:-translate-y-px hover:shadow-lg disabled:bg-border disabled:text-ink-faint disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none inline-flex items-center gap-2"
          >
            ✨ Generate Draft
          </button>
          <button
            onClick={clear}
            className="px-5 py-2.5 bg-transparent text-primary border-[1.5px] border-accent-light rounded-md text-[13px] font-semibold cursor-pointer transition-all hover:bg-accent-glow"
          >
            Clear
          </button>
        </div>

        {generating && (
          <div className="flex items-center gap-2.5 mt-5 px-4 py-3 bg-accent-glow rounded-md text-primary text-[13px] font-medium">
            <div className="spinner" />
            Drafting your statement…
          </div>
        )}
      </div>

      {/* Draft Result */}
      {draft && (
        <div className="animate-fade-up space-y-4">
          <div className="rounded-lg p-6 border border-accent-light/40 bg-accent-glow/50">
            <h4 className="text-[11px] font-bold tracking-[0.1em] uppercase text-primary mb-2.5">Draft Vision</h4>
            <p className="text-[15px] leading-relaxed font-display italic text-primary">{draft.vision}</p>
          </div>
          <div className="rounded-lg p-6 border border-teal bg-teal-light">
            <h4 className="text-[11px] font-bold tracking-[0.1em] uppercase text-teal-dark mb-2.5">Draft Mission</h4>
            <p className="text-[15px] leading-relaxed text-teal-dark">{draft.mission}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-5">
            <h4 className="text-[11px] font-semibold text-ink-muted tracking-[0.06em] uppercase mb-2">Component Analysis</h4>
            <p className="text-[13px] text-ink-muted leading-relaxed">{draft.analysis}</p>
          </div>
          <div className="flex justify-end">
            <SectionPdfButton id="vision-compass" section="build" label="Download builder PDF" />
          </div>
        </div>
      )}
    </div>
  );
};

export default BuildTab;
