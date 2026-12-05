export type ModuleId =
  | "vision-compass"
  | "pestle"
  | "five-c"
  | "competitive-advantage"
  | "value-chain"
  | "strategic-analysis"
  | "matrix-lab"
  | "strategic-thinking"

export interface SuiteModule {
  id: ModuleId
  order: number
  stage: string
  title: string
  short: string
  framework: string
  question: string
  description: string
  minutes: number
  icon: string
  hue: number
  /** Name of the score this module reports to the dashboard */
  scoreLabel: string
}

export const SUITE = {
  name: "Strategy Simulation Suite",
  short: "StratSim",
  tagline: "From purpose to decision: eight simulations, one strategic picture.",
  credit: "Designed by Dr. Kamran Hameed",
  creditLong: "Designed by Dr. Kamran Hameed, Director CETA, HSM, UMT",
}

export const MODULES: SuiteModule[] = [
  {
    id: "vision-compass",
    order: 1,
    stage: "Direction",
    title: "Vision & Mission Compass",
    short: "Vision Compass",
    framework: "Vision traits and the 9 mission components",
    question: "Does our statement of purpose actually steer the organisation?",
    description:
      "Diagnose a vision and mission against the five vision traits and nine mission components, learn the theory, then build a stronger statement.",
    minutes: 15,
    icon: "Compass",
    hue: 262,
    scoreLabel: "Statement strength",
  },
  {
    id: "pestle",
    order: 2,
    stage: "External scan",
    title: "PESTLE Radar",
    short: "PESTLE",
    framework: "Political, Economic, Social, Technological, Legal, Environmental",
    question: "Which forces outside our walls will decide our next three years?",
    description:
      "Log macro-environmental factors by risk, impact and timeframe, see opportunities against threats, and get an AI strategy brief.",
    minutes: 20,
    icon: "Radar",
    hue: 210,
    scoreLabel: "Opportunity balance",
  },
  {
    id: "five-c",
    order: 3,
    stage: "Market situation",
    title: "5C Situation Analysis",
    short: "5C Analysis",
    framework: "Customers, Context, Company, Collaborators, Competitors",
    question: "What does the market evidence say our next marketing move should be?",
    description:
      "Gather and weigh evidence on customers, context, company, collaborators and competitors, choose a marketing move, and run 2,000 simulated launches.",
    minutes: 35,
    icon: "Target",
    hue: 330,
    scoreLabel: "Analysis quality",
  },
  {
    id: "competitive-advantage",
    order: 4,
    stage: "Internal capability",
    title: "Competitive Advantage Lab",
    short: "Advantage Lab",
    framework: "Resource-Based View, Dynamic Capabilities, Complex Adaptive Systems",
    question: "Are our advantages rare, renewable and adaptive, or just comfortable?",
    description:
      "Assess Quantum Logistics on 12 indicators across RBV, Dynamic Capabilities and CAS, then read the score dashboard and AI insights.",
    minutes: 20,
    icon: "Gem",
    hue: 280,
    scoreLabel: "Competitive position",
  },
  {
    id: "value-chain",
    order: 5,
    stage: "Operations",
    title: "Value Chain Simulator",
    short: "Value Chain",
    framework: "Porter's Value Chain: 5 primary and 4 support activities",
    question: "Where in the chain do we create margin, and where do we leak it?",
    description:
      "Run an e-bike company for 12 quarters. Invest across nine activities, handle market events and watch margin, cash and morale respond.",
    minutes: 35,
    icon: "Factory",
    hue: 190,
    scoreLabel: "Value chain performance",
  },
  {
    id: "strategic-analysis",
    order: 6,
    stage: "Position",
    title: "Strategic Position Analyzer",
    short: "Position Analyzer",
    framework: "IFE, EFE and Competitive Profile Matrix",
    question: "How strong is our position against the market and our rivals?",
    description:
      "A guided wizard for your own organisation: weight internal and external factors, benchmark rivals, and receive strategic options.",
    minutes: 25,
    icon: "Crosshair",
    hue: 226,
    scoreLabel: "Position strength",
  },
  {
    id: "matrix-lab",
    order: 7,
    stage: "Strategic choice",
    title: "Strategy Matrix Lab",
    short: "Matrix Lab",
    framework: "SWOT, IFE, EFE, CPM, BCG, SPACE, QSPM",
    question: "Which strategy wins once every matrix has had its say?",
    description:
      "The full formulation toolkit in one place, from SWOT through BCG and SPACE to the Quantitative Strategic Planning Matrix.",
    minutes: 40,
    icon: "Grid3x3",
    hue: 158,
    scoreLabel: "Toolkit coverage",
  },
  {
    id: "strategic-thinking",
    order: 8,
    stage: "Decision under pressure",
    title: "Strategic Thinking Simulator",
    short: "Thinking Sim",
    framework: "Environment scan, complexity, decisions and shocks",
    question: "Can our strategy survive a shock we did not see coming?",
    description:
      "Lead SoftNexus through rounds of scanning, complexity assessment, decisions and shock events, then reflect on what you learned.",
    minutes: 30,
    icon: "Brain",
    hue: 200,
    scoreLabel: "Strategic balance",
  },
]

export const getModule = (id: string) => MODULES.find((m) => m.id === id)

export const neighbours = (id: ModuleId) => {
  const i = MODULES.findIndex((m) => m.id === id)
  return { prev: MODULES[i - 1], next: MODULES[i + 1] }
}
