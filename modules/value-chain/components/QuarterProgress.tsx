"use client";

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ArrowRight, ChevronLeft, ChevronRight, FileDown } from 'lucide-react';
import { KPIMetrics, Activities } from '@/modules/value-chain/types/game';
import { generateQuarterReport } from '@/modules/value-chain/utils/quarterReportPdf';
import { toast } from 'sonner';

interface QuarterProgressProps {
  currentQuarter: number;
  viewingQuarter: number;
  totalQuarters: number;
  onNextQuarter: () => void;
  onPreviousView: () => void;
  onNextView: () => void;
  disabled: boolean;
  companyName: string;
  playerName: string;
  kpis: KPIMetrics;
  activities: Activities;
  eventChoice?: string;
  eventTitle?: string;
  eventDescription?: string;
  eventChoiceDescription?: string;
  eventChoiceOutcome?: string;
}

export function QuarterProgress({ currentQuarter, viewingQuarter, totalQuarters, onNextQuarter, onPreviousView, onNextView, disabled, companyName, playerName, kpis, activities, eventChoice, eventTitle, eventDescription, eventChoiceDescription, eventChoiceOutcome }: QuarterProgressProps) {
  const progress = (currentQuarter / totalQuarters) * 100;
  const isViewingCurrent = viewingQuarter === currentQuarter;

  const handleExportPDF = () => {
    generateQuarterReport(viewingQuarter, companyName, kpis, activities, {
      eventChoice,
      eventTitle,
      eventDescription,
      eventChoiceDescription,
      eventChoiceOutcome,
    }, playerName);
    toast.success(`Quarter ${viewingQuarter} report exported successfully!`);
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-primary/10">
            <Calendar className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-2xl font-bold">
              Quarter {currentQuarter} of {totalQuarters}
              {!isViewingCurrent && (
                <span className="text-lg text-muted-foreground ml-2">(Viewing Q{viewingQuarter})</span>
              )}
            </h3>
            <p className="text-sm text-muted-foreground">Fiscal Year Progress</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            onClick={onPreviousView}
            disabled={viewingQuarter <= 1}
            size="icon"
            variant="outline"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            onClick={onNextView}
            disabled={viewingQuarter >= currentQuarter}
            size="icon"
            variant="outline"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button 
            onClick={handleExportPDF}
            variant="outline"
            size="lg"
            className="gap-2"
          >
            <FileDown className="h-4 w-4" />
            Export PDF
          </Button>
          <Button 
            onClick={onNextQuarter}
            disabled={disabled}
            size="lg"
            className="gap-2"
          >
            Next Quarter <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="relative h-3 bg-muted rounded-full overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-full bg-gradient-primary transition-all duration-500 rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex justify-between mt-2">
        {Array.from({ length: totalQuarters }, (_, i) => i + 1).map((q) => (
          <div 
            key={q} 
            className={`text-xs font-medium ${q <= currentQuarter ? 'text-primary' : 'text-muted-foreground'}`}
          >
            Q{q}
          </div>
        ))}
      </div>
    </Card>
  );
}
