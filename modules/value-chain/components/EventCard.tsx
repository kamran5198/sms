"use client";

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GameEvent, EventOption } from '@/modules/value-chain/types/game';
import { AlertTriangle, TrendingUp, Target, Info } from 'lucide-react';

interface EventCardProps {
  event: GameEvent;
  onChoice: (option: EventOption) => void;
}

export function EventCard({ event, onChoice }: EventCardProps) {
  const getEventIcon = () => {
    switch (event.type) {
      case 'crisis':
        return <AlertTriangle className="h-8 w-8 text-destructive" />;
      case 'opportunity':
        return <TrendingUp className="h-8 w-8 text-success" />;
      case 'challenge':
        return <Target className="h-8 w-8 text-warning" />;
      default:
        return <Info className="h-8 w-8 text-primary" />;
    }
  };

  const getEventColorClass = () => {
    switch (event.type) {
      case 'crisis':
        return 'border-destructive/50 bg-destructive/5';
      case 'opportunity':
        return 'border-success/50 bg-success/5';
      case 'challenge':
        return 'border-warning/50 bg-warning/5';
      default:
        return 'border-primary/50 bg-primary/5';
    }
  };

  return (
    <Card className={`p-6 border-2 ${getEventColorClass()} animate-in fade-in duration-500`}>
      <div className="flex items-start gap-4 mb-4">
        <div className="p-3 rounded-lg bg-background shadow-sm">
          {getEventIcon()}
        </div>
        <div className="flex-1">
          <h3 className="text-2xl font-bold mb-2">{event.title}</h3>
          <p className="text-muted-foreground mb-2">{event.description}</p>
          <p className="text-sm font-medium text-foreground/80">Impact: {event.impact}</p>
        </div>
      </div>

      <div className="space-y-3 mt-6">
        <h4 className="font-semibold text-lg mb-3">Choose your response:</h4>
        {event.options.map((option) => (
          <Card key={option.id} className="p-4 hover:shadow-md transition-all duration-200 cursor-pointer border-2 hover:border-primary/50">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h5 className="font-semibold text-base mb-1">{option.label}</h5>
                <p className="text-sm text-muted-foreground">{option.description}</p>
              </div>
              <Button 
                onClick={() => onChoice(option)}
                variant="default"
                size="sm"
                className="shrink-0"
              >
                Select
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </Card>
  );
}
