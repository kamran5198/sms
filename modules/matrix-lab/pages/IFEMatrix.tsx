"use client";

import { useEffect as useEffectSuite } from "react";
import { usePersistentState } from "@/lib/suite/store";
import { reportTool, reportToolAI, n2 } from "@/modules/matrix-lab/suite";
import { Markdown } from "@/components/suite/markdown";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sparkles, Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/suite/ai";
import { exportToPDF } from "@/modules/matrix-lab/utils/pdfExport";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Factor {
  factor: string;
  weight: number;
  rating: number;
  weightedScore: number;
}

const IFEMatrix = () => {
  const [strengths, setStrengths, , seedReady] = usePersistentState<Factor[]>("matrix-lab:IFE:strengths", []);
  const [weaknesses, setWeaknesses] = usePersistentState<Factor[]>("matrix-lab:IFE:weaknesses", []);
  const [recommendation, setRecommendation] = usePersistentState("matrix-lab:IFE:ai", "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!seedReady) return;
    if (strengths.length || weaknesses.length) return;
    const swotData = JSON.parse(localStorage.getItem("swotData") || "{}");
    
    const strengthFactors: Factor[] = (swotData.strengths || [])
      .filter((s: any) => s.text.trim())
      .map((s: any) => ({
        factor: s.text,
        weight: 0.1,
        rating: 3,
        weightedScore: 0.3,
      }));
    
    const weaknessFactors: Factor[] = (swotData.weaknesses || [])
      .filter((w: any) => w.text.trim())
      .map((w: any) => ({
        factor: w.text,
        weight: 0.1,
        rating: 2,
        weightedScore: 0.2,
      }));

    setStrengths(strengthFactors);
    setWeaknesses(weaknessFactors);
  }, [seedReady]);

  const updateFactor = (
    type: "strength" | "weakness",
    index: number,
    field: keyof Factor,
    value: number
  ) => {
    const updateArray = type === "strength" ? [...strengths] : [...weaknesses];
    
    if (field === "weight") {
      updateArray[index].weight = value;
      updateArray[index].weightedScore = value * updateArray[index].rating;
    } else if (field === "rating") {
      updateArray[index].rating = value;
      updateArray[index].weightedScore = updateArray[index].weight * value;
    } else if (field === "weightedScore") {
      updateArray[index].weightedScore = value;
    }
    
    type === "strength" ? setStrengths(updateArray) : setWeaknesses(updateArray);
  };

  const totalWeightedScore = [...strengths, ...weaknesses].reduce(
    (sum, factor) => sum + factor.weightedScore,
    0
  );

  const totalWeight = [...strengths, ...weaknesses].reduce(
    (sum, factor) => sum + factor.weight,
    0
  );

  useEffectSuite(() => {
    const all = [...strengths, ...weaknesses];
    if (!all.length) return;
    const tot = all.reduce((s, f) => s + f.weight * f.rating, 0);
    const top = (arr: Factor[]) => [...arr].sort((x, y) => y.weight * y.rating - x.weight * x.rating)[0];
    reportTool("IFE", {
      metric: `IFE ${n2(tot)}`,
      headline: `Total weighted score ${n2(tot)} vs the 2.50 midpoint: ${tot >= 2.5 ? "internal position above average" : "internal position below average"}.`,
      highlights: [top(strengths) && `Top strength: ${top(strengths).factor}`, top(weaknesses) && `Top weaknesse: ${top(weaknesses).factor}`].filter(Boolean) as string[],
      table: { title: "IFE matrix", columns: ["Type", "Factor", "Weight", "Rating", "Weighted"], rows: [...strengths.map((f) => ["Strength", f.factor, n2(f.weight), f.rating, n2(f.weight * f.rating)]), ...weaknesses.map((f) => ["Weaknesse", f.factor, n2(f.weight), f.rating, n2(f.weight * f.rating)])] },
    });
  }, [strengths, weaknesses]);

  const getAIRecommendation = async () => {
    setLoading(true);
    try {
      const matrixData = {
        strengths,
        weaknesses,
        totalWeightedScore,
        totalWeight,
      };

      const { data, error } = await supabase.functions.invoke("strategic-ai", {
        body: { 
          tool: "IFE",
          data: matrixData
        },
      });

      if (error) throw error;
      
      setRecommendation(data.recommendation);
      reportToolAI("IFE", data.recommendation, (data as any).source);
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
        "ife-matrix-content",
        `IFE-Matrix-${new Date().toISOString().split("T")[0]}.pdf`,
        "Internal Factor Evaluation (IFE) Matrix"
      );
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <div className="space-y-6" id="ife-matrix-content">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Internal Factor Evaluation (IFE) Matrix</h2>
          <p className="text-muted-foreground">
            Evaluate internal strengths and weaknesses with weighted scores
          </p>
        </div>
        <Button onClick={exportResults} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 text-accent">Strengths</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Internal Factor</TableHead>
              <TableHead>Weight</TableHead>
              <TableHead>Rating (1-4)</TableHead>
              <TableHead>Weighted Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {strengths.map((strength, idx) => (
              <TableRow key={idx}>
                <TableCell className="font-medium">{strength.factor}</TableCell>
                <TableCell>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={strength.weight}
                    onChange={(e) =>
                      updateFactor("strength", idx, "weight", parseFloat(e.target.value))
                    }
                    className="w-24"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="1"
                    max="4"
                    value={strength.rating}
                    onChange={(e) =>
                      updateFactor("strength", idx, "rating", parseInt(e.target.value))
                    }
                    className="w-20"
                  />
                </TableCell>
                <TableCell className="font-semibold">
                  {strength.weightedScore.toFixed(3)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 text-destructive">Weaknesses</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Internal Factor</TableHead>
              <TableHead>Weight</TableHead>
              <TableHead>Rating (1-4)</TableHead>
              <TableHead>Weighted Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {weaknesses.map((weakness, idx) => (
              <TableRow key={idx}>
                <TableCell className="font-medium">{weakness.factor}</TableCell>
                <TableCell>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={weakness.weight}
                    onChange={(e) =>
                      updateFactor("weakness", idx, "weight", parseFloat(e.target.value))
                    }
                    className="w-24"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="1"
                    max="4"
                    value={weakness.rating}
                    onChange={(e) =>
                      updateFactor("weakness", idx, "rating", parseInt(e.target.value))
                    }
                    className="w-20"
                  />
                </TableCell>
                <TableCell className="font-semibold">
                  {weakness.weightedScore.toFixed(3)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card className="p-6 bg-gradient-to-br from-card to-muted">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <Label className="text-muted-foreground">Total Weight</Label>
            <p className="text-3xl font-bold mt-1">
              {totalWeight.toFixed(3)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {totalWeight === 1 ? "✓ Weights sum to 1.0" : "⚠ Weights should sum to 1.0"}
            </p>
          </div>
          <div>
            <Label className="text-muted-foreground">Total Weighted Score</Label>
            <p className="text-3xl font-bold mt-1 text-primary">
              {totalWeightedScore.toFixed(3)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {totalWeightedScore >= 2.5 ? "Strong internal position" : "Weak internal position"}
            </p>
          </div>
        </div>
      </Card>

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

export default IFEMatrix;
