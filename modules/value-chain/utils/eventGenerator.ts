import { GameEvent, GameState } from '@/modules/value-chain/types/game';

const eventTemplates: Omit<GameEvent, 'id'>[] = [
  {
    title: "Supply Chain Disruption",
    description: "A major supplier has experienced production delays due to factory shutdowns. This affects your raw material availability.",
    type: "crisis",
    impact: "High impact on Inbound Logistics and Operations efficiency",
    options: [
      {
        id: "switch-supplier",
        label: "Switch to Alternative Supplier",
        description: "Find a new supplier quickly, but quality may vary",
        consequences: {
          kpiChanges: { efficiency: -10, cashReserves: -30, customerSatisfaction: -5 },
          message: "Switched supplier. Short-term disruption but supply restored.",
        },
      },
      {
        id: "absorb-delay",
        label: "Wait and Absorb Delays",
        description: "Maintain current supplier, use inventory reserves",
        consequences: {
          kpiChanges: { efficiency: -15, profitMargin: -2, customerSatisfaction: -10 },
          message: "Delays impacted production schedule and customer deliveries.",
        },
      },
      {
        id: "local-development",
        label: "Invest in Local Supplier Development",
        description: "Long-term investment, high initial cost",
        consequences: {
          kpiChanges: { cashReserves: -80, efficiency: -5, innovationIndex: 10 },
          message: "Local supplier partnership initiated. Benefits will emerge next quarter.",
        },
      },
    ],
  },
  {
    title: "Technological Breakthrough",
    description: "Your R&D team has developed a new battery technology that could significantly improve bike performance and reduce costs.",
    type: "opportunity",
    impact: "Potential boost to Innovation Index and Efficiency",
    options: [
      {
        id: "full-adoption",
        label: "Full-Scale Adoption",
        description: "Implement across all production lines immediately",
        consequences: {
          kpiChanges: { innovationIndex: 20, efficiency: 15, cashReserves: -100, profitMargin: 3 },
          message: "New technology implemented! Significant competitive advantage gained.",
        },
      },
      {
        id: "pilot-program",
        label: "Pilot Program",
        description: "Test on limited production first",
        consequences: {
          kpiChanges: { innovationIndex: 10, cashReserves: -40, efficiency: 5 },
          message: "Pilot program launched. Gathering data for full rollout decision.",
        },
      },
      {
        id: "license-technology",
        label: "License to Competitors",
        description: "Generate revenue without production changes",
        consequences: {
          kpiChanges: { cashReserves: 120, innovationIndex: -5, customerSatisfaction: -5 },
          message: "Licensing deal signed. Revenue gained but competitive edge reduced.",
        },
      },
    ],
  },
  {
    title: "Employee Turnover Crisis",
    description: "Several key engineers have left for competitors offering higher salaries. Team morale is declining.",
    type: "crisis",
    impact: "Affects Employee Morale and Operations efficiency",
    options: [
      {
        id: "salary-increase",
        label: "Competitive Salary Increase",
        description: "Raise salaries across the board to retain talent",
        consequences: {
          kpiChanges: { employeeMorale: 20, cashReserves: -60, efficiency: 5 },
          message: "Salary adjustments implemented. Team morale improving.",
        },
      },
      {
        id: "benefits-culture",
        label: "Enhance Benefits & Culture",
        description: "Focus on non-monetary incentives",
        consequences: {
          kpiChanges: { employeeMorale: 15, cashReserves: -30, innovationIndex: 5 },
          message: "New benefits program launched. Positive cultural shift underway.",
        },
      },
      {
        id: "hiring-spree",
        label: "Aggressive Hiring",
        description: "Replace lost talent with new hires",
        consequences: {
          kpiChanges: { cashReserves: -50, efficiency: -10, employeeMorale: -5 },
          message: "New hires onboarding. Temporary productivity dip expected.",
        },
      },
    ],
  },
  {
    title: "Market Expansion Opportunity",
    description: "A major retail chain has expressed interest in carrying your bikes nationwide, but requires volume guarantees.",
    type: "opportunity",
    impact: "High potential for Customer Satisfaction and Profit Margin growth",
    options: [
      {
        id: "accept-deal",
        label: "Accept Partnership",
        description: "Scale up production to meet demand",
        consequences: {
          kpiChanges: { customerSatisfaction: 15, profitMargin: 4, cashReserves: -70, efficiency: -10 },
          message: "Partnership secured! Scaling production to meet new demand.",
        },
      },
      {
        id: "negotiate-terms",
        label: "Negotiate Better Terms",
        description: "Counter-offer with lower volume commitment",
        consequences: {
          kpiChanges: { customerSatisfaction: 8, profitMargin: 2, cashReserves: -30 },
          message: "Negotiated favorable terms. Moderate expansion secured.",
        },
      },
      {
        id: "decline-focus",
        label: "Decline and Focus on Premium",
        description: "Maintain current market positioning",
        consequences: {
          kpiChanges: { innovationIndex: 5, customerSatisfaction: -5 },
          message: "Declined partnership. Maintaining premium brand focus.",
        },
      },
    ],
  },
  {
    title: "Environmental Regulation Change",
    description: "New government regulations require stricter emissions standards for manufacturing facilities.",
    type: "challenge",
    impact: "Compliance required - affects Operations and Administration",
    options: [
      {
        id: "immediate-compliance",
        label: "Immediate Full Compliance",
        description: "Upgrade facilities to exceed new standards",
        consequences: {
          kpiChanges: { cashReserves: -90, efficiency: -8, customerSatisfaction: 10, innovationIndex: 8 },
          message: "Facilities upgraded. Positioned as environmental leader.",
        },
      },
      {
        id: "gradual-compliance",
        label: "Gradual Implementation",
        description: "Meet minimum requirements over time",
        consequences: {
          kpiChanges: { cashReserves: -40, efficiency: -5 },
          message: "Compliance plan initiated. Meeting regulatory timeline.",
        },
      },
      {
        id: "lobby-extension",
        label: "Lobby for Extension",
        description: "Seek industry-wide deadline extension",
        consequences: {
          kpiChanges: { cashReserves: -20, customerSatisfaction: -10, employeeMorale: -5 },
          message: "Lobbying efforts underway. Public perception mixed.",
        },
      },
    ],
  },
  {
    title: "Customer Satisfaction Survey Results",
    description: "Recent customer feedback indicates concerns about after-sales service response times and warranty coverage.",
    type: "challenge",
    impact: "Service quality affecting Customer Satisfaction",
    options: [
      {
        id: "service-overhaul",
        label: "Comprehensive Service Overhaul",
        description: "Expand service centers and extend warranties",
        consequences: {
          kpiChanges: { customerSatisfaction: 20, cashReserves: -70, efficiency: -5 },
          message: "Service program enhanced. Customer feedback improving.",
        },
      },
      {
        id: "digital-support",
        label: "Digital Support Platform",
        description: "Implement AI-powered customer service",
        consequences: {
          kpiChanges: { customerSatisfaction: 12, cashReserves: -35, innovationIndex: 8 },
          message: "Digital support launched. Faster response times achieved.",
        },
      },
      {
        id: "partner-network",
        label: "Partner Service Network",
        description: "Collaborate with local bike shops",
        consequences: {
          kpiChanges: { customerSatisfaction: 10, cashReserves: -25, efficiency: 5 },
          message: "Service partner network established. Coverage expanded.",
        },
      },
    ],
  },
  {
    title: "Raw Material Cost Surge",
    description: "Global lithium and steel prices have increased by 30% due to supply constraints and increased demand.",
    type: "crisis",
    impact: "Direct impact on Profit Margin and Procurement",
    options: [
      {
        id: "absorb-costs",
        label: "Absorb Costs",
        description: "Maintain prices, reduce profit margins",
        consequences: {
          kpiChanges: { profitMargin: -5, customerSatisfaction: 5, cashReserves: -40 },
          message: "Price stability maintained. Margins compressed.",
        },
      },
      {
        id: "price-increase",
        label: "Increase Prices",
        description: "Pass costs to customers",
        consequences: {
          kpiChanges: { profitMargin: 2, customerSatisfaction: -15, cashReserves: 20 },
          message: "Prices adjusted. Some customer resistance observed.",
        },
      },
      {
        id: "alternative-materials",
        label: "Research Alternative Materials",
        description: "Invest in finding substitute materials",
        consequences: {
          kpiChanges: { cashReserves: -60, innovationIndex: 15, efficiency: -5 },
          message: "R&D program initiated. Long-term cost reduction potential.",
        },
      },
    ],
  },
  {
    title: "Competitor Product Launch",
    description: "A major competitor has launched an electric bike with advanced features at a competitive price point.",
    type: "challenge",
    impact: "Competitive pressure on Marketing & Sales and Innovation",
    options: [
      {
        id: "accelerate-rd",
        label: "Accelerate R&D",
        description: "Fast-track new model development",
        consequences: {
          kpiChanges: { innovationIndex: 18, cashReserves: -85, efficiency: -8 },
          message: "Innovation sprint launched. New features in development.",
        },
      },
      {
        id: "marketing-blitz",
        label: "Aggressive Marketing Campaign",
        description: "Emphasize existing product strengths",
        consequences: {
          kpiChanges: { customerSatisfaction: 10, cashReserves: -50, profitMargin: -1 },
          message: "Marketing campaign launched. Brand awareness increased.",
        },
      },
      {
        id: "price-match",
        label: "Price Matching Strategy",
        description: "Temporarily reduce prices to compete",
        consequences: {
          kpiChanges: { profitMargin: -4, customerSatisfaction: 8, cashReserves: 15 },
          message: "Competitive pricing implemented. Sales volume increased.",
        },
      },
    ],
  },
  {
    title: "Distribution Network Expansion",
    description: "Opportunity to expand into international markets, but requires significant investment in logistics infrastructure.",
    type: "opportunity",
    impact: "Growth potential through Outbound Logistics expansion",
    options: [
      {
        id: "full-expansion",
        label: "Full International Expansion",
        description: "Establish operations in 5 new countries",
        consequences: {
          kpiChanges: { cashReserves: -120, efficiency: -15, customerSatisfaction: 10, profitMargin: -2 },
          message: "International expansion underway. Setup costs significant.",
        },
      },
      {
        id: "regional-focus",
        label: "Regional Expansion",
        description: "Target 2 adjacent markets",
        consequences: {
          kpiChanges: { cashReserves: -60, efficiency: -5, customerSatisfaction: 8, profitMargin: 1 },
          message: "Regional expansion initiated. Manageable growth path.",
        },
      },
      {
        id: "partner-distributors",
        label: "Partner with Local Distributors",
        description: "Low-risk entry through partnerships",
        consequences: {
          kpiChanges: { cashReserves: -25, customerSatisfaction: 5, profitMargin: 1 },
          message: "Distribution partnerships secured. Limited investment required.",
        },
      },
    ],
  },
  {
    title: "Automation Investment Proposal",
    description: "Operations team proposes investing in advanced robotics to automate 40% of assembly processes.",
    type: "opportunity",
    impact: "Long-term efficiency gains vs. short-term costs",
    options: [
      {
        id: "full-automation",
        label: "Full Automation Program",
        description: "Implement across all production lines",
        consequences: {
          kpiChanges: { cashReserves: -150, efficiency: 25, employeeMorale: -15, innovationIndex: 12 },
          message: "Automation program initiated. Workforce restructuring planned.",
        },
      },
      {
        id: "phased-automation",
        label: "Phased Implementation",
        description: "Start with one production line",
        consequences: {
          kpiChanges: { cashReserves: -60, efficiency: 12, employeeMorale: -5, innovationIndex: 8 },
          message: "Pilot automation line operational. Assessing results.",
        },
      },
      {
        id: "decline-invest-people",
        label: "Decline and Invest in Training",
        description: "Focus on workforce development instead",
        consequences: {
          kpiChanges: { cashReserves: -30, employeeMorale: 15, efficiency: 5 },
          message: "Enhanced training programs launched. Employee satisfaction high.",
        },
      },
    ],
  },
];

export function generateEvent(gameState: GameState): GameEvent {
  // Select event based on current game state and quarter
  // Add some randomness and context-awareness
  const availableEvents = eventTemplates.filter(event => {
    // Filter events based on game state conditions
    if (gameState.kpis.cashReserves < 200 && event.title.includes("Investment")) {
      return false; // Don't offer expensive investments when cash is low
    }
    return true;
  });

  const selectedTemplate = availableEvents[Math.floor(Math.random() * availableEvents.length)];
  
  return {
    ...selectedTemplate,
    id: `event-q${gameState.quarter}-${Date.now()}`,
  };
}
