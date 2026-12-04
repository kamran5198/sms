import type { Decision } from "./game-context"

export const ALL_DECISIONS: Decision[] = [
  {
    id: "invest-ai",
    title: "Invest in AI Features",
    description: "Develop advanced AI-powered supplier management features to stay ahead of competition.",
    futureImplications:
      "Positions SoftNexus as an innovation leader, attracts premium customers, but requires sustained R&D investment.",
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
    futureImplications: "Accelerates time-to-market and builds ecosystem relationships, but may dilute brand identity.",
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
    futureImplications:
      "Reduces risk of regulatory penalties, but competitors may capture market share during the wait.",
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
    futureImplications: "Improves short-term profitability but may compromise quality and employee morale long-term.",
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
    futureImplications:
      "Opens new revenue streams and strengthens market position, but increases operational complexity.",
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
      "Builds trust with customers and regulators, reduces legal risk, but increases operational overhead.",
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
    futureImplications:
      "Diversifies revenue and reduces dependency on single market, but requires localization and new partnerships.",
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
    futureImplications:
      "Creates competitive advantage through skilled workforce, improves retention, but requires sustained investment.",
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
    futureImplications:
      "Attracts ESG-conscious investors and customers, aligns with regulations, but increases operational costs.",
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
      "Combines complementary strengths and accelerates growth, but requires shared decision-making and alignment.",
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
