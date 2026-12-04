"use client";

import { Card } from '@/components/ui/card';
import { KPIMetrics } from '@/modules/value-chain/types/game';
import { TrendingUp, TrendingDown, DollarSign, Users, Award, Zap, Heart, Briefcase } from 'lucide-react';

interface KPIPanelProps {
  kpis: KPIMetrics;
}

export function KPIPanel({ kpis }: KPIPanelProps) {
  const kpiConfig = [
    { 
      key: 'profitMargin' as keyof KPIMetrics, 
      label: 'Profit Margin', 
      icon: TrendingUp, 
      suffix: '%',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    { 
      key: 'efficiency' as keyof KPIMetrics, 
      label: 'Efficiency', 
      icon: Zap, 
      suffix: '%',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    { 
      key: 'customerSatisfaction' as keyof KPIMetrics, 
      label: 'Customer Satisfaction', 
      icon: Heart, 
      suffix: '%',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    { 
      key: 'innovationIndex' as keyof KPIMetrics, 
      label: 'Innovation Index', 
      icon: Award, 
      suffix: '%',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    { 
      key: 'employeeMorale' as keyof KPIMetrics, 
      label: 'Employee Morale', 
      icon: Users, 
      suffix: '%',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    { 
      key: 'cashReserves' as keyof KPIMetrics, 
      label: 'Cash Reserves', 
      icon: DollarSign, 
      suffix: 'K',
      prefix: '$',
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
  ];

  const getValueColor = (value: number, key: string) => {
    if (key === 'cashReserves') {
      if (value < 200) return 'text-destructive';
      if (value > 500) return 'text-success';
      return 'text-foreground';
    }
    if (value < 40) return 'text-destructive';
    if (value > 75) return 'text-success';
    return 'text-foreground';
  };

  const getTrendIcon = (value: number, key: string) => {
    const threshold = key === 'cashReserves' ? 300 : 60;
    return value >= threshold ? TrendingUp : TrendingDown;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {kpiConfig.map(({ key, label, icon: Icon, suffix, prefix, color, bgColor }) => {
        const value = kpis[key];
        const TrendIcon = getTrendIcon(value, key);
        const valueColor = getValueColor(value, key);

        return (
          <Card key={key} className="p-4 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-2 rounded-lg ${bgColor}`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">{label}</span>
                </div>
                <div className={`text-3xl font-bold ${valueColor} flex items-center gap-1`}>
                  {prefix && <span className="text-xl">{prefix}</span>}
                  {value.toFixed(key === 'profitMargin' ? 1 : 0)}
                  {suffix && <span className="text-xl">{suffix}</span>}
                </div>
              </div>
              <TrendIcon className={`h-6 w-6 ${valueColor} opacity-50`} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
