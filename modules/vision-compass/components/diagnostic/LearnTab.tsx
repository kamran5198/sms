"use client";

const LEARN_CARDS = [
  { tag: "Vision", tagClass: "bg-accent-glow text-primary", title: "Vision answers: \"What to become?\"", desc: "Vision is the projection of an entrepreneur's deep unconscious curiosity — beliefs and fantasies about creating meaningful impact. It starts vague and becomes concrete through passion and iterative learning. Frederick Smith envisioned overnight delivery; Jeff Weiner saw economic opportunity for every professional on earth." },
  { tag: "Mission", tagClass: "bg-teal-light text-teal-dark", title: "Mission answers: \"What is our business?\"", desc: "The mission must be broad enough to reconcile divergent stakeholder views, yet specific enough to guide daily decisions. J&J treats their Credo as a living document — reviewed regularly with employees to keep it actionable and relevant, not a wall poster." },
  { tag: "CAS · Vision", tagClass: "bg-accent-glow text-primary", title: "Vision as a stable attractor", desc: "In a Complex Adaptive System, a compelling vision creates a stable attractor — a gravitational pull that returns the organization to integrity after disruption. When employees co-create the vision, it lifts daily work into a sense of shared purpose, reducing entropy and aligning agent behavior." },
  { tag: "CAS · Mission", tagClass: "bg-teal-light text-teal-dark", title: "Mission failure & unstable attractors", desc: "W.T. Grant collapsed when top executives could not agree on a mission — caught between being Kmart or J.C. Penney. The resulting compromise created an unstable attractor. Agent behavior became unpredictable and the system collapsed. Divergent views on mission can be existential." },
  { tag: "Vision", tagClass: "bg-accent-glow text-primary", title: "The unconscious → conscious arc", desc: "Passion sparks curiosity → curiosity drives learning → learning shapes vague ideas into concrete products. Jobs, Zuckerberg, and Smith all started with an emotional pull toward possibility. The intellectual mind then builds the scaffolding — knowledge, skills, systems — to make it real." },
  { tag: "Mission", tagClass: "bg-teal-light text-teal-dark", title: "Edge of chaos: mission must evolve", desc: "Facebook rewrote its mission in 2018 to address ethical problems. Ford is revisiting its mission for the EV era. A mission frozen in time becomes a cage, not a compass. Organizations must keep their dominant schema flexible enough to adapt at the edge of chaos where creativity thrives." },
];

const NINE_COMPONENTS = [
  { num: 1, title: "Customers", desc: "Who are the firm's customers?" },
  { num: 2, title: "Products or Services", desc: "What are the firm's major products or services?" },
  { num: 3, title: "Markets", desc: "Geographically, where does the firm compete?" },
  { num: 4, title: "Technology", desc: "Is the firm technologically current?" },
  { num: 5, title: "Survival, Growth, Profitability", desc: "Is the firm committed to growth and financial soundness?" },
  { num: 6, title: "Philosophy", desc: "What are the basic beliefs, values, and ethical priorities?" },
  { num: 7, title: "Self-Concept", desc: "What is the firm's distinctive competence or competitive advantage?" },
  { num: 8, title: "Public Image", desc: "Is the firm responsive to social, community, and environmental concerns?" },
  { num: 9, title: "Employees", desc: "Are employees a valuable asset of the firm?" },
];

const LearnTab = () => (
  <div>
    {/* Hero */}
    <div className="bg-foreground rounded-lg p-8 mb-7 relative overflow-hidden">
      <div className="absolute -right-5 -top-5 w-40 h-40 rounded-full border-[30px] border-accent-light/15" />
      <h2 className="font-display text-2xl text-primary-foreground mb-2 relative z-10">The Psychology of Vision</h2>
      <p className="text-sm text-primary-foreground/65 max-w-[560px] leading-relaxed relative z-10">
        Great visions don't come from spreadsheets — they emerge from the entrepreneur's unconscious mind. Curiosity, belief, fantasy, and passion combine to form an idea that drives relentless learning until the vague becomes concrete. Steve Jobs didn't forecast a computer market; he felt a compulsion to put a computer in every home.
      </p>
    </div>

    {/* Cards Grid */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-7">
      {LEARN_CARDS.map((card, i) => (
        <div key={i} className="bg-card border border-border rounded-lg p-5 hover:shadow-md transition-shadow">
          <span className={`inline-block text-[10px] font-bold tracking-[0.08em] uppercase px-2.5 py-0.5 rounded-full mb-2.5 ${card.tagClass}`}>
            {card.tag}
          </span>
          <h4 className="text-sm font-semibold mb-1.5 text-foreground">{card.title}</h4>
          <p className="text-[13px] text-ink-muted leading-relaxed">{card.desc}</p>
        </div>
      ))}
    </div>

    {/* 9 Components */}
    <div className="flex items-center gap-3 my-8">
      <div className="flex-1 h-px bg-border" />
      <h3 className="text-[11px] font-semibold text-ink-muted tracking-[0.04em] uppercase whitespace-nowrap">The 9 components of a quality mission statement</h3>
      <div className="flex-1 h-px bg-border" />
    </div>

    <div className="bg-card border border-border rounded-lg p-5">
      {NINE_COMPONENTS.map((item) => (
        <div key={item.num} className={`flex gap-3 items-start py-2.5 ${item.num < 9 ? "border-b border-border" : ""}`}>
          <div className="w-[26px] h-[26px] rounded-full bg-accent-glow text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
            {item.num}
          </div>
          <div>
            <strong className="text-[13px] font-semibold text-foreground block mb-0.5">{item.title}</strong>
            <span className="text-xs text-ink-muted leading-snug">{item.desc}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default LearnTab;
