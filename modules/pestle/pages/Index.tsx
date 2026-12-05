"use client";

import { useEffect } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { reportResult, usePersistentState } from '@/lib/suite/store';
import { SectionStrip } from '@/components/suite/report-menu';
import { downloadModuleReport } from '@/lib/suite/report';
import { FileText, Download, TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { PESTLEForm } from '@/modules/pestle/components/PESTLEForm';
import { PESTLETable } from '@/modules/pestle/components/PESTLETable';
import { AIAnalysis } from '@/modules/pestle/components/AIAnalysis';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

const categories = ['Political', 'Economic', 'Social', 'Technological', 'Legal', 'Environmental'];

interface Entry {
  id: number;
  factor: string;
  riskLevel: string;
  impactLevel: string;
  timeframe: string;
  oppTh: string;
}

interface Entries {
  [key: string]: Entry[];
}

const Index = () => {
  const [entries, setEntries] = usePersistentState<Entries>('pestle:entries', {
    Political: [],
    Economic: [],
    Social: [],
    Technological: [],
    Legal: [],
    Environmental: []
  });

  const handleAddEntry = (category: string, data: any) => {
    setEntries({
      ...entries,
      [category]: [...entries[category], { ...data, id: Date.now() }]
    });
    toast({
      title: "Entry added",
      description: `Added to ${category} category`,
    });
  };

  const handleDeleteEntry = (category: string, id: number) => {
    setEntries({
      ...entries,
      [category]: entries[category].filter(entry => entry.id !== id)
    });
    toast({
      title: "Entry deleted",
      description: "Factor removed from analysis",
    });
  };

  const downloadPDF = async () => {
    const ok = await downloadModuleReport('pestle');
    if (ok) toast({ title: "PDF downloaded", description: "Your PESTLE report is in your Downloads folder." });
  };

  const loadSample = () => {
    const mk = (factor: string, riskLevel: string, impactLevel: string, timeframe: string, oppTh: string) => ({ id: Math.random(), factor, riskLevel, impactLevel, timeframe, oppTh });
    setEntries({
      Political: [mk('Election-year policy uncertainty delays public contracts', 'High', 'Negative (-ive)', 'Short-term', 'Threat'), mk('Government push for digital public services', 'Low', 'Positive (+ive)', 'Medium-term', 'Opportunity')],
      Economic: [mk('High interest rates raise cost of working capital', 'High', 'Negative (-ive)', 'Short-term', 'Threat'), mk('Growing freelance and SME segment', 'Medium', 'Positive (+ive)', 'Medium-term', 'Opportunity')],
      Social: [mk('Young, mobile-first customer base', 'Low', 'Positive (+ive)', 'Long-term', 'Opportunity')],
      Technological: [mk('Generative AI lowers the cost of customer service', 'Medium', 'Positive (+ive)', 'Short-term', 'Opportunity'), mk('Rising cyber-attacks on payment systems', 'High', 'Negative (-ive)', 'Short-term', 'Threat')],
      Legal: [mk('New data-protection law with compliance costs', 'Medium', 'Neutral (~)', 'Medium-term', 'Threat')],
      Environmental: [mk('Customer demand for low-carbon delivery', 'Low', 'Positive (+ive)', 'Long-term', 'Opportunity')],
    });
    toast({ title: "Sample loaded", description: "A worked example you can edit or clear." });
  };

  const totalEntries = Object.values(entries).reduce((sum, arr) => sum + arr.length, 0);
  const totalOpportunities = Object.values(entries).flat().filter(e => e.oppTh === 'Opportunity').length;
  const totalThreats = Object.values(entries).flat().filter(e => e.oppTh === 'Threat').length;

  const RISK: Record<string, number> = { High: 3, Medium: 2, Low: 1 };
  const all = categories.flatMap(c => entries[c].map(e => ({ ...e, category: c })));
  const oppWeight = all.filter(e => e.oppTh === 'Opportunity').reduce((a, e) => a + (e.impactLevel?.startsWith('Positive') ? 1.5 : 1) * (4 - (RISK[e.riskLevel] ?? 2)) , 0);
  const thrWeight = all.filter(e => e.oppTh === 'Threat').reduce((a, e) => a + (RISK[e.riskLevel] ?? 2) * (e.impactLevel?.startsWith('Negative') ? 1.5 : 1), 0);
  const balance = oppWeight + thrWeight > 0 ? Math.round((100 * oppWeight) / (oppWeight + thrWeight)) : 0;
  const coverage = categories.filter(c => entries[c].length > 0).length;
  const chartData = categories.map(c => ({ name: c.slice(0, 4), full: c, Opportunities: entries[c].filter(e => e.oppTh === 'Opportunity').length, Threats: entries[c].filter(e => e.oppTh === 'Threat').length }));

  useEffect(() => {
    if (totalEntries === 0) return;
    reportResult('pestle', {
      status: coverage >= 4 && totalEntries >= 6 ? 'completed' : 'in-progress',
      score: balance,
      headline: `${totalEntries} factors across ${coverage}/6 dimensions: ${totalOpportunities} opportunities vs ${totalThreats} threats. The environment is ${balance >= 55 ? 'net favourable' : balance >= 45 ? 'finely balanced' : 'net hostile'}.`,
      metrics: [
        { label: 'Opportunity balance (0-100)', value: balance },
        { label: 'Factors analysed', value: totalEntries },
        { label: 'Opportunities / Threats', value: `${totalOpportunities} / ${totalThreats}` },
        { label: 'High-risk threats', value: all.filter(e => e.oppTh === 'Threat' && e.riskLevel === 'High').length },
        { label: 'Dimensions covered', value: `${coverage} of 6` },
      ],
      highlights: [
        ...all.filter(e => e.oppTh === 'Threat' && e.riskLevel === 'High').slice(0, 3).map(e => `High-risk threat (${e.category}): ${e.factor}`),
        ...all.filter(e => e.oppTh === 'Opportunity').slice(0, 3).map(e => `Opportunity (${e.category}): ${e.factor}`),
        ...categories.filter(c => entries[c].length === 0).map(c => `Blind spot: no ${c} factors logged.`),
      ],
      tables: [{ title: 'PESTLE factors', columns: ['Dimension', 'Factor', 'Type', 'Risk', 'Impact', 'Timeframe'], rows: all.map(e => [e.category, e.factor, e.oppTh, e.riskLevel, e.impactLevel, e.timeframe]) }],
      keepSections: ['ai-brief'],
      sections: categories.filter(c => entries[c].length).map(c => {
        const es = entries[c];
        const o = es.filter(e => e.oppTh === 'Opportunity').length;
        return {
          id: c.toLowerCase(),
          title: `${c} factors`,
          headline: `${es.length} ${c.toLowerCase()} factor(s): ${o} opportunit${o === 1 ? 'y' : 'ies'}, ${es.length - o} threat(s).`,
          metrics: [
            { label: 'Factors', value: es.length },
            { label: 'High-risk factors', value: es.filter(e => e.riskLevel === 'High').length },
            { label: 'Short-term factors', value: es.filter(e => e.timeframe === 'Short-term').length },
          ],
          tables: [{ title: `${c} factors`, columns: ['Factor', 'Type', 'Risk', 'Impact', 'Timeframe'], rows: es.map(e => [e.factor, e.oppTh, e.riskLevel, e.impactLevel, e.timeframe]) }],
        };
      }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="bg-card rounded-2xl shadow-[var(--shadow-elevated)] p-8 mb-6 border border-border animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                AI PESTLE Analysis Simulator
              </h1>
              <p className="text-muted-foreground">Scan the macro-environment, then let AI turn it into strategy</p>
              <p className="text-sm text-muted-foreground mt-1">External Environment Analysis - DEEP-LIST Framework</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="text-right">
                <div className="text-4xl font-display font-semibold tabular-nums text-primary">{totalEntries ? balance : '-'}</div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Opportunity balance</div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={loadSample}>Load sample</Button>
                {totalEntries > 0 && <Button variant="ghost" size="sm" onClick={() => { if (window.confirm('Clear all factors?')) setEntries({ Political: [], Economic: [], Social: [], Technological: [], Legal: [], Environmental: [] }); }}>Clear</Button>}
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Form */}
          <div className="lg:col-span-1">
            <PESTLEForm onAddEntry={handleAddEntry} />
          </div>

          {/* Results Display */}
          <div className="lg:col-span-2 space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 animate-fade-in">
              <div className="bg-gradient-to-br from-primary to-secondary rounded-xl shadow-[var(--shadow-glow)] p-6 text-primary-foreground">
                <Target className="w-8 h-8 mb-2 opacity-80" />
                <div className="text-3xl font-bold mb-1">{totalEntries}</div>
                <div className="text-sm opacity-90">Total Factors</div>
              </div>
              <div className="bg-gradient-to-br from-accent to-accent/80 rounded-xl shadow-[var(--shadow-elevated)] p-6 text-accent-foreground">
                <TrendingUp className="w-8 h-8 mb-2 opacity-80" />
                <div className="text-3xl font-bold mb-1">{totalOpportunities}</div>
                <div className="text-sm opacity-90">Opportunities</div>
              </div>
              <div className="bg-gradient-to-br from-destructive to-destructive/80 rounded-xl shadow-[var(--shadow-elevated)] p-6 text-destructive-foreground">
                <AlertTriangle className="w-8 h-8 mb-2 opacity-80" />
                <div className="text-3xl font-bold mb-1">{totalThreats}</div>
                <div className="text-sm opacity-90">Threats</div>
              </div>
            </div>

            {totalEntries > 0 && (
              <div className="bg-card rounded-2xl shadow-[var(--shadow-elevated)] p-6 border border-border animate-fade-in">
                <h2 className="text-lg font-semibold mb-1">Force field by dimension</h2>
                <p className="text-sm text-muted-foreground mb-4">Where the environment helps you, and where it pushes back.</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barGap={2}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="full" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                      <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="Opportunities" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Threats" fill="var(--destructive)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <SectionStrip id="pestle" />

            {/* AI Analysis Section */}
            <AIAnalysis entries={entries} totalEntries={totalEntries} />

            {/* Results Table */}
            <div className="bg-card rounded-2xl shadow-[var(--shadow-elevated)] p-6 border border-border">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Analysis Results</h2>
                  <p className="text-muted-foreground mt-1">Total Entries: {totalEntries}</p>
                </div>
                <Button
                  onClick={downloadPDF}
                  disabled={totalEntries === 0}
                  className="bg-gradient-to-r from-accent to-accent/80 hover:opacity-90 transition-all duration-200 shadow-[var(--shadow-elevated)]"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download PDF
                </Button>
              </div>

              <div className="space-y-6">
                {categories.map(category => (
                  <PESTLETable
                    key={category}
                    category={category}
                    entries={entries[category]}
                    onDelete={handleDeleteEntry}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
