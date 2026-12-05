"use client";

import { useState } from 'react';
import { Brain, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { supabase, sourceLabel } from '@/lib/suite/ai';
import { attachSectionAI, useSuite } from '@/lib/suite/store';
import { Markdown } from '@/components/suite/markdown';
import { toast } from '@/hooks/use-toast';

interface AIAnalysisProps {
  entries: any;
  totalEntries: number;
}

export const AIAnalysis = ({ entries, totalEntries }: AIAnalysisProps) => {
  const saved = useSuite().results['pestle']?.sections?.find(x => x.id === 'ai-brief')?.ai;
  const analysis = saved?.text ?? '';
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (totalEntries === 0) {
      toast({
        title: "No data to analyze",
        description: "Please add some PESTLE factors before requesting analysis.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-pestle', {
        body: { entries }
      });

      if (error) throw error;

      attachSectionAI('pestle', 'ai-brief', 'AI strategy brief', data.analysis, data.source);
      toast({
        title: "Analysis Complete",
        description: "AI strategic recommendations have been generated.",
      });
    } catch (error: any) {
      console.error('Error analyzing PESTLE:', error);
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to generate AI analysis. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="w-6 h-6 text-secondary" />
          AI Strategic Analysis
        </h2>
        <Button
          onClick={handleAnalyze}
          disabled={loading || totalEntries === 0}
          className="bg-gradient-to-r from-secondary to-primary hover:opacity-90 transition-all duration-200"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Brain className="w-4 h-4 mr-2" />
              Generate AI Analysis
            </>
          )}
        </Button>
      </div>

      {analysis && (
        <Card className="p-6 bg-gradient-to-br from-card to-muted/30 border-primary/20 shadow-[var(--shadow-elevated)] animate-scale-in">
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <Markdown>{analysis}</Markdown>
            <p className="mt-3 text-[11px] text-muted-foreground">Source: {sourceLabel(saved?.source)}</p>
          </div>
        </Card>
      )}
    </div>
  );
};
