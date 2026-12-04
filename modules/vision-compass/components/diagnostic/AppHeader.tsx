"use client";

const AppHeader = () => (
  <header className="bg-foreground relative overflow-hidden">
    <div className="max-w-[960px] mx-auto px-8 pt-12 pb-10 relative z-10">
      <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-accent-light mb-3">
        <span className="inline-block w-6 h-[1.5px] bg-accent-light" />
        Complex Adaptive System Framework
      </div>
      <h1 className="font-display text-primary-foreground text-[clamp(2rem,5vw,3rem)] font-bold leading-[1.15] mb-3 tracking-tight">
        Vision & Mission<br />
        <em className="italic text-accent-light">Diagnostic Simulator</em>
      </h1>
      <p className="text-[15px] text-primary-foreground/60 max-w-[540px] font-light">
        Diagnose the components of any company's vision and mission statement, identify gaps, and learn to build a dominant schema that creates stable organizational attractors.
      </p>
    </div>
    <div className="absolute -right-[60px] -top-10 w-80 h-80 rounded-full border-[60px] border-accent-light/10 z-0" />
    <div className="absolute right-20 -bottom-20 w-[180px] h-[180px] rounded-full border-[30px] border-accent-light/[0.06] z-0" />
  </header>
);

export default AppHeader;
