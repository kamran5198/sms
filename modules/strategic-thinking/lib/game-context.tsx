"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"
import { clearResult, usePersistentState } from "@/lib/suite/store"

export type EnvironmentalForce = "Technological" | "Economic" | "Social" | "Political" | "Environmental"
export type ComplexityLevel = "Stable" | "Complex"
export type DecisionType = "invest" | "collaborate" | "wait" | "cut" | "innovate" | "partner" | "expand" | "optimize"

export interface SubFactor {
  id: string
  name: string
  description: string
  selected: boolean
}

export interface Force {
  id: string
  name: EnvironmentalForce
  description: string
  complexity?: ComplexityLevel
  selected: boolean
  impact: number
  subFactors: SubFactor[]
}

export interface Decision {
  id: string
  title: string
  description: string
  futureImplications: string
  type: DecisionType
  relatedForces: string[]
  outcomes: {
    profitability: number
    innovation: number
    adaptability: number
    stakeholderSatisfaction: number
  }
}

export interface ShockEvent {
  id: string
  title: string
  description: string
  impact: {
    profitability: number
    innovation: number
    adaptability: number
    stakeholderSatisfaction: number
  }
  round: number
}

export interface GameState {
  round: number
  phase: "scan" | "complexity" | "decision" | "reflection"
  forces: Force[]
  selectedForces: Force[]
  selectedDecision?: Decision
  metrics: {
    profitability: number
    innovation: number
    adaptability: number
    stakeholderSatisfaction: number
  }
  complexityScore: number
  strategicAwarenessScore: number
  shockEvent?: ShockEvent
  difficultyLevel: number
}

interface GameContextType {
  gameState: GameState
  selectForce: (forceId: string) => void
  selectSubFactor: (forceId: string, subFactorId: string) => void
  setForceComplexity: (forceId: string, complexity: ComplexityLevel) => void
  makeDecision: (decision: Decision) => void
  nextPhase: () => void
  resetGame: () => void
  triggerShockEvent: () => void
}

const GameContext = createContext<GameContextType | undefined>(undefined)

const INITIAL_FORCES: Force[] = [
  {
    id: "tech",
    name: "Technological",
    description: "AI trends, cybersecurity risks, new tools",
    selected: false,
    impact: 0,
    subFactors: [
      {
        id: "tech-ai",
        name: "AI & Machine Learning",
        description: "Rapid advancement in AI capabilities",
        selected: false,
      },
      {
        id: "tech-cyber",
        name: "Cybersecurity Threats",
        description: "Increasing security vulnerabilities",
        selected: false,
      },
      { id: "tech-cloud", name: "Cloud Infrastructure", description: "Evolution of cloud computing", selected: false },
      {
        id: "tech-automation",
        name: "Automation Trends",
        description: "Increasing process automation",
        selected: false,
      },
    ],
  },
  {
    id: "econ",
    name: "Economic",
    description: "Inflation, currency rates, investor confidence",
    selected: false,
    impact: 0,
    subFactors: [
      { id: "econ-inflation", name: "Inflation Rates", description: "Rising cost of operations", selected: false },
      {
        id: "econ-investment",
        name: "Investor Confidence",
        description: "Funding availability and terms",
        selected: false,
      },
      { id: "econ-currency", name: "Currency Fluctuations", description: "Exchange rate volatility", selected: false },
      { id: "econ-competition", name: "Competitive Pricing", description: "Market pricing pressure", selected: false },
    ],
  },
  {
    id: "social",
    name: "Social",
    description: "User behavior, workforce skills, ethical concerns",
    selected: false,
    impact: 0,
    subFactors: [
      { id: "social-talent", name: "Talent Availability", description: "Skilled workforce scarcity", selected: false },
      { id: "social-ethics", name: "Ethical Concerns", description: "AI ethics and responsibility", selected: false },
      { id: "social-behavior", name: "User Behavior", description: "Changing customer preferences", selected: false },
      {
        id: "social-diversity",
        name: "Diversity & Inclusion",
        description: "Workplace culture expectations",
        selected: false,
      },
    ],
  },
  {
    id: "political",
    name: "Political",
    description: "Data laws, trade restrictions, regulations",
    selected: false,
    impact: 0,
    subFactors: [
      { id: "political-data", name: "Data Protection Laws", description: "GDPR, CCPA compliance", selected: false },
      { id: "political-trade", name: "Trade Restrictions", description: "Tariffs and trade barriers", selected: false },
      { id: "political-ai", name: "AI Regulations", description: "Government AI oversight", selected: false },
      { id: "political-labor", name: "Labor Laws", description: "Employment regulations", selected: false },
    ],
  },
  {
    id: "environmental",
    name: "Environmental",
    description: "Sustainability pressure, carbon policies",
    selected: false,
    impact: 0,
    subFactors: [
      { id: "env-carbon", name: "Carbon Policies", description: "Emissions reduction mandates", selected: false },
      { id: "env-sustainability", name: "Sustainability Pressure", description: "ESG requirements", selected: false },
      { id: "env-energy", name: "Energy Costs", description: "Rising energy expenses", selected: false },
      { id: "env-supply", name: "Supply Chain Sustainability", description: "Eco-friendly sourcing", selected: false },
    ],
  },
]

const ALL_DECISIONS = [
  {
    id: "invest-ai",
    title: "Invest in AI Features",
    description: "Develop advanced AI-powered supplier management features to stay ahead of competition.",
    futureImplications:
      "AI integration will transform supplier management, creating new efficiencies and competitive advantages.",
    type: "invest",
    relatedForces: ["tech", "econ"],
    outcomes: {
      profitability: -10,
      innovation: 20,
      adaptability: 15,
      stakeholderSatisfaction: 10,
    },
  },
  {
    id: "collaborate",
    title: "Collaborate with Startups",
    description: "Partner with local tech startups to accelerate development and share risk.",
    futureImplications:
      "Startups will bring innovative solutions and agile development practices, accelerating product innovation.",
    type: "collaborate",
    relatedForces: ["tech", "social"],
    outcomes: {
      profitability: 5,
      innovation: 15,
      adaptability: 20,
      stakeholderSatisfaction: 15,
    },
  },
  {
    id: "wait",
    title: "Wait for Clarity",
    description: "Delay major decisions until regulations and market conditions become clearer.",
    futureImplications: "Patience will allow for better risk assessment and more informed strategic choices.",
    type: "wait",
    relatedForces: ["political", "econ"],
    outcomes: {
      profitability: 10,
      innovation: -5,
      adaptability: -10,
      stakeholderSatisfaction: -5,
    },
  },
  {
    id: "cut",
    title: "Cut Development Costs",
    description: "Reduce expenses by outsourcing non-core functions to maintain margins.",
    futureImplications: "Cost reduction will improve financial health, but may limit innovation and long-term growth.",
    type: "cut",
    relatedForces: ["econ", "social"],
    outcomes: {
      profitability: 15,
      innovation: -10,
      adaptability: -5,
      stakeholderSatisfaction: -15,
    },
  },
  {
    id: "innovate-product",
    title: "Launch New Product Line",
    description: "Develop new products targeting emerging market segments and competitive threats.",
    futureImplications: "New product lines will capture new market share and diversify revenue streams.",
    type: "innovate",
    relatedForces: ["tech", "social", "econ"],
    outcomes: {
      profitability: -15,
      innovation: 25,
      adaptability: 20,
      stakeholderSatisfaction: 12,
    },
  },
  {
    id: "compliance-focus",
    title: "Prioritize Compliance",
    description: "Invest heavily in regulatory compliance and data protection measures.",
    futureImplications:
      "Strong compliance will build trust with regulators and customers, reducing legal and reputational risks.",
    type: "optimize",
    relatedForces: ["political", "social"],
    outcomes: {
      profitability: -8,
      innovation: -5,
      adaptability: 10,
      stakeholderSatisfaction: 20,
    },
  },
  {
    id: "market-expansion",
    title: "Expand to New Markets",
    description: "Enter new geographic markets to diversify revenue and reduce risk.",
    futureImplications: "Market expansion will create new revenue streams and reduce dependence on single markets.",
    type: "expand",
    relatedForces: ["econ", "political", "environmental"],
    outcomes: {
      profitability: 5,
      innovation: 10,
      adaptability: 25,
      stakeholderSatisfaction: 8,
    },
  },
  {
    id: "talent-investment",
    title: "Invest in Talent Development",
    description: "Build internal capabilities through training and hiring top talent.",
    futureImplications: "Investing in talent will create a skilled workforce capable of driving innovation and growth.",
    type: "partner",
    relatedForces: ["social", "tech"],
    outcomes: {
      profitability: -12,
      innovation: 18,
      adaptability: 12,
      stakeholderSatisfaction: 22,
    },
  },
  {
    id: "sustainability-initiative",
    title: "Launch Sustainability Initiative",
    description: "Implement green practices and carbon-neutral operations.",
    futureImplications: "Sustainability initiatives will improve brand reputation and meet growing ESG requirements.",
    type: "optimize",
    relatedForces: ["environmental", "social"],
    outcomes: {
      profitability: -5,
      innovation: 8,
      adaptability: 15,
      stakeholderSatisfaction: 18,
    },
  },
  {
    id: "strategic-partnership",
    title: "Form Strategic Partnership",
    description: "Partner with industry leaders to combine strengths and capabilities.",
    futureImplications:
      "Strategic partnerships will create synergies and accelerate market entry and product development.",
    type: "partner",
    relatedForces: ["tech", "econ", "social"],
    outcomes: {
      profitability: 8,
      innovation: 12,
      adaptability: 18,
      stakeholderSatisfaction: 16,
    },
  },
]

const INITIAL_METRICS = {
  profitability: 50,
  innovation: 50,
  adaptability: 50,
  stakeholderSatisfaction: 50,
}

const SHOCK_EVENTS: ShockEvent[] = [
  {
    id: "market-crash",
    title: "Market Volatility Spike",
    description: "Unexpected market downturn affects investor confidence and revenue streams.",
    impact: {
      profitability: -15,
      innovation: 0,
      adaptability: 10,
      stakeholderSatisfaction: -10,
    },
    round: 0,
  },
  {
    id: "tech-breakthrough",
    title: "Breakthrough Technology Emerges",
    description: "A new technology disrupts the market, creating both opportunities and threats.",
    impact: {
      profitability: 5,
      innovation: 20,
      adaptability: 15,
      stakeholderSatisfaction: 5,
    },
    round: 0,
  },
  {
    id: "regulatory-change",
    title: "Major Regulatory Change",
    description: "New regulations require significant operational adjustments.",
    impact: {
      profitability: -10,
      innovation: -5,
      adaptability: -15,
      stakeholderSatisfaction: -10,
    },
    round: 0,
  },
  {
    id: "talent-shortage",
    title: "Talent Shortage Crisis",
    description: "Key skills become scarce in the market, affecting hiring and retention.",
    impact: {
      profitability: -5,
      innovation: -10,
      adaptability: 5,
      stakeholderSatisfaction: -15,
    },
    round: 0,
  },
  {
    id: "partnership-opportunity",
    title: "Strategic Partnership Opportunity",
    description: "A major player offers a collaboration that could accelerate growth.",
    impact: {
      profitability: 10,
      innovation: 15,
      adaptability: 10,
      stakeholderSatisfaction: 15,
    },
    round: 0,
  },
  {
    id: "supply-chain-disruption",
    title: "Supply Chain Disruption",
    description: "Global supply chain issues impact production and delivery timelines.",
    impact: {
      profitability: -20,
      innovation: 0,
      adaptability: 15,
      stakeholderSatisfaction: -15,
    },
    round: 0,
  },
]

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = usePersistentState<GameState>("strategic-thinking:game", {
    round: 1,
    phase: "scan",
    forces: INITIAL_FORCES,
    selectedForces: [],
    metrics: INITIAL_METRICS,
    complexityScore: 0,
    strategicAwarenessScore: 0,
    difficultyLevel: 1,
  })

  const selectForce = useCallback((forceId: string) => {
    setGameState((prev) => {
      const updatedForces = prev.forces.map((f) => (f.id === forceId ? { ...f, selected: !f.selected } : f))
      const selectedForces = updatedForces.filter((f) => f.selected)
      return {
        ...prev,
        forces: updatedForces,
        selectedForces,
        strategicAwarenessScore: selectedForces.length * 20,
      }
    })
  }, [])

  const selectSubFactor = useCallback((forceId: string, subFactorId: string) => {
    setGameState((prev) => {
      const updatedForces = prev.forces.map((f) => {
        if (f.id === forceId) {
          return {
            ...f,
            subFactors: f.subFactors.map((sf) => (sf.id === subFactorId ? { ...sf, selected: !sf.selected } : sf)),
          }
        }
        return f
      })

      const selectedForces = updatedForces.filter((f) => f.selected)
      return {
        ...prev,
        forces: updatedForces,
        selectedForces,
      }
    })
  }, [])

  const setForceComplexity = useCallback((forceId: string, complexity: ComplexityLevel) => {
    setGameState((prev) => ({
      ...prev,
      selectedForces: prev.selectedForces.map((f) => (f.id === forceId ? { ...f, complexity } : f)),
      forces: prev.forces.map((f) => (f.id === forceId ? { ...f, complexity } : f)),
    }))
  }, [])

  const makeDecision = useCallback((decision: Decision) => {
    setGameState((prev) => {
      const newMetrics = {
        profitability: Math.max(0, Math.min(100, prev.metrics.profitability + decision.outcomes.profitability)),
        innovation: Math.max(0, Math.min(100, prev.metrics.innovation + decision.outcomes.innovation)),
        adaptability: Math.max(0, Math.min(100, prev.metrics.adaptability + decision.outcomes.adaptability)),
        stakeholderSatisfaction: Math.max(
          0,
          Math.min(100, prev.metrics.stakeholderSatisfaction + decision.outcomes.stakeholderSatisfaction),
        ),
      }

      const complexityBonus = prev.selectedForces.filter((f) => f.complexity === "Complex").length * 10
      return {
        ...prev,
        selectedDecision: decision,
        metrics: newMetrics,
        complexityScore: prev.complexityScore + complexityBonus,
      }
    })
  }, [])

  const triggerShockEvent = useCallback(() => {
    setGameState((prev) => {
      const shockChance = 0.4 * prev.difficultyLevel
      if (Math.random() > shockChance) {
        return prev
      }

      const randomEvent = SHOCK_EVENTS[Math.floor(Math.random() * SHOCK_EVENTS.length)]
      const shockEvent: ShockEvent = {
        ...randomEvent,
        round: prev.round,
      }

      const newMetrics = {
        profitability: Math.max(0, Math.min(100, prev.metrics.profitability + shockEvent.impact.profitability)),
        innovation: Math.max(0, Math.min(100, prev.metrics.innovation + shockEvent.impact.innovation)),
        adaptability: Math.max(0, Math.min(100, prev.metrics.adaptability + shockEvent.impact.adaptability)),
        stakeholderSatisfaction: Math.max(
          0,
          Math.min(100, prev.metrics.stakeholderSatisfaction + shockEvent.impact.stakeholderSatisfaction),
        ),
      }

      return {
        ...prev,
        shockEvent,
        metrics: newMetrics,
        difficultyLevel: Math.min(3, prev.difficultyLevel + 0.1),
      }
    })
  }, [])

  const nextPhase = useCallback(() => {
    setGameState((prev) => {
      const phases: Array<GameState["phase"]> = ["scan", "complexity", "decision", "reflection"]
      const currentIndex = phases.indexOf(prev.phase)
      const nextIndex = (currentIndex + 1) % phases.length

      if (nextIndex === 0) {
        return {
          ...prev,
          round: prev.round + 1,
          phase: phases[nextIndex],
          selectedForces: [],
          selectedDecision: undefined,
          shockEvent: undefined,
          forces: INITIAL_FORCES,
        }
      }

      return {
        ...prev,
        phase: phases[nextIndex],
      }
    })
  }, [])

  const resetGame = useCallback(() => {
    clearResult("strategic-thinking")
    setGameState({
      round: 1,
      phase: "scan",
      forces: INITIAL_FORCES,
      selectedForces: [],
      metrics: INITIAL_METRICS,
      complexityScore: 0,
      strategicAwarenessScore: 0,
      difficultyLevel: 1,
    })
  }, [])

  return (
    <GameContext.Provider
      value={{
        gameState,
        selectForce,
        selectSubFactor,
        setForceComplexity,
        makeDecision,
        nextPhase,
        resetGame,
        triggerShockEvent,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error("useGame must be used within GameProvider")
  }
  return context
}
