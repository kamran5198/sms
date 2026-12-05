"use client";

import { useEffect as useEffectSuite } from "react";
import { usePersistentState } from "@/lib/suite/store";
import { reportTool, reportToolAI, n2 } from "@/modules/matrix-lab/suite";
import { Markdown } from "@/components/suite/markdown";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Plus, X, Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/suite/ai";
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
  type: "strength" | "weakness" | "opportunity" | "threat";
}

interface Strategy {
  id: string;
  name: string;
  scores: { [factorIndex: number]: number };
  totalScore: number;
}

const QSPMatrix = () => {
  const [factors, setFactors, , seedReady] = usePersistentState<Factor[]>("matrix-lab:QSPM:factors", []);
  const [strategies, setStrategies] = usePersistentState<Strategy[]>("matrix-lab:QSPM:strategies", [
    { id: "1", name: "Strategy 1", scores: {}, totalScore: 0 },
    { id: "2", name: "Strategy 2", scores: {}, totalScore: 0 },
  ]);
  const [recommendation, setRecommendation] = usePersistentState("matrix-lab:QSPM:ai", "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!seedReady || factors.length) return;
    loadFactorsFromMatrices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedReady]);

  useEffectSuite(() => {
    if (!factors.length || !strategies.some((s) => s.totalScore > 0)) return;
    const ranked = [...strategies].sort((a, b) => b.totalScore - a.totalScore);
    reportTool("QSPM", {
      metric: `QSPM favours "${ranked[0].name}" (${n2(ranked[0].totalScore)})`,
      headline: `Most attractive strategy: ${ranked[0].name} with TAS ${n2(ranked[0].totalScore)}${ranked[1] ? `, ahead of ${ranked[1].name} (${n2(ranked[1].totalScore)})` : ""}.`,
      highlights: ranked.map((s, i) => `#${i + 1} ${s.name}: TAS ${n2(s.totalScore)}`),
      table: {
        title: "QSPM: attractiveness score (AS) and weighted score (TAS) per factor",
        columns: ["Factor", "Weight", ...strategies.flatMap((s) => [`${s.name} AS`, "TAS"])],
        rows: [
          ...factors.map((f, i) => [f.factor, n2(f.weight), ...strategies.flatMap((s) => [s.scores[i] ?? 0, n2(f.weight * (s.scores[i] ?? 0))])]),
          ["Total", "", ...strategies.flatMap((s) => ["", n2(s.totalScore)])],
        ],
      },
    });
  }, [factors, strategies]);

  const loadFactorsFromMatrices = () => {
    const swotData = JSON.parse(localStorage.getItem("swotData") || "{}");
    const allFactors: Factor[] = [];

    // Load from SWOT
    (swotData.strengths || []).forEach((s: any) => {
      if (s.text.trim()) {
        allFactors.push({ factor: s.text, weight: 0.1, type: "strength" });
      }
    });

    (swotData.weaknesses || []).forEach((w: any) => {
      if (w.text.trim()) {
        allFactors.push({ factor: w.text, weight: 0.1, type: "weakness" });
      }
    });

    (swotData.opportunities || []).forEach((o: any) => {
      if (o.text.trim()) {
        allFactors.push({ factor: o.text, weight: 0.1, type: "opportunity" });
      }
    });

    (swotData.threats || []).forEach((t: any) => {
      if (t.text.trim()) {
        allFactors.push({ factor: t.text, weight: 0.1, type: "threat" });
      }
    });

    setFactors(allFactors);
  };

  const addStrategy = () => {
    setStrategies([
      ...strategies,
      {
        id: Date.now().toString(),
        name: `Strategy ${strategies.length + 1}`,
        scores: {},
        totalScore: 0,
      },
    ]);
  };

  const removeStrategy = (id: string) => {
    if (strategies.length <= 1) {
      toast.error("At least one strategy is required");
      return;
    }
    setStrategies(strategies.filter((s) => s.id !== id));
  };

  const updateStrategyName = (id: string, name: string) => {
    setStrategies(
      strategies.map((s) => (s.id === id ? { ...s, name } : s))
    );
  };

  const updateScore = (strategyId: string, factorIndex: number, score: number) => {
    const updatedStrategies = strategies.map((strategy) => {
      if (strategy.id === strategyId) {
        const newScores = { ...strategy.scores, [factorIndex]: score };
        const totalScore = factors.reduce((sum, factor, idx) => {
          const attractiveness = newScores[idx] || 0;
          return sum + factor.weight * attractiveness;
        }, 0);
        return { ...strategy, scores: newScores, totalScore };
      }
      return strategy;
    });
    setStrategies(updatedStrategies);
  };

  const updateWeight = (index: number, weight: number) => {
    const updatedFactors = [...factors];
    updatedFactors[index].weight = weight;
    setFactors(updatedFactors);
    
    // Recalculate all strategy scores
    const updatedStrategies = strategies.map((strategy) => {
      const totalScore = updatedFactors.reduce((sum, factor, idx) => {
        const attractiveness = strategy.scores[idx] || 0;
        return sum + factor.weight * attractiveness;
      }, 0);
      return { ...strategy, totalScore };
    });
    setStrategies(updatedStrategies);
  };

  const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0);

  const getAIRecommendation = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("strategic-ai", {
        body: {
          tool: "QSPM",
          data: {
            factors,
            strategies,
            swotData: JSON.parse(localStorage.getItem("swotData") || "{}"),
          },
        },
      });
      if (error) throw error;
      setRecommendation(data.recommendation);
      reportToolAI("QSPM", data.recommendation, (data as any).source);
      toast.success("AI recommendation generated!");
    } catch (error: any) {
      toast.error("Failed to get AI recommendation");
    } finally {
      setLoading(false);
    }
  };

  const exportResults = () => {
    const exportData = {
      tool: "QSPM Matrix",
      date: new Date().toISOString(),
      factors,
      strategies,
      totalWeight: totalWeight.toFixed(3),
      recommendation,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `QSPM-Matrix-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    toast.success("Results exported!");
  };

  const getFactorTypeColor = (type: string) => {
    switch (type) {
      case "strength":
        return "text-accent";
      case "weakness":
        return "text-destructive";
      case "opportunity":
        return "text-primary";
      case "threat":
        return "text-warning";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">
            Quantitative Strategic Planning Matrix (QSPM)
          </h2>
          <p className="text-muted-foreground">
            Evaluate and prioritize strategic alternatives based on key factors
          </p>
        </div>
        <Button onClick={exportResults} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      {factors.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-lg text-muted-foreground mb-4">
            No SWOT data found. Please complete your SWOT Analysis first.
          </p>
        </Card>
      ) : (
        <>
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Strategic Alternatives</h3>
              <Button onClick={addStrategy} size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Strategy
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {strategies.map((strategy) => (
                <div key={strategy.id} className="flex gap-2">
                  <Input
                    value={strategy.name}
                    onChange={(e) => updateStrategyName(strategy.id, e.target.value)}
                    placeholder="Strategy name"
                  />
                  {strategies.length > 1 && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeStrategy(strategy.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 overflow-x-auto">
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                Rate each factor's attractiveness for each strategy (1-4):
                <br />
                1 = Not attractive, 2 = Somewhat attractive, 3 = Reasonably attractive, 4 = Highly attractive
              </p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[30%]">Key Factor</TableHead>
                  <TableHead className="w-[10%]">Weight</TableHead>
                  {strategies.map((strategy) => (
                    <TableHead key={strategy.id} className="text-center">
                      {strategy.name}
                      <br />
                      <span className="text-xs font-normal">AS | TAS</span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {factors.map((factor, idx) => (
                  <TableRow key={idx}>
                    <TableCell className={`font-medium ${getFactorTypeColor(factor.type)}`}>
                      {factor.factor}
                      <br />
                      <span className="text-xs text-muted-foreground capitalize">
                        ({factor.type})
                      </span>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={factor.weight}
                        onChange={(e) => updateWeight(idx, parseFloat(e.target.value) || 0)}
                        className="w-20"
                      />
                    </TableCell>
                    {strategies.map((strategy) => (
                      <TableCell key={strategy.id}>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            max="4"
                            value={strategy.scores[idx] || 0}
                            onChange={(e) =>
                              updateScore(strategy.id, idx, parseInt(e.target.value) || 0)
                            }
                            className="w-16"
                          />
                          <span className="text-sm font-semibold">
                            {((strategy.scores[idx] || 0) * factor.weight).toFixed(3)}
                          </span>
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Total Weight</TableCell>
                  <TableCell>
                    {totalWeight.toFixed(3)}
                    <br />
                    <span
                      className={`text-xs ${
                        Math.abs(totalWeight - 1) < 0.01
                          ? "text-accent"
                          : "text-destructive"
                      }`}
                    >
                      {Math.abs(totalWeight - 1) < 0.01
                        ? "✓ Valid"
                        : "⚠ Should be 1.0"}
                    </span>
                  </TableCell>
                  {strategies.map((strategy) => (
                    <TableCell key={strategy.id} className="text-center">
                      <div className="text-lg text-primary">
                        {strategy.totalScore.toFixed(3)}
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-card to-muted">
            <h3 className="text-xl font-semibold mb-4">Strategy Rankings</h3>
            <div className="space-y-3">
              {[...strategies]
                .sort((a, b) => b.totalScore - a.totalScore)
                .map((strategy, idx) => (
                  <div
                    key={strategy.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-background"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`text-2xl font-bold ${
                          idx === 0 ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        #{idx + 1}
                      </div>
                      <div>
                        <p className="font-semibold">{strategy.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Total Attractiveness Score
                        </p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {strategy.totalScore.toFixed(3)}
                    </div>
                  </div>
                ))}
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
              {loading ? "Generating..." : "Get AI Strategic Recommendation"}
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
        </>
      )}
    </div>
  );
};

export default QSPMatrix;
