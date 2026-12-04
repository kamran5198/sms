"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Decision } from '@/modules/value-chain/types/game';
import { useGame } from '@/modules/value-chain/contexts/GameContext';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface DecisionDialogProps {
  activity: keyof typeof decisionOptions;
  onClose: () => void;
}

const decisionOptions = {
  inboundLogistics: [
    {
      action: "Switch to premium suppliers",
      impact: { efficiency: 10, cashReserves: -50, customerSatisfaction: 5 },
      description: "Higher quality materials, increased costs"
    },
    {
      action: "Negotiate bulk discounts",
      impact: { efficiency: 5, cashReserves: 30, profitMargin: 1 },
      description: "Lower costs through volume purchasing"
    },
    {
      action: "Diversify supplier base",
      impact: { efficiency: -5, cashReserves: -20, innovationIndex: 5 },
      description: "Reduce dependency, increase resilience"
    },
  ],
  operations: [
    {
      action: "Implement lean manufacturing",
      impact: { efficiency: 15, cashReserves: -40, profitMargin: 2 },
      description: "Reduce waste, optimize processes"
    },
    {
      action: "Invest in automation",
      impact: { efficiency: 20, cashReserves: -100, employeeMorale: -10, innovationIndex: 10 },
      description: "Long-term efficiency gains, workforce impact"
    },
    {
      action: "Expand production capacity",
      impact: { efficiency: -10, cashReserves: -80, customerSatisfaction: 10 },
      description: "Meet growing demand, short-term disruption"
    },
  ],
  outboundLogistics: [
    {
      action: "Establish regional warehouses",
      impact: { efficiency: 10, cashReserves: -60, customerSatisfaction: 12 },
      description: "Faster delivery times, increased reach"
    },
    {
      action: "Optimize delivery routes",
      impact: { efficiency: 8, cashReserves: 20, profitMargin: 1 },
      description: "Reduce transportation costs"
    },
    {
      action: "Partner with logistics providers",
      impact: { efficiency: 5, cashReserves: -25, customerSatisfaction: 5 },
      description: "Outsource for flexibility"
    },
  ],
  marketingSales: [
    {
      action: "Launch aggressive ad campaign",
      impact: { customerSatisfaction: 15, cashReserves: -70, profitMargin: -1 },
      description: "Increase brand awareness and sales"
    },
    {
      action: "Expand sales team",
      impact: { customerSatisfaction: 10, cashReserves: -50, employeeMorale: 5 },
      description: "Direct customer engagement"
    },
    {
      action: "Implement dynamic pricing",
      impact: { profitMargin: 3, customerSatisfaction: -5, innovationIndex: 5 },
      description: "Optimize revenue per sale"
    },
  ],
  services: [
    {
      action: "Extend warranty coverage",
      impact: { customerSatisfaction: 15, cashReserves: -40, profitMargin: -1 },
      description: "Build customer trust and loyalty"
    },
    {
      action: "Launch service mobile app",
      impact: { customerSatisfaction: 12, cashReserves: -35, innovationIndex: 8 },
      description: "Digital-first support experience"
    },
    {
      action: "Train service technicians",
      impact: { customerSatisfaction: 8, cashReserves: -25, employeeMorale: 8, efficiency: 5 },
      description: "Improve service quality"
    },
  ],
  procurement: [
    {
      action: "Implement strategic sourcing",
      impact: { efficiency: 12, cashReserves: 40, profitMargin: 2 },
      description: "Optimize supplier selection and contracts"
    },
    {
      action: "Build long-term partnerships",
      impact: { efficiency: 8, cashReserves: -30, innovationIndex: 5 },
      description: "Collaborative supplier relationships"
    },
    {
      action: "Invest in procurement technology",
      impact: { efficiency: 10, cashReserves: -45, innovationIndex: 8 },
      description: "Automated procurement systems"
    },
  ],
  technology: [
    {
      action: "Increase R&D budget",
      impact: { innovationIndex: 20, cashReserves: -80, efficiency: -5 },
      description: "Accelerate product innovation"
    },
    {
      action: "Acquire tech startup",
      impact: { innovationIndex: 15, cashReserves: -120, employeeMorale: -5 },
      description: "Instant capability boost"
    },
    {
      action: "Open innovation program",
      impact: { innovationIndex: 12, cashReserves: -40, customerSatisfaction: 5 },
      description: "Collaborate with external innovators"
    },
  ],
  humanResources: [
    {
      action: "Comprehensive training program",
      impact: { employeeMorale: 15, efficiency: 10, cashReserves: -50 },
      description: "Upskill workforce capabilities"
    },
    {
      action: "Competitive compensation review",
      impact: { employeeMorale: 20, cashReserves: -70, profitMargin: -1 },
      description: "Attract and retain top talent"
    },
    {
      action: "Wellness and culture initiatives",
      impact: { employeeMorale: 18, cashReserves: -35, innovationIndex: 5 },
      description: "Improve workplace satisfaction"
    },
  ],
  administration: [
    {
      action: "Restructure organization",
      impact: { efficiency: 12, cashReserves: -60, employeeMorale: -10 },
      description: "Streamline decision-making"
    },
    {
      action: "Invest in business intelligence",
      impact: { efficiency: 10, cashReserves: -50, innovationIndex: 8 },
      description: "Data-driven strategic planning"
    },
    {
      action: "Expand management team",
      impact: { efficiency: 5, cashReserves: -40, employeeMorale: 5 },
      description: "Strengthen leadership capacity"
    },
  ],
};

export function DecisionDialog({ activity, onClose }: DecisionDialogProps) {
  const { makeDecision } = useGame();
  const options = decisionOptions[activity] || [];

  const handleChoice = (option: typeof options[0]) => {
    const decision: Decision = {
      activity,
      action: option.action,
      impact: option.impact,
    };
    makeDecision(decision);
    onClose();
  };

  const activityLabels = {
    inboundLogistics: 'Inbound Logistics',
    operations: 'Operations',
    outboundLogistics: 'Outbound Logistics',
    marketingSales: 'Marketing & Sales',
    services: 'Services',
    procurement: 'Procurement',
    technology: 'Technology Development',
    humanResources: 'Human Resources',
    administration: 'Administration',
  };

  const renderImpactBadge = (key: string, value: number) => {
    if (value === 0) return null;
    const isPositive = value > 0;
    const Icon = isPositive ? ArrowUp : ArrowDown;
    const color = isPositive ? 'text-success' : 'text-destructive';
    const bg = isPositive ? 'bg-success/10' : 'bg-destructive/10';
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${color} ${bg}`}>
        <Icon className="h-3 w-3" />
        {key}: {isPositive ? '+' : ''}{value}{key.includes('Reserves') ? 'K' : key.includes('Margin') ? '%' : ''}
      </span>
    );
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {activityLabels[activity]} Decision
          </DialogTitle>
          <DialogDescription>
            Choose a strategic direction for this activity. Each decision will impact your company's KPIs.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {options.map((option, index) => (
            <Card key={index} className="p-4 hover:shadow-md transition-all duration-200 border-2 hover:border-primary/50">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="font-semibold text-base mb-1">{option.action}</h4>
                    <p className="text-sm text-muted-foreground mb-3">{option.description}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(option.impact).map(([key, value]) => (
                        <span key={key}>
                          {renderImpactBadge(
                            key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
                            value as number
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => handleChoice(option)}
                    variant="default"
                    size="sm"
                  >
                    Implement
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
