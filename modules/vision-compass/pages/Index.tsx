"use client";

import { usePersistentState } from "@/lib/suite/store";
import AppHeader from "@/modules/vision-compass/components/diagnostic/AppHeader";
import TabBar from "@/modules/vision-compass/components/diagnostic/TabBar";
import DiagnoseTab from "@/modules/vision-compass/components/diagnostic/DiagnoseTab";
import LearnTab from "@/modules/vision-compass/components/diagnostic/LearnTab";
import BuildTab from "@/modules/vision-compass/components/diagnostic/BuildTab";

const Index = () => {
  const [activeTab, setActiveTab] = usePersistentState("vision-compass:tab", 1);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-[960px] w-full mx-auto px-8 py-10 flex-1">
        {activeTab === 1 && <DiagnoseTab />}
        {activeTab === 2 && <LearnTab />}
        {activeTab === 3 && <BuildTab />}
      </main>
    </div>
  );
};

export default Index;
