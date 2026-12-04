"use client";

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activities } from '@/modules/value-chain/types/game';
import { Truck, Factory, Package, TrendingUp, Wrench, ShoppingCart, Lightbulb, Users as UsersIcon, Building } from 'lucide-react';
import { useState } from 'react';
import { DecisionDialog } from './DecisionDialog';

interface ActivityPanelProps {
  activities: Activities;
  eventChoice?: string;
}

export function ActivityPanel({ activities, eventChoice }: ActivityPanelProps) {
  const [selectedActivity, setSelectedActivity] = useState<keyof Activities | null>(null);

  const activityConfig = [
    {
      key: 'inboundLogistics' as keyof Activities,
      label: 'Inbound Logistics',
      icon: Truck,
      category: 'Primary',
      description: 'Supplier management, inventory, and material receiving',
      color: 'text-primary',
    },
    {
      key: 'operations' as keyof Activities,
      label: 'Operations',
      icon: Factory,
      category: 'Primary',
      description: 'Manufacturing processes and production efficiency',
      color: 'text-secondary',
    },
    {
      key: 'outboundLogistics' as keyof Activities,
      label: 'Outbound Logistics',
      icon: Package,
      category: 'Primary',
      description: 'Distribution, warehousing, and delivery',
      color: 'text-accent',
    },
    {
      key: 'marketingSales' as keyof Activities,
      label: 'Marketing & Sales',
      icon: TrendingUp,
      category: 'Primary',
      description: 'Customer acquisition and revenue generation',
      color: 'text-warning',
    },
    {
      key: 'services' as keyof Activities,
      label: 'Services',
      icon: Wrench,
      category: 'Primary',
      description: 'After-sales support and customer service',
      color: 'text-success',
    },
    {
      key: 'procurement' as keyof Activities,
      label: 'Procurement',
      icon: ShoppingCart,
      category: 'Support',
      description: 'Purchasing and supplier relationship management',
      color: 'text-primary',
    },
    {
      key: 'technology' as keyof Activities,
      label: 'Technology Development',
      icon: Lightbulb,
      category: 'Support',
      description: 'R&D and innovation initiatives',
      color: 'text-warning',
    },
    {
      key: 'humanResources' as keyof Activities,
      label: 'Human Resources',
      icon: UsersIcon,
      category: 'Support',
      description: 'Recruitment, training, and talent management',
      color: 'text-secondary',
    },
    {
      key: 'administration' as keyof Activities,
      label: 'Administration',
      icon: Building,
      category: 'Support',
      description: 'General management and strategic planning',
      color: 'text-accent',
    },
  ];

  const primaryActivities = activityConfig.filter(a => a.category === 'Primary');
  const supportActivities = activityConfig.filter(a => a.category === 'Support');

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency < 40) return 'text-destructive';
    if (efficiency < 60) return 'text-warning';
    if (efficiency < 80) return 'text-secondary';
    return 'text-success';
  };

  const renderActivityCard = (config: typeof activityConfig[0]) => {
    const activity = activities[config.key];
    const Icon = config.icon;
    const efficiencyColor = getEfficiencyColor(activity.efficiency);

    return (
      <Card key={config.key} className="p-4 hover:shadow-lg transition-all duration-300 overflow-hidden">
        <div className="flex items-start justify-between mb-3 gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="p-2 rounded-lg bg-muted shrink-0">
              <Icon className={`h-5 w-5 ${config.color}`} />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-sm truncate">{config.label}</h4>
              <p className="text-xs text-muted-foreground truncate">{config.category} Activity</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className={`text-lg font-bold ${efficiencyColor}`}>
              {activity.efficiency}%
            </div>
            <div className="text-xs text-muted-foreground whitespace-nowrap">Efficiency</div>
          </div>
        </div>
        
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2 break-words">{config.description}</p>
        
        <div className="bg-muted/50 rounded p-2 mb-3 overflow-hidden">
          <p className="text-xs font-medium mb-1">Current Strategy:</p>
          <p className="text-xs text-muted-foreground break-words line-clamp-3">{activity.lastDecision}</p>
        </div>

        <Button 
          onClick={() => setSelectedActivity(config.key)}
          variant="outline"
          size="sm"
          className="w-full"
        >
          Make Decision
        </Button>
      </Card>
    );
  };

  return (
    <>
      <div className="space-y-6">
        {eventChoice && (
          <Card className="p-4 bg-primary/5 border-primary/20 overflow-hidden">
            <p className="text-sm font-medium mb-1">Quarter Event Decision:</p>
            <p className="text-sm text-muted-foreground break-words">{eventChoice}</p>
          </Card>
        )}
        
        <div>
          <h3 className="text-lg sm:text-xl font-bold mb-4 break-words">Primary Activities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {primaryActivities.map(renderActivityCard)}
          </div>
        </div>

        <div>
          <h3 className="text-lg sm:text-xl font-bold mb-4 break-words">Support Activities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {supportActivities.map(renderActivityCard)}
          </div>
        </div>
      </div>

      {selectedActivity && (
        <DecisionDialog 
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
        />
      )}
    </>
  );
}
