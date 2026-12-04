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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface CompetitorScore {
  rating: number;
  weightedScore: number;
}

interface Factor {
  factor: string;
  weight: number;
  company: CompetitorScore;
  competitor1: CompetitorScore;
  competitor2: CompetitorScore;
}

const CPMMatrix = () => {
  const [companyName, setCompanyName] = usePersistentState("matrix-lab:CPM:companyName", "Our Company");
  const [competitor1Name, setCompetitor1Name] = usePersistentState("matrix-lab:CPM:competitor1Name", "Competitor 1");
  const [competitor2Name, setCompetitor2Name] = usePersistentState("matrix-lab:CPM:competitor2Name", "Competitor 2");
  const [factors, setFactors] = usePersistentState<Factor[]>("matrix-lab:CPM:factors", [
    {
      factor: "Market Share",
      weight: 0.15,
      company: { rating: 3, weightedScore: 0.45 },
      competitor1: { rating: 4, weightedScore: 0.6 },
      competitor2: { rating: 2, weightedScore: 0.3 },
    },
    {
      factor: "Product Quality",
      weight: 0.2,
      company: { rating: 4, weightedScore: 0.8 },
      competitor1: { rating: 3, weightedScore: 0.6 },
      competitor2: { rating: 3, weightedScore: 0.6 },
    },
  ]);
  const [recommendation, setRecommendation] = usePersistentState("matrix-lab:CPM:ai", "");
  const [loading, setLoading] = useState(false);

  const addFactor = () => {
    setFactors([
      ...factors,
      {
        factor: "New Factor",
        weight: 0.1,
        company: { rating: 3, weightedScore: 0.3 },
        competitor1: { rating: 3, weightedScore: 0.3 },
        competitor2: { rating: 3, weightedScore: 0.3 },
      },
    ]);
  };

  const removeFactor = (index: number) => {
    setFactors(factors.filter((_, i) => i !== index));
  };

  const updateFactor = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const updatedFactors = [...factors];
    if (field === "factor") {
      updatedFactors[index].factor = value as string;
    } else if (field === "weight") {
      updatedFactors[index].weight = parseFloat(value as string);
      updatedFactors[index].company.weightedScore =
        updatedFactors[index].weight * updatedFactors[index].company.rating;
      updatedFactors[index].competitor1.weightedScore =
        updatedFactors[index].weight * updatedFactors[index].competitor1.rating;
      updatedFactors[index].competitor2.weightedScore =
        updatedFactors[index].weight * updatedFactors[index].competitor2.rating;
    } else if (field.includes("rating")) {
      const competitor = field.split("-")[1] as
        | "company"
        | "competitor1"
        | "competitor2";
      updatedFactors[index][competitor].rating = parseInt(value as string);
      updatedFactors[index][competitor].weightedScore =
        updatedFactors[index].weight *
        updatedFactors[index][competitor].rating;
    }
    setFactors(updatedFactors);
  };

  const getTotalScore = (competitor: "company" | "competitor1" | "competitor2") => {
    return factors.reduce((sum, factor) => sum + factor[competitor].weightedScore, 0);
  };

  const totalWeight = factors.reduce((sum, factor) => sum + factor.weight, 0);

  useEffectSuite(() => {
    if (!factors.length) return;
    const t = (k: "company" | "competitor1" | "competitor2") => factors.reduce((s, f) => s + f.weight * f[k].rating, 0);
    const rows = [[companyName, t("company")], [competitor1Name, t("competitor1")], [competitor2Name, t("competitor2")]] as [string, number][];
    const ranked = [...rows].sort((a, b) => b[1] - a[1]);
    const gap = [...factors].sort((a, b) => (Math.max(b.competitor1.rating, b.competitor2.rating) - b.company.rating) - (Math.max(a.competitor1.rating, a.competitor2.rating) - a.company.rating))[0];
    reportTool("CPM", {
      metric: `CPM ${n2(t("company"))} (rank ${ranked.findIndex((r) => r[0] === companyName) + 1}/3)`,
      headline: `${companyName} scores ${n2(t("company"))}; leader is ${ranked[0][0]} at ${n2(ranked[0][1])}.`,
      highlights: gap ? [`Biggest gap to rivals: ${gap.factor}`] : [],
      table: { title: "Competitive Profile Matrix", columns: ["Factor", "Weight", companyName, competitor1Name, competitor2Name], rows: [...factors.map((f) => [f.factor, n2(f.weight), f.company.rating, f.competitor1.rating, f.competitor2.rating]), ["Total weighted", "", n2(t("company")), n2(t("competitor1")), n2(t("competitor2"))]] },
    });
  }, [factors, companyName, competitor1Name, competitor2Name]);

  const getAIRecommendation = async () => {
    setLoading(true);
    try {
      const matrixData = {
        companyName,
        competitor1Name,
        competitor2Name,
        factors,
        scores: {
          company: getTotalScore("company"),
          competitor1: getTotalScore("competitor1"),
          competitor2: getTotalScore("competitor2"),
        },
        totalWeight,
      };

      const { data, error } = await supabase.functions.invoke("strategic-ai", {
        body: {
          tool: "CPM",
          data: matrixData,
        },
      });

      if (error) throw error;

      setRecommendation(data.recommendation);
      reportToolAI("CPM", data.recommendation, (data as any).source);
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
        "cpm-matrix-content",
        `CPM-Matrix-${new Date().toISOString().split("T")[0]}.pdf`,
        "Competitive Profile Matrix (CPM)"
      );
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <div className="space-y-6" id="cpm-matrix-content">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">
            Competitive Profile Matrix (CPM)
          </h2>
          <p className="text-muted-foreground">
            Compare your company against competitors on key success factors
          </p>
        </div>
        <Button onClick={exportResults} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      <Card className="p-6">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <Label>Your Company Name</Label>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Competitor 1 Name</Label>
            <Input
              value={competitor1Name}
              onChange={(e) => setCompetitor1Name(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Competitor 2 Name</Label>
            <Input
              value={competitor2Name}
              onChange={(e) => setCompetitor2Name(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Critical Success Factors</TableHead>
                <TableHead className="w-[100px]">Weight</TableHead>
                <TableHead colSpan={2} className="text-center bg-primary/10">
                  {companyName}
                </TableHead>
                <TableHead colSpan={2} className="text-center bg-muted">
                  {competitor1Name}
                </TableHead>
                <TableHead colSpan={2} className="text-center bg-muted">
                  {competitor2Name}
                </TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
              <TableRow>
                <TableHead></TableHead>
                <TableHead></TableHead>
                <TableHead className="text-center text-xs bg-primary/10">Rating</TableHead>
                <TableHead className="text-center text-xs bg-primary/10">Score</TableHead>
                <TableHead className="text-center text-xs bg-muted">Rating</TableHead>
                <TableHead className="text-center text-xs bg-muted">Score</TableHead>
                <TableHead className="text-center text-xs bg-muted">Rating</TableHead>
                <TableHead className="text-center text-xs bg-muted">Score</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {factors.map((factor, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <Input
                      value={factor.factor}
                      onChange={(e) => updateFactor(idx, "factor", e.target.value)}
                      className="border-none shadow-none"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      step="0.01"
                      value={factor.weight}
                      onChange={(e) => updateFactor(idx, "weight", e.target.value)}
                      className="w-20"
                    />
                  </TableCell>
                  <TableCell className="bg-primary/5">
                    <Input
                      type="number"
                      min="1"
                      max="4"
                      value={factor.company.rating}
                      onChange={(e) =>
                        updateFactor(idx, "rating-company", e.target.value)
                      }
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell className="bg-primary/5 font-semibold">
                    {factor.company.weightedScore.toFixed(2)}
                  </TableCell>
                  <TableCell className="bg-muted/50">
                    <Input
                      type="number"
                      min="1"
                      max="4"
                      value={factor.competitor1.rating}
                      onChange={(e) =>
                        updateFactor(idx, "rating-competitor1", e.target.value)
                      }
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell className="bg-muted/50 font-semibold">
                    {factor.competitor1.weightedScore.toFixed(2)}
                  </TableCell>
                  <TableCell className="bg-muted/50">
                    <Input
                      type="number"
                      min="1"
                      max="4"
                      value={factor.competitor2.rating}
                      onChange={(e) =>
                        updateFactor(idx, "rating-competitor2", e.target.value)
                      }
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell className="bg-muted/50 font-semibold">
                    {factor.competitor2.weightedScore.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {factors.length > 1 && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => removeFactor(idx)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold">
                <TableCell>TOTAL</TableCell>
                <TableCell>{totalWeight.toFixed(2)}</TableCell>
                <TableCell colSpan={1} className="bg-primary/10"></TableCell>
                <TableCell className="text-lg bg-primary/10">
                  {getTotalScore("company").toFixed(2)}
                </TableCell>
                <TableCell colSpan={1} className="bg-muted"></TableCell>
                <TableCell className="text-lg bg-muted">
                  {getTotalScore("competitor1").toFixed(2)}
                </TableCell>
                <TableCell colSpan={1} className="bg-muted"></TableCell>
                <TableCell className="text-lg bg-muted">
                  {getTotalScore("competitor2").toFixed(2)}
                </TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <Button onClick={addFactor} variant="outline" className="mt-4 gap-2">
          <Plus className="w-4 h-4" />
          Add Factor
        </Button>
      </Card>

      <Card className="p-6 bg-gradient-to-br from-card to-muted">
        <h3 className="text-lg font-semibold mb-4">Competitive Position</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-primary/10 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">{companyName}</p>
            <p className="text-3xl font-bold text-primary">
              {getTotalScore("company").toFixed(2)}
            </p>
          </div>
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">{competitor1Name}</p>
            <p className="text-3xl font-bold">
              {getTotalScore("competitor1").toFixed(2)}
            </p>
          </div>
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">{competitor2Name}</p>
            <p className="text-3xl font-bold">
              {getTotalScore("competitor2").toFixed(2)}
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

export default CPMMatrix;
