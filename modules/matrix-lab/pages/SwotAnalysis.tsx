"use client";

import { useEffect as useEffectSuite } from "react";
import { usePersistentState } from "@/lib/suite/store";
import { reportTool, reportToolAI, n2 } from "@/modules/matrix-lab/suite";
import { Markdown } from "@/components/suite/markdown";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Save, Plus, X, Download } from "lucide-react";
import { toast } from "sonner";
import { exportToPDF } from "@/modules/matrix-lab/utils/pdfExport";

interface SwotItem {
  id: string;
  text: string;
}

interface SwotData {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

const SwotAnalysis = () => {
  const [swotData, setSwotData] = usePersistentState<SwotData>("matrix-lab:swot", {
    strengths: [{ id: "1", text: "" }],
    weaknesses: [{ id: "1", text: "" }],
    opportunities: [{ id: "1", text: "" }],
    threats: [{ id: "1", text: "" }],
  });

  const addItem = (category: keyof SwotData) => {
    setSwotData((prev) => ({
      ...prev,
      [category]: [
        ...prev[category],
        { id: Date.now().toString(), text: "" },
      ],
    }));
  };

  const removeItem = (category: keyof SwotData, id: string) => {
    setSwotData((prev) => ({
      ...prev,
      [category]: prev[category].filter((item) => item.id !== id),
    }));
  };

  const updateItem = (category: keyof SwotData, id: string, text: string) => {
    setSwotData((prev) => ({
      ...prev,
      [category]: prev[category].map((item) =>
        item.id === id ? { ...item, text } : item
      ),
    }));
  };

  const saveSwotData = () => {
    localStorage.setItem("swotData", JSON.stringify(swotData));
    const c = (k: keyof SwotData) => swotData[k].filter((i) => i.text.trim());
    reportTool("SWOT", {
      metric: `${c("strengths").length}S / ${c("weaknesses").length}W / ${c("opportunities").length}O / ${c("threats").length}T`,
      headline: `${c("strengths").length} strengths, ${c("weaknesses").length} weaknesses, ${c("opportunities").length} opportunities and ${c("threats").length} threats identified.`,
      table: { title: "SWOT analysis", columns: ["Quadrant", "Item"], rows: (["strengths", "weaknesses", "opportunities", "threats"] as (keyof SwotData)[]).flatMap((k) => c(k).map((i) => [k[0].toUpperCase() + k.slice(1, -1), i.text])) },
    });
    toast.success("SWOT saved. IFE, EFE and QSPM will use it.");
  };

  const exportResults = async () => {
    try {
      await exportToPDF(
        "swot-analysis-content",
        `SWOT-Analysis-${new Date().toISOString().split("T")[0]}.pdf`,
        "SWOT Analysis"
      );
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export PDF");
    }
  };

  const SwotSection = ({
    title,
    category,
    items,
    gradient,
  }: {
    title: string;
    category: keyof SwotData;
    items: SwotItem[];
    gradient: string;
  }) => (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className={`rounded-lg px-4 py-2 ${gradient}`}>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => addItem(category)}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add
        </Button>
      </div>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={item.id} className="flex gap-2">
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground mb-1 block">
                Item {index + 1}
              </Label>
              <Textarea
                value={item.text}
                onChange={(e) => updateItem(category, item.id, e.target.value)}
                placeholder={`Enter ${title.toLowerCase()} item...`}
                className="min-h-[120px] resize-y"
              />
            </div>
            {items.length > 1 && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => removeItem(category, item.id)}
                className="mt-6"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </Card>
  );

  return (
    <div className="space-y-6" id="swot-analysis-content">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">SWOT Analysis</h2>
          <p className="text-muted-foreground">
            Enter your company's internal and external factors. This data will be used across all strategic tools.
          </p>
        </div>
        <Button onClick={exportResults} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SwotSection
          title="Strengths"
          category="strengths"
          items={swotData.strengths}
          gradient="bg-gradient-to-r from-accent to-accent/80"
        />
        <SwotSection
          title="Weaknesses"
          category="weaknesses"
          items={swotData.weaknesses}
          gradient="bg-gradient-to-r from-destructive to-destructive/80"
        />
        <SwotSection
          title="Opportunities"
          category="opportunities"
          items={swotData.opportunities}
          gradient="bg-gradient-to-r from-primary to-primary-glow"
        />
        <SwotSection
          title="Threats"
          category="threats"
          items={swotData.threats}
          gradient="bg-gradient-to-r from-warning to-warning/80"
        />
      </div>

      <div className="flex justify-end">
        <Button onClick={saveSwotData} size="lg" className="gap-2">
          <Save className="w-5 h-5" />
          Save SWOT Analysis
        </Button>
      </div>
    </div>
  );
};

export default SwotAnalysis;
