"use client";

interface TabBarProps {
  activeTab: number;
  onTabChange: (tab: number) => void;
}

const tabs = [
  { num: 1, label: "Diagnose" },
  { num: 2, label: "Learn" },
  { num: 3, label: "Build" },
];

const TabBar = ({ activeTab, onTabChange }: TabBarProps) => (
  <div className="bg-card border-b border-border sticky top-[57px] z-30 shadow-[0_1px_0_var(--border)]">
    <div className="max-w-[960px] mx-auto px-8 flex">
      {tabs.map((t) => (
        <button
          key={t.num}
          onClick={() => onTabChange(t.num)}
          className={`px-6 py-4 border-b-[2.5px] text-sm font-medium transition-all cursor-pointer ${
            activeTab === t.num
              ? "text-primary border-primary"
              : "text-ink-faint border-transparent hover:text-ink-muted"
          }`}
        >
          <span className={`inline-flex items-center justify-center w-[18px] h-[18px] rounded-full text-[10px] font-semibold mr-1.5 ${
            activeTab === t.num ? "bg-accent-glow text-primary" : "bg-muted text-ink-faint"
          }`}>
            {t.num}
          </span>
          {t.label}
        </button>
      ))}
    </div>
  </div>
);

export default TabBar;
