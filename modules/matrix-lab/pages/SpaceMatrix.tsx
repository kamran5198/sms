"use client";

import { useEffect as useEffectSuite } from "react";
import { usePersistentState } from "@/lib/suite/store";
import { reportTool, reportToolAI, n2 } from "@/modules/matrix-lab/suite";
import { Markdown } from "@/components/suite/markdown";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/suite/ai";
import { exportToPDF } from "@/modules/matrix-lab/utils/pdfExport";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from "recharts";

const SpaceMatrix = () => {
  const [fs, setFs] = usePersistentState("matrix-lab:SPACE:fs", 4);
  const [ca, setCa] = usePersistentState("matrix-lab:SPACE:ca", -2);
  const [is, setIs] = usePersistentState("matrix-lab:SPACE:is", 3);
  const [es, setEs] = usePersistentState("matrix-lab:SPACE:es", -3);
  const [recommendation, setRecommendation] = usePersistentState("matrix-lab:SPACE:ai", "");
  const [loading, setLoading] = useState(false);

  const xAxis = fs + ca;
  const yAxis = is + es;

  const getStrategy = () => {
    if (xAxis > 0 && yAxis > 0) return "Aggressive";
    if (xAxis < 0 && yAxis > 0) return "Conservative";
    if (xAxis < 0 && yAxis < 0) return "Defensive";
    return "Competitive";
  };

  useEffectSuite(() => {
    reportTool("SPACE", {
      metric: `SPACE ${getStrategy()} (${xAxis}, ${yAxis})`,
      headline: `Directional vector (${xAxis}, ${yAxis}) points to a ${getStrategy()} posture.`,
      table: { title: "SPACE matrix", columns: ["Dimension", "Score"], rows: [["Financial Strength (FS)", fs], ["Competitive Advantage (CA)", ca], ["Industry Strength (IS)", is], ["Environmental Stability (ES)", es], ["X axis (CA + IS)", xAxis], ["Y axis (FS + ES)", yAxis], ["Strategic posture", getStrategy()]] },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fs, ca, is, es]);

  const getAIRecommendation = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("strategic-ai", {
        body: { tool: "SPACE", data: { fs, ca, is, es, xAxis, yAxis, strategy: getStrategy() } },
      });
      if (error) throw error;
      setRecommendation(data.recommendation);
      reportToolAI("SPACE", data.recommendation, (data as any).source);
      toast.success("AI recommendation generated!");
    } catch (error: any) {
      toast.error("Failed to get AI recommendation");
    } finally {
      setLoading(false);
    }
  };

  const exportResults = async () => {
    try {
      await exportToPDF(
        "space-matrix-content",
        `SPACE-Matrix-${new Date().toISOString().split("T")[0]}.pdf`,
        "SPACE Matrix"
      );
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <div className="space-y-6" id="space-matrix-content">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">SPACE Matrix</h2>
          <p className="text-muted-foreground">Strategic Position and Action Evaluation</p>
        </div>
        <Button onClick={exportResults} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Financial Strength (FS): 1-6</label>
            <Input type="number" min="1" max="6" value={fs} onChange={(e) => setFs(Number(e.target.value))} />
          </div>
          <div>
            <label className="text-sm font-medium">Competitive Advantage (CA): -1 to -6</label>
            <Input type="number" min="-6" max="-1" value={ca} onChange={(e) => setCa(Number(e.target.value))} />
          </div>
          <div>
            <label className="text-sm font-medium">Industry Strength (IS): 1-6</label>
            <Input type="number" min="1" max="6" value={is} onChange={(e) => setIs(Number(e.target.value))} />
          </div>
          <div>
            <label className="text-sm font-medium">Environmental Stability (ES): -1 to -6</label>
            <Input type="number" min="-6" max="-1" value={es} onChange={(e) => setEs(Number(e.target.value))} />
          </div>
          <Card className="p-4 bg-primary/5">
            <p className="font-semibold text-lg">Strategic Position: {getStrategy()}</p>
            <p className="text-sm text-muted-foreground">X-Axis: {xAxis.toFixed(1)} | Y-Axis: {yAxis.toFixed(1)}</p>
          </Card>
        </Card>

        <Card className="p-6">
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid />
              <XAxis type="number" dataKey="x" domain={[-6, 6]} />
              <YAxis type="number" dataKey="y" domain={[-6, 6]} />
              <ReferenceLine x={0} stroke="#666" />
              <ReferenceLine y={0} stroke="#666" />
              <Scatter data={[{ x: xAxis, y: yAxis }]} fill="#3b82f6" />
            </ScatterChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="flex justify-center">
        <Button onClick={getAIRecommendation} disabled={loading} size="lg" className="gap-2">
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

export default SpaceMatrix;
