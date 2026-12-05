"use client";

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GameState } from '@/modules/value-chain/types/game';
import { Trophy, TrendingUp, Award, Target, RotateCcw, Sparkles, Download, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import { toast } from 'sonner';
import { askAI, sourceLabel } from '@/lib/suite/ai';
import { attachSectionAI, getSuiteState, reportResult } from '@/lib/suite/store';
import { SectionStrip } from '@/components/suite/report-menu';
import { Markdown } from '@/components/suite/markdown';

interface ResultsScreenProps {
  gameState: GameState;
  onReset: () => void;
}

export function ResultsScreen({ gameState, onReset }: ResultsScreenProps) {
  const [aiSuggestions, setAiSuggestions] = useState<string>('');
  const [aiSource, setAiSource] = useState<string>();
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  
  const initialKPIs = gameState.history[0]?.kpis || gameState.kpis;
  const finalKPIs = gameState.kpis;

  useEffect(() => {
    const score = calculateScore();
    const k = (n: number) => Math.round(n * 10) / 10;
    const acts = Object.entries(gameState.activities);
    reportResult('value-chain', {
      score: Math.max(0, Math.min(100, score)),
      headline: `${getPerformanceRating(score).label} performance after ${gameState.totalQuarters} quarters: margin ${k(initialKPIs.profitMargin)}% to ${k(finalKPIs.profitMargin)}%, cash $${Math.round(finalKPIs.cashReserves)}K.`,
      metrics: [
        { label: 'Value chain performance (0-100)', value: score },
        { label: 'Profit margin', value: `${k(initialKPIs.profitMargin)}% -> ${k(finalKPIs.profitMargin)}%` },
        { label: 'Efficiency', value: `${k(initialKPIs.efficiency)} -> ${k(finalKPIs.efficiency)}` },
        { label: 'Customer satisfaction', value: `${k(initialKPIs.customerSatisfaction)} -> ${k(finalKPIs.customerSatisfaction)}` },
        { label: 'Innovation index', value: `${k(initialKPIs.innovationIndex)} -> ${k(finalKPIs.innovationIndex)}` },
        { label: 'Employee morale', value: `${k(initialKPIs.employeeMorale)} -> ${k(finalKPIs.employeeMorale)}` },
        { label: 'Cash reserves', value: `$${Math.round(initialKPIs.cashReserves)}K -> $${Math.round(finalKPIs.cashReserves)}K` },
      ],
      highlights: [
        `Highest-invested activities: ${[...acts].sort((a, b) => b[1].level - a[1].level).slice(0, 3).map(([n, v]) => `${n} (level ${v.level})`).join(', ')}.`,
        `Lowest-invested activities: ${[...acts].sort((a, b) => a[1].level - b[1].level).slice(0, 2).map(([n, v]) => `${n} (level ${v.level})`).join(', ')}.`,
        ...gameState.history.filter(h => (h as any).eventTitle).slice(-3).map(h => `Q${h.quarter} event: ${(h as any).eventTitle}`),
      ],
      keepSections: ['ai'],
      sections: [
        {
          id: 'performance',
          title: 'Performance scorecard',
          headline: `${getPerformanceRating(score).label}: overall score ${score}/100 after ${gameState.totalQuarters} quarters.`,
          metrics: [
            { label: 'Profit margin', value: `${k(initialKPIs.profitMargin)}% -> ${k(finalKPIs.profitMargin)}%` },
            { label: 'Efficiency', value: `${k(initialKPIs.efficiency)} -> ${k(finalKPIs.efficiency)}` },
            { label: 'Customer satisfaction', value: `${k(initialKPIs.customerSatisfaction)} -> ${k(finalKPIs.customerSatisfaction)}` },
            { label: 'Innovation index', value: `${k(initialKPIs.innovationIndex)} -> ${k(finalKPIs.innovationIndex)}` },
            { label: 'Employee morale', value: `${k(initialKPIs.employeeMorale)} -> ${k(finalKPIs.employeeMorale)}` },
            { label: 'Cash reserves', value: `$${Math.round(initialKPIs.cashReserves)}K -> $${Math.round(finalKPIs.cashReserves)}K` },
          ],
        },
        {
          id: 'activities',
          title: 'Value chain activity investment',
          headline: 'Final investment level (1-5) for each primary and support activity.',
          tables: [{ title: 'Activities', columns: ['Activity', 'Level'], rows: acts.map(([n, v]) => [n, v.level]) }],
        },
        {
          id: 'quarters',
          title: 'Quarter-by-quarter log',
          headline: 'KPIs and decisions for every quarter played.',
          tables: [
            { title: 'Quarter-by-quarter KPIs', columns: ['Quarter', 'Margin %', 'Efficiency', 'Customers', 'Innovation', 'Morale', 'Cash $K'], rows: gameState.history.map(h => [h.quarter, k(h.kpis.profitMargin), k(h.kpis.efficiency), k(h.kpis.customerSatisfaction), k(h.kpis.innovationIndex), k(h.kpis.employeeMorale), Math.round(h.kpis.cashReserves)]) },
            { title: 'Decisions and events', columns: ['Quarter', 'Event', 'Decisions'], rows: gameState.history.map(h => [h.quarter, (h as any).eventTitle ?? '-', ((h as any).decisions ?? []).join(', ') || '-']) },
          ],
        },
      ],
    });
    fetchAISuggestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAISuggestions = async (force = false) => {
    const saved = getSuiteState().results['value-chain']?.sections?.find(x => x.id === 'ai')?.ai;
    if (saved?.text && !force) { setAiSuggestions(saved.text); setAiSource(saved.source); return; }
    setIsLoadingSuggestions(true);
    const a = await askAI({ task: 'value-chain', payload: { gameState } });
    setAiSuggestions(a.text);
    setAiSource(a.source);
    attachSectionAI('value-chain', 'ai', 'AI optimisation advice', a.text, a.source);
    setIsLoadingSuggestions(false);
  };

  const exportToPDF = async () => {
    setIsExportingPDF(true);
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 15;
      let yPosition = 20;

      // Title
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Value Chain Simulation Results', margin, yPosition);
      
      yPosition += 10;
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${gameState.companyName}`, margin, yPosition);

      if (gameState.playerName) {
        yPosition += 7;
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'italic');
        pdf.text(`Prepared by: ${gameState.playerName}`, margin, yPosition);
        pdf.setFont('helvetica', 'normal');
      }
      
      yPosition += 15;
      
      // Performance Score
      const finalScore = calculateScore();
      const rating = getPerformanceRating(finalScore);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Overall Score: ${finalScore}`, margin, yPosition);
      
      yPosition += 8;
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Performance Rating: ${rating.label}`, margin, yPosition);
      
      yPosition += 15;
      
      // Key Improvements
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Key Improvements', margin, yPosition);
      yPosition += 8;
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      const improvements = [
        { label: 'Profit Margin', initial: initialKPIs.profitMargin, final: finalKPIs.profitMargin, suffix: '%' },
        { label: 'Efficiency', initial: initialKPIs.efficiency, final: finalKPIs.efficiency, suffix: '%' },
        { label: 'Innovation', initial: initialKPIs.innovationIndex, final: finalKPIs.innovationIndex, suffix: '%' },
        { label: 'Customer Satisfaction', initial: initialKPIs.customerSatisfaction, final: finalKPIs.customerSatisfaction, suffix: '%' },
      ];
      
      improvements.forEach(({ label, initial, final, suffix }) => {
        const change = final - initial;
        const changeText = change >= 0 ? `+${change.toFixed(1)}` : change.toFixed(1);
        pdf.text(
          `${label}: ${initial.toFixed(1)}${suffix} → ${final.toFixed(1)}${suffix} (${changeText}${suffix})`,
          margin,
          yPosition
        );
        yPosition += 6;
      });
      
      yPosition += 10;
      
      // Final Metrics
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Final Metrics', margin, yPosition);
      yPosition += 8;
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Employee Morale: ${finalKPIs.employeeMorale.toFixed(0)}%`, margin, yPosition);
      yPosition += 6;
      pdf.text(`Cash Reserves: $${finalKPIs.cashReserves.toFixed(0)}K`, margin, yPosition);
      yPosition += 6;
      pdf.text(`Quarters Completed: ${gameState.quarter - 1} / ${gameState.totalQuarters}`, margin, yPosition);
      
      yPosition += 15;
      
      // AI Suggestions
      if (aiSuggestions) {
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('AI Optimization Recommendations', margin, yPosition);
        yPosition += 8;
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        
        const suggestions = aiSuggestions.split('\n');
        suggestions.forEach((line) => {
          if (line.trim()) {
            const lines = pdf.splitTextToSize(line, pageWidth - 2 * margin);
            lines.forEach((textLine: string) => {
              if (yPosition > 280) {
                pdf.addPage();
                yPosition = 20;
              }
              pdf.text(textLine, margin, yPosition);
              yPosition += 5;
            });
            yPosition += 2;
          }
        });
      }
      
      pdf.save(`${gameState.companyName}-results.pdf`);
      toast.success('PDF exported successfully');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Failed to export PDF. Please try again.');
    } finally {
      setIsExportingPDF(false);
    }
  };

  const calculateImprovement = (initial: number, final: number) => {
    return ((final - initial) / initial) * 100;
  };

  const calculateScore = () => {
    const profitImprovement = calculateImprovement(initialKPIs.profitMargin, finalKPIs.profitMargin);
    const efficiencyScore = finalKPIs.efficiency;
    const innovationScore = finalKPIs.innovationIndex;
    const balanceScore = (finalKPIs.customerSatisfaction + finalKPIs.employeeMorale) / 2;
    
    return Math.round((profitImprovement * 2 + efficiencyScore + innovationScore + balanceScore) / 5);
  };

  const getPerformanceRating = (score: number) => {
    if (score >= 80) return { label: 'Exceptional', color: 'text-success', message: 'Outstanding strategic leadership!' };
    if (score >= 65) return { label: 'Strong', color: 'text-primary', message: 'Solid value chain optimization!' };
    if (score >= 50) return { label: 'Moderate', color: 'text-warning', message: 'Room for improvement.' };
    return { label: 'Developing', color: 'text-destructive', message: 'Consider alternative strategies.' };
  };

  const finalScore = calculateScore();
  const rating = getPerformanceRating(finalScore);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <Card className="p-8 bg-gradient-primary text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Trophy className="h-12 w-12" />
              <h1 className="text-4xl font-bold">Simulation Complete!</h1>
            </div>
            <p className="text-xl opacity-90">{gameState.companyName} - Final Results</p>
            {gameState.playerName && (
              <p className="text-sm opacity-80 mt-1">Player: {gameState.playerName}</p>
            )}
          </div>
          <div className="text-right">
            <div className="text-6xl font-bold">{finalScore}</div>
            <div className="text-xl opacity-90">Overall Score</div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Award className="h-6 w-6 text-warning" />
          Performance Rating: <span className={rating.color}>{rating.label}</span>
        </h2>
        <p className="text-lg text-muted-foreground">{rating.message}</p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Key Improvements
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Profit Margin', initial: initialKPIs.profitMargin, final: finalKPIs.profitMargin, suffix: '%' },
              { label: 'Efficiency', initial: initialKPIs.efficiency, final: finalKPIs.efficiency, suffix: '%' },
              { label: 'Innovation', initial: initialKPIs.innovationIndex, final: finalKPIs.innovationIndex, suffix: '%' },
              { label: 'Customer Satisfaction', initial: initialKPIs.customerSatisfaction, final: finalKPIs.customerSatisfaction, suffix: '%' },
            ].map(({ label, initial, final, suffix }) => {
              const change = final - initial;
              const isPositive = change >= 0;
              return (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-muted-foreground">{label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {initial.toFixed(1)}{suffix} → {final.toFixed(1)}{suffix}
                    </span>
                    <span className={`font-bold ${isPositive ? 'text-success' : 'text-destructive'}`}>
                      {isPositive ? '+' : ''}{change.toFixed(1)}{suffix}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-secondary" />
            Final Metrics
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Employee Morale</span>
              <span className="font-bold text-lg">{finalKPIs.employeeMorale.toFixed(0)}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Cash Reserves</span>
              <span className="font-bold text-lg">${finalKPIs.cashReserves.toFixed(0)}K</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Quarters Completed</span>
              <span className="font-bold text-lg">{gameState.quarter - 1} / {gameState.totalQuarters}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Strategic Decisions</span>
              <span className="font-bold text-lg">{gameState.history.length * 2}+</span>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6 bg-muted/50">
        <h3 className="text-xl font-bold mb-3">Key Learnings</h3>
        <ul className="space-y-2 text-muted-foreground">
          <li>• Value chain activities are interconnected - decisions in one area affect others</li>
          <li>• Balance is crucial: pure cost-cutting can harm innovation and employee morale</li>
          <li>• Complex adaptive systems require continuous adjustment to changing conditions</li>
          <li>• Strategic investment in support activities enables primary activity excellence</li>
          <li>• Customer satisfaction and innovation drive long-term competitive advantage</li>
        </ul>
      </Card>

      <Card className="p-6 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="flex items-start gap-3 mb-4">
          <Sparkles className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2">AI-Powered Optimization Recommendations</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Based on your performance, here are strategic suggestions to improve your score:
            </p>
          </div>
        </div>
        
        {isLoadingSuggestions ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Analyzing your results...</span>
          </div>
        ) : aiSuggestions ? (
          <div>
            <Markdown>{aiSuggestions}</Markdown>
            <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Source: {sourceLabel(aiSource)}</span>
              <Button onClick={() => fetchAISuggestions(true)} variant="outline" size="sm">Regenerate</Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-muted-foreground mb-3">Unable to generate suggestions</p>
            <Button onClick={() => fetchAISuggestions(true)} variant="outline" size="sm">
              Try Again
            </Button>
          </div>
        )}
      </Card>

      <div className="flex flex-wrap justify-center gap-4">
        <Button 
          onClick={exportToPDF}
          size="lg"
          variant="secondary"
          className="gap-2"
          disabled={isExportingPDF}
        >
          {isExportingPDF ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="h-5 w-5" />
              Export as PDF
            </>
          )}
        </Button>
        <Button 
          onClick={onReset}
          size="lg"
          variant="default"
          className="gap-2"
        >
          <RotateCcw className="h-5 w-5" />
          Start New Simulation
        </Button>
      </div>
      <SectionStrip id="value-chain" />
    </div>
  );
}
