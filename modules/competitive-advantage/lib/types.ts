// Data models for the assessment framework

export interface Question {
  id: string
  framework: "RBV" | "DC" | "CAS"
  indicator: string
  question: string
  description: string
  scale: number // 1-5 scale
}

export interface AssessmentResponse {
  questionId: string
  score: number
  notes?: string
}

export interface AssessmentData {
  responses: Record<string, number>
  completedAt?: Date
}

export interface FrameworkScore {
  framework: "RBV" | "DC" | "CAS"
  score: number
  maxScore: number
  percentage: number
}

export const ASSESSMENT_QUESTIONS: Question[] = [
  // Resource-Based View (RBV)
  {
    id: "rbv-1",
    framework: "RBV",
    indicator: "Valuable Resources",
    question:
      "Does Quantum Logistics possess resources that enable it to implement strategies that competitors cannot?",
    description:
      "Assess whether the company has valuable resources (technology, brand, talent, infrastructure) that create competitive advantage.",
    scale: 5,
  },
  {
    id: "rbv-2",
    framework: "RBV",
    indicator: "Rare Resources",
    question: "Are Quantum Logistics' key resources rare and difficult for competitors to obtain?",
    description: "Evaluate the rarity of resources - how many competitors have similar capabilities?",
    scale: 5,
  },
  {
    id: "rbv-3",
    framework: "RBV",
    indicator: "Inimitable Resources",
    question: "How difficult would it be for competitors to imitate Quantum Logistics' resources?",
    description: "Assess barriers to imitation including complexity, causal ambiguity, and social complexity.",
    scale: 5,
  },
  {
    id: "rbv-4",
    framework: "RBV",
    indicator: "Organized Resources",
    question: "Is Quantum Logistics organized to capture value from its resources?",
    description: "Evaluate organizational structure, processes, and systems that enable resource utilization.",
    scale: 5,
  },

  // Dynamic Capabilities (DC)
  {
    id: "dc-1",
    framework: "DC",
    indicator: "Sensing Capability",
    question: "How effectively does Quantum Logistics sense and identify market opportunities and threats?",
    description: "Assess the company's ability to scan, search, and interpret market signals.",
    scale: 5,
  },
  {
    id: "dc-2",
    framework: "DC",
    indicator: "Seizing Capability",
    question: "How quickly can Quantum Logistics mobilize resources to seize identified opportunities?",
    description: "Evaluate decision-making speed, resource allocation, and opportunity capture mechanisms.",
    scale: 5,
  },
  {
    id: "dc-3",
    framework: "DC",
    indicator: "Transforming Capability",
    question: "How effectively does Quantum Logistics transform and reconfigure its resource base?",
    description: "Assess organizational agility, change management, and capability evolution.",
    scale: 5,
  },
  {
    id: "dc-4",
    framework: "DC",
    indicator: "Innovation Capability",
    question: "How strong is Quantum Logistics' ability to innovate and develop new capabilities?",
    description: "Evaluate R&D effectiveness, learning systems, and innovation culture.",
    scale: 5,
  },

  // Complex Adaptive Systems (CAS)
  {
    id: "cas-1",
    framework: "CAS",
    indicator: "System Coherence",
    question: "How coherent and aligned are Quantum Logistics' strategy, structure, and culture?",
    description: "Assess internal alignment and integration across organizational systems.",
    scale: 5,
  },
  {
    id: "cas-2",
    framework: "CAS",
    indicator: "Learning & Adaptation",
    question: "How effectively does Quantum Logistics learn from experience and adapt?",
    description: "Evaluate feedback loops, learning mechanisms, and adaptive capacity.",
    scale: 5,
  },
  {
    id: "cas-3",
    framework: "CAS",
    indicator: "TOWS Analysis",
    question: "How well does Quantum Logistics balance Threats, Opportunities, Weaknesses, and Strengths?",
    description: "Assess strategic positioning and response to external and internal factors.",
    scale: 5,
  },
  {
    id: "cas-4",
    framework: "CAS",
    indicator: "Management Focus",
    question: "How focused and committed is management to competitive advantage?",
    description: "Evaluate leadership commitment, strategic clarity, and execution focus.",
    scale: 5,
  },
]
