export interface GameState {
  quarter: number;
  totalQuarters: number;
  companyName: string;
  playerName: string;
  kpis: KPIMetrics;
  activities: Activities;
  currentEvent: GameEvent | null;
  resolvedEvent: ResolvedEvent | null;
  history: QuarterHistory[];
  isGameOver: boolean;
}

export interface ResolvedEvent {
  title: string;
  description: string;
  choiceLabel: string;
  choiceDescription: string;
  choiceOutcome: string;
}


export interface KPIMetrics {
  profitMargin: number; // percentage
  efficiency: number; // 0-100
  customerSatisfaction: number; // 0-100
  innovationIndex: number; // 0-100
  employeeMorale: number; // 0-100
  cashReserves: number; // in thousands
}

export interface Activities {
  inboundLogistics: ActivityState;
  operations: ActivityState;
  outboundLogistics: ActivityState;
  marketingSales: ActivityState;
  services: ActivityState;
  procurement: ActivityState;
  technology: ActivityState;
  humanResources: ActivityState;
  administration: ActivityState;
}

export interface ActivityState {
  level: number; // 1-5 investment level
  efficiency: number; // 0-100
  lastDecision: string;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  type: 'opportunity' | 'crisis' | 'challenge' | 'info';
  impact: string;
  options: EventOption[];
}

export interface EventOption {
  id: string;
  label: string;
  description: string;
  consequences: {
    kpiChanges: Partial<KPIMetrics>;
    activityChanges?: Partial<Record<keyof Activities, Partial<ActivityState>>>;
    message: string;
  };
}

export interface QuarterHistory {
  quarter: number;
  kpis: KPIMetrics;
  activities: Activities;
  decisions: string[];
  events: string[];
  eventChoice?: string;
  eventTitle?: string;
  eventDescription?: string;
  eventChoiceDescription?: string;
  eventChoiceOutcome?: string;
}

export interface Decision {
  activity: keyof Activities;
  action: string;
  impact: Partial<KPIMetrics>;
}
