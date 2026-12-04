"use client";

import { useEffect as useEffectSuite } from "react";
import { usePersistentState } from "@/lib/suite/store";
import { reportTool, reportToolAI, n2 } from "@/modules/matrix-lab/suite";
import { Markdown } from "@/components/suite/markdown";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sparkles, Download, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/suite/ai";
import { exportToPDF } from "@/modules/matrix-lab/utils/pdfExport";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

interface BusinessUnit {
  name: string;
  marketShare: number;
  marketGrowth: number;
  revenue: number;
}

const BCGMatrix = () => {
  const [businessUnits, setBusinessUnits] = usePersistentState<BusinessUnit[]>("matrix-lab:BCG:units", [
    { name: "Product A", marketShare: 25, marketGrowth: 15, revenue: 5000000 },
    { name: "Product B", marketShare: 10, marketGrowth: 25, revenue: 2000000 },
    { name: "Product C", marketShare: 30, marketGrowth: 5, revenue: 8000000 },
    { name: "Product D", marketShare: 5, marketGrowth: 8, revenue: 1000000 },
  ]);
  const [recommendation, setRecommendation] = usePersistentState("matrix-lab:BCG:ai", "");
  const [loading, setLoading] = useState(false);

  const addBusinessUnit = () => {
    setBusinessUnits([
      ...businessUnits,
      {
        name: `Product ${String.fromCharCode(65 + businessUnits.length)}`,
        marketShare: 10,
        marketGrowth: 10,
        revenue: 1000000,
      },
    ]);
  };

  const removeBusinessUnit = (index: number) => {
    setBusinessUnits(businessUnits.filter((_, i) => i !== index));
  };

  const updateBusinessUnit = (
    index: number,
    field: keyof BusinessUnit,
    value: string | number
  ) => {
    const updated = [...businessUnits];
    if (field === "name") {
      updated[index][field] = value as string;
    } else {
      updated[index][field] = parseFloat(value as string);
    }
    setBusinessUnits(updated);
  };

  const getQuadrant = (unit: BusinessUnit) => {
    const avgGrowth = 10;
    const avgShare = 15;

    if (unit.marketGrowth >= avgGrowth && unit.marketShare >= avgShare) {
      return { name: "Star", color: "#3b82f6" };
    } else if (unit.marketGrowth >= avgGrowth && unit.marketShare < avgShare) {
      return { name: "Question Mark", color: "#eab308" };
    } else if (unit.marketGrowth < avgGrowth && unit.marketShare >= avgShare) {
      return { name: "Cash Cow", color: "#22c55e" };
    } else {
      return { name: "Dog", color: "#ef4444" };
    }
  };

  const chartData = businessUnits.map((unit) => ({
    x: unit.marketShare,
    y: unit.marketGrowth,
    z: unit.revenue / 1000000,
    name: unit.name,
    ...getQuadrant(unit),
  }));

  useEffectSuite(() => {
    if (!businessUnits.length) return;
    const q = businessUnits.map((u) => ({ u, q: getQuadrant(u).name }));
    const count = (n: string) => q.filter((x) => x.q === n).length;
    reportTool("BCG", {
      metric: `BCG ${count("Star")} stars, ${count("Cash Cow")} cash cows`,
      headline: `Portfolio of ${businessUnits.length} units: ${count("Star")} stars, ${count("Cash Cow")} cash cows, ${count("Question Mark")} question marks, ${count("Dog")} dogs.`,
      table: { title: "BCG portfolio", columns: ["Unit", "Market share %", "Market growth %", "Revenue", "Quadrant"], rows: q.map(({ u, q }) => [u.name, u.marketShare, u.marketGrowth, u.revenue.toLocaleString(), q]) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessUnits]);

  const getAIRecommendation = async () => {
    setLoading(true);
    try {
      const matrixData = {
        businessUnits: businessUnits.map((unit) => ({
          ...unit,
          quadrant: getQuadrant(unit).name,
        })),
      };

      const { data, error } = await supabase.functions.invoke("strategic-ai", {
        body: {
          tool: "BCG",
          data: matrixData,
        },
      });

      if (error) throw error;

      setRecommendation(data.recommendation);
      reportToolAI("BCG", data.recommendation, (data as any).source);
      toast.success("AI recommendation generated!");
    } catch (error: any) {
      console.error("Error getting AI recommendation:", error);
      toast.error("Failed to get AI recommendation");
    } finally {
      setLoading(false);
    }
  };

  const exportResults = async () => {
    try {
      await exportToPDF(
        "bcg-matrix-content",
        `BCG-Matrix-${new Date().toISOString().split("T")[0]}.pdf`,
        "BCG Matrix"
      );
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <div className="space-y-6" id="bcg-matrix-content">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">BCG Matrix</h2>
          <p className="text-muted-foreground">
            Analyze your business portfolio based on market growth and market share
          </p>
        </div>
        <Button onClick={exportResults} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">Business Units</h3>
            <Button onClick={addBusinessUnit} size="sm" variant="outline" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Unit
            </Button>
          </div>
          <div className="space-y-4">
            {businessUnits.map((unit, idx) => (
              <Card key={idx} className="p-4 bg-muted/30">
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-3">
                    <div>
                      <Label className="text-xs">Product/Unit Name</Label>
                      <Input
                        value={unit.name}
                        onChange={(e) => updateBusinessUnit(idx, "name", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-xs">Market Share (%)</Label>
                        <Input
                          type="number"
                          value={unit.marketShare}
                          onChange={(e) =>
                            updateBusinessUnit(idx, "marketShare", e.target.value)
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Market Growth (%)</Label>
                        <Input
                          type="number"
                          value={unit.marketGrowth}
                          onChange={(e) =>
                            updateBusinessUnit(idx, "marketGrowth", e.target.value)
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Revenue ($M)</Label>
                        <Input
                          type="number"
                          value={unit.revenue / 1000000}
                          onChange={(e) =>
                            updateBusinessUnit(
                              idx,
                              "revenue",
                              parseFloat(e.target.value) * 1000000
                            )
                          }
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getQuadrant(unit).color }}
                      />
                      <span className="font-medium">{getQuadrant(unit).name}</span>
                    </div>
                  </div>
                  {businessUnits.length > 1 && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeBusinessUnit(idx)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-semibold mb-4">BCG Matrix Visualization</h3>
          <div className="h-[500px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Market Share"
                  unit="%"
                  domain={[0, 40]}
                  label={{ value: "Market Share (%)", position: "bottom" }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Market Growth"
                  unit="%"
                  domain={[0, 30]}
                  label={{ value: "Market Growth (%)", angle: -90, position: "left" }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-card p-3 border rounded-lg shadow-lg">
                          <p className="font-semibold">{data.name}</p>
                          <p className="text-sm">Market Share: {data.x}%</p>
                          <p className="text-sm">Market Growth: {data.y}%</p>
                          <p className="text-sm">Revenue: ${data.z}M</p>
                          <p className="text-sm font-medium mt-1">{data.name}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine x={15} stroke="#666" strokeDasharray="5 5" />
                <ReferenceLine y={10} stroke="#666" strokeDasharray="5 5" />
                <Scatter name="Business Units" data={chartData}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-[#3b82f6]" />
              <span>Stars (High Growth, High Share)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-[#eab308]" />
              <span>Question Marks (High Growth, Low Share)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
              <span>Cash Cows (Low Growth, High Share)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
              <span>Dogs (Low Growth, Low Share)</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-center">
        <Button
          onClick={getAIRecommendation}
          disabled={loading}
          size="lg"
          className="gap-2"
        >
          <Sparkles className="w-5 h-5" />
          {loading ? "Generating..." : "Get AI Recommendation"}
        </Button>
      </div>

      {recommendation && (
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Strategic Recommendation
          </h3>
          <Markdown>{recommendation}</Markdown>
        </Card>
      )}
    </div>
  );
};

export default BCGMatrix;
