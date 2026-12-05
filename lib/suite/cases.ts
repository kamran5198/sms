import type { ModuleId } from "./modules"

/*
  One-page teaching cases. All companies, people and figures are fictional
  and written for classroom use; any resemblance to real firms is coincidental.
*/

export interface CaseExhibit {
  title: string
  columns: string[]
  rows: (string | number)[][]
  note?: string
}

export interface CaseStudy {
  id: string
  tool: string
  module: ModuleId
  /** Where "Open the simulator" goes */
  href: string
  title: string
  company: string
  sector: string
  setting: string
  hook: string
  body: string[]
  exhibits: CaseExhibit[]
  tasks: string[]
  /** Can the exhibit data be loaded straight into the simulator? */
  loadable?: boolean
  /** Other cases that continue the same story */
  related?: string[]
}

export const CASES: CaseStudy[] = [
  {
    id: "vision-mission",
    tool: "Vision & Mission",
    module: "vision-compass",
    href: "/sim/vision-compass",
    title: "A statement nobody remembers",
    company: "Kohsar Springs",
    sector: "Bottled mineral water",
    setting: "Abbottabad, Khyber Pakhtunkhwa",
    hook: "Twenty years of growth, and not one manager can recite the company's purpose.",
    body: [
      "Kohsar Springs bottles mineral water from two springs in the Galyat hills and sells it across northern Pakistan. Revenue has grown for twenty years, mostly through distributors in Rawalpindi, Islamabad and Peshawar. Last year a national rival entered with lower prices, and Kohsar's share in its home market slipped from 31% to 24%.",
      "The new CEO, Sana Durrani, ran a workshop with her twelve senior managers. When she asked them to write down the company's mission, she got twelve different answers. The framed statements in the head office have not changed since 2006.",
      "Sana wants a vision and mission that tell staff, distributors and investors what Kohsar stands for, who it serves and where it is going, before she commits to a new three-year plan.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: The current statements (framed in reception since 2006)",
        columns: ["Statement", "Text"],
        rows: [
          ["Vision", "To be a leading water company."],
          ["Mission", "We provide quality water to our valued customers and aim for growth and excellence in everything we do."],
        ],
      },
      {
        title: "Exhibit 2: What managers told Sana",
        columns: ["Theme", "Comment"],
        rows: [
          ["Customers", "Families, offices and hotels across the north"],
          ["Edge", "Natural spring source, glass bottles for hotels"],
          ["Values", "Purity, protecting the springs, fair dealing with distributors"],
          ["Ambition", "Become the most trusted natural water brand in Pakistan"],
        ],
      },
    ],
    tasks: [
      "Load the current statements into the Compass and diagnose them. Which vision traits and mission components are missing?",
      "Use the Build tab and Exhibit 2 to draft a new vision (one sentence) and mission (under 60 words).",
      "Run the AI critique on your draft. Where do you disagree with it, and why?",
    ],
    loadable: true,
  },
  {
    id: "pestle",
    tool: "PESTLE",
    module: "pestle",
    href: "/sim/pestle",
    title: "Riding into a moving market",
    company: "RahGo",
    sector: "Ride-hailing and delivery app",
    setting: "Karachi, Sindh",
    hook: "RahGo wants to enter three new cities. The forces outside its control may decide whether it should.",
    body: [
      "RahGo is a Karachi ride-hailing and parcel-delivery app with 18,000 active drivers, most of them on motorbikes. It plans to expand to Hyderabad, Multan and Faisalabad next year and needs to raise PKR 2.5 billion to do it.",
      "Investors have asked the founders, Bilal and Hira Qureshi, for a clear view of the macro-environment before they commit. Fuel prices, digital payment rules, rider safety, data protection and the city's heat waves have all made headlines in the past year.",
      "Your job is to scan the environment the way the investment committee will: factor by factor, with risk, impact and timeframe, and then decide whether the environment supports growth.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Signals collected by RahGo's strategy team",
        columns: ["Dimension", "Signal"],
        rows: [
          ["Political", "Provincial transport authority drafting a licensing regime for app-based riders"],
          ["Economic", "Petrol price swings of 20% within a quarter; high interest rates on vehicle loans"],
          ["Social", "Young, mobile-first population; rising demand for women-only rides"],
          ["Technological", "QR and instant digital payments growing fast; cheaper electric motorbikes arriving"],
          ["Legal", "Personal data protection bill with penalties for data breaches"],
          ["Environmental", "Record summer heat waves reduce afternoon ride demand and rider safety"],
        ],
      },
    ],
    tasks: [
      "Click Load case data, then edit and add factors. Which dimension carries the most risk?",
      "Is the opportunity balance strong enough to justify expansion now? Defend your answer.",
      "Generate the AI brief and pick the two actions you would put in front of investors.",
    ],
    loadable: true,
  },
  {
    id: "five-c",
    tool: "5C Situation Analysis",
    module: "five-c",
    href: "/sim/five-c",
    title: "Zaiqa Foods: which kitchen to cook for next?",
    company: "Zaiqa Foods",
    sector: "Spices and ready-to-cook foods",
    setting: "Lahore, Punjab",
    hook: "A 35-year-old spice brand has budget for one big marketing move. Three teams each swear theirs is the one.",
    body: [
      "Zaiqa Foods sells spice mixes through 140 distributors and thousands of corner shops across Punjab. Growth has slowed to 4% a year. CEO Farah Siddiqui has PKR 400 million to back one growth move next year, and three teams have pitched.",
      "The digital team wants meal kits for busy urban families, sold through quick-commerce apps. The export team wants ready-to-cook pastes for Pakistani families in the UK and the Gulf. The trade marketing team wants a premium organic spice line for supermarkets.",
      "Farah has asked for a 5C situation analysis before she decides. The evidence below came from customer surveys, distributor interviews, the factory and the market. Not all of it points the same way.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: The three options",
        columns: ["Option", "What it means", "Year-1 revenue potential (PKR m)", "Investment (PKR m)"],
        rows: [
          ["A", "Meal kits for urban working families via quick-commerce apps", 900, 250],
          ["B", "Ready-to-cook pastes for UK and Gulf diaspora via importers", 1200, 400],
          ["C", "Premium organic spice line in supermarkets", 500, 120],
        ],
      },
      {
        title: "Exhibit 2: Evidence gathered for the 5C analysis",
        columns: ["C", "Finding", "Source"],
        rows: [
          ["Customers", "58% of surveyed working mothers in Lahore and Karachi start cooking after 7pm and want meals ready in under 30 minutes", "Survey of 600 households"],
          ["Customers", "Two UK grocers sold out a trial batch of Zaiqa nihari paste in three weeks; reviews praise the 'taste of home'", "Importer sales report"],
          ["Customers", "Premium spices are bought mostly by the top 10% of households, who already favour imported organic brands", "Retail audit"],
          ["Customers", "Shoppers distrust 'no preservatives' claims unless a lab-tested label is shown", "Focus groups"],
          ["Context", "Food inflation is squeezing middle-income budgets; families trade down on discretionary food", "Central bank and household data"],
          ["Context", "A weaker rupee makes Pakistani food exports more price-competitive abroad", "Exchange-rate trend"],
          ["Context", "Quick-commerce apps expanded from 3 to 8 cities in two years", "Industry press"],
          ["Context", "UK checks on spice contamination are strict; several Pakistani consignments were rejected last year", "Trade body note"],
          ["Company", "35-year brand with 22% share of spice mixes in Punjab general trade", "Retail panel data"],
          ["Company", "Factory has 40% spare capacity and HACCP, but not the BRC certificate UK supermarkets require", "Operations review"],
          ["Company", "No cold-chain experience; meal kits need chilled ingredients", "Operations review"],
          ["Company", "Strong general-trade sales force; digital marketing team of three people", "HR records"],
          ["Collaborators", "140 loyal distributors cover general trade but not supermarkets or apps", "Distributor interviews"],
          ["Collaborators", "Quick-commerce apps charge 18-25% commission and push for discounts", "App term sheets"],
          ["Collaborators", "A UK importer offers access to 300 ethnic grocers, once Zaiqa has BRC certification", "Importer letter"],
          ["Collaborators", "Supermarket chains ask for listing fees and 60-day payment terms", "Trade terms"],
          ["Competitors", "Market leader Masala House (38% share) has sold pastes in the UK for eight years", "Retail audit"],
          ["Competitors", "Start-up DinnerBox raised venture funding and is discounting meal kits heavily in Karachi", "Press reports"],
          ["Competitors", "Imported organic brands dominate the premium shelf", "Store checks"],
          ["Competitors", "Supermarket private labels undercut branded spices by 20%", "Store checks"],
        ],
        note: "Load the case to place each finding in the simulator. You decide importance, confidence and whether it helps or hurts each option.",
      },
    ],
    tasks: [
      "Load the case, then rate every finding's importance and confidence and tag its effect on options A, B and C.",
      "Add at least one finding of your own under the C you think is weakest in the evidence.",
      "Rate the favourability of each C, choose an option and run the launch simulation. Would you change your choice after seeing the range of outcomes?",
      "Write a one-paragraph recommendation to Farah, naming the one risk she must manage first.",
    ],
    loadable: true,
  },
  {
    id: "competitive-advantage",
    tool: "RBV, Dynamic Capabilities and CAS",
    module: "competitive-advantage",
    href: "/sim/competitive-advantage",
    title: "Quantum Logistics: fast, but for how long?",
    company: "Quantum Logistics",
    sector: "Third-party logistics",
    setting: "Lahore and Karachi",
    hook: "Quantum won on speed. Now every competitor promises next-day delivery.",
    body: [
      "Quantum Logistics runs warehouses in Lahore and Karachi and a fleet of 420 trucks serving e-commerce sellers and FMCG companies. Its route-optimisation software, built in-house in 2019, let it promise next-day delivery between the two cities before anyone else.",
      "Five years on, two venture-backed rivals offer the same promise at a lower price. Quantum still has the best on-time record (96%) and long contracts with three large FMCG clients, but staff turnover in its tech team is 30% a year and its software has not had a major upgrade since 2022.",
      "The board asks one question: are Quantum's advantages rare and hard to copy, can the company renew them, and can it adapt when the market shifts?",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Quantum at a glance",
        columns: ["Indicator", "Quantum", "Best rival"],
        rows: [
          ["On-time delivery", "96%", "91%"],
          ["Price per parcel (PKR)", "210", "175"],
          ["Tech team turnover", "30%", "18%"],
          ["Years since last software overhaul", "3", "1"],
          ["Clients on 3-year contracts", "3", "0"],
        ],
      },
    ],
    tasks: [
      "Answer the 12-indicator assessment as Quantum's board would, using the exhibit as evidence.",
      "Which lens (RBV, Dynamic Capabilities or CAS) scores lowest, and what does that predict?",
      "Propose one initiative that would renew Quantum's advantage within 12 months.",
    ],
  },
  {
    id: "value-chain",
    tool: "Value Chain",
    module: "value-chain",
    href: "/sim/value-chain",
    title: "EcoRide Bikes: margin or momentum?",
    company: "EcoRide Bikes",
    sector: "Electric bicycles",
    setting: "Assembly plant and online store",
    hook: "You have twelve quarters and a fixed budget. Every rupee you put in one activity is a rupee you cannot put in another.",
    body: [
      "EcoRide Bikes assembles electric bicycles from imported motors and locally made frames. It sells online and through 40 dealer showrooms. Profit margin is 15% and the company holds $500K in cash, but customer satisfaction is only average and a new rival has launched a cheaper model.",
      "As CEO you decide, each quarter, how much to invest across Porter's nine value chain activities: inbound logistics, operations, outbound logistics, marketing and sales, and service, supported by firm infrastructure, HR, technology and procurement. Market events will test your choices.",
      "Cost cuts raise margin quickly but can erode capability. Investment in support activities is slow to pay back but lifts every primary activity.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Starting position",
        columns: ["KPI", "Quarter 1"],
        rows: [
          ["Profit margin", "15%"],
          ["Efficiency", "60"],
          ["Customer satisfaction", "70"],
          ["Employee morale", "65"],
          ["Innovation index", "50"],
          ["Cash reserves", "$500K"],
        ],
      },
    ],
    tasks: [
      "Before you start, write down the two activities you think create most of EcoRide's value.",
      "Play all 12 quarters. Which activity did you under-invest in, and what did it cost you?",
      "Use the AI advice to name one linkage between activities you would exploit next year.",
    ],
  },
  {
    id: "strategic-thinking",
    tool: "Strategic Thinking",
    module: "strategic-thinking",
    href: "/sim/strategic-thinking",
    title: "SoftNexus and the shock no one modelled",
    company: "SoftNexus",
    sector: "AI supplier-management software",
    setting: "Islamabad, serving clients in the Gulf and UK",
    hook: "A profitable software house, one big client, and a world that will not sit still.",
    body: [
      "SoftNexus sells AI-powered supplier-management software to manufacturers and retailers. 40% of revenue comes from one Gulf conglomerate. Profitability is strong, but innovation has stalled and the best engineers keep leaving for remote jobs abroad.",
      "Each round you scan the environment, judge how complex each force is, choose a strategic decision and then face a shock you did not choose. The simulator tracks profitability, innovation, adaptability and stakeholder satisfaction.",
      "Strategists who win here keep the four metrics in balance. Pushing one to the top usually drags another to the bottom.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Forces on the CEO's radar",
        columns: ["Force", "Why it matters"],
        rows: [
          ["Generative AI coding tools", "Halves build time for rivals who adopt early"],
          ["Client concentration", "One contract is 40% of revenue"],
          ["Talent flight", "Remote jobs pay 3x local salaries"],
          ["Data residency rules", "Gulf clients want data hosted in-country"],
        ],
      },
    ],
    tasks: [
      "Play at least two rounds. Which force did you rate as most complex, and were you right?",
      "After the shock, which metric fell most? What would you do differently?",
      "Download each round's PDF and compare how your balance score moved.",
    ],
  },
  {
    id: "swot",
    tool: "SWOT",
    module: "matrix-lab",
    href: "/sim/matrix-lab",
    title: "Chai Junction: twelve cafés, one crossroads",
    company: "Chai Junction",
    sector: "Café chain",
    setting: "Lahore and Islamabad",
    hook: "Customers love the chai. Investors want to know if the business can travel.",
    body: [
      "Chai Junction runs twelve cafés serving doodh patti, karak chai and paratha rolls to students and office workers. Average ticket size is PKR 650 and stores break even within 14 months. A food-delivery app now brings 30% of orders.",
      "The founders want to open 25 more cafés, including Karachi, and are talking to a private equity fund. The fund has asked for a crisp SWOT before its first meeting.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Notes from the founders' offsite",
        columns: ["Quadrant", "Point"],
        rows: [
          ["Strength", "Signature chai recipe and loyal student following"],
          ["Strength", "Fast payback: stores break even in 14 months"],
          ["Weakness", "Recipes depend on two head chefs; no written standards"],
          ["Weakness", "Thin management layer for a 37-store chain"],
          ["Opportunity", "Delivery apps and office catering contracts"],
          ["Opportunity", "Packaged chai for supermarkets"],
          ["Threat", "Milk and sugar price inflation"],
          ["Threat", "International coffee chains targeting the same students"],
        ],
      },
    ],
    tasks: [
      "Load the case, then add at least one point of your own to each quadrant.",
      "Which weakness would worry the fund most? Why?",
      "Save the SWOT: it feeds your IFE, EFE and QSPM work in the Matrix Lab.",
    ],
    loadable: true,
  },
  {
    id: "ife",
    tool: "IFE Matrix",
    module: "matrix-lab",
    href: "/sim/matrix-lab/ife",
    title: "Meher Textiles: what is inside the mill?",
    company: "Meher Textiles",
    sector: "Home-textile exports",
    setting: "Faisalabad, Punjab",
    hook: "A respected exporter with modern certificates and ageing looms.",
    body: [
      "Meher Textiles makes bed linen and towels for European and American retailers. It employs 2,400 people and is fully integrated from spinning to stitching. Three buyers account for 60% of sales.",
      "The family's second generation, led by Omar Meher, is preparing a five-year strategy. Before looking outside, Omar wants an honest score of the company's internal position. The management team rated each factor below.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Internal factors (weights sum to 1.00)",
        columns: ["Type", "Factor", "Weight", "Rating (1-4)"],
        rows: [
          ["Strength", "Vertical integration, spinning to stitching", 0.14, 4],
          ["Strength", "12-year relationships with EU retail buyers", 0.12, 4],
          ["Strength", "OEKO-TEX and GOTS certifications", 0.1, 4],
          ["Strength", "In-house design studio", 0.08, 3],
          ["Strength", "Solar captive power covers 35% of demand", 0.06, 3],
          ["Weakness", "Three buyers make up 60% of revenue", 0.14, 1],
          ["Weakness", "Weaving looms average 14 years old", 0.12, 1],
          ["Weakness", "No own brand or digital presence", 0.08, 2],
          ["Weakness", "Slow receivables, heavy working capital", 0.1, 2],
          ["Weakness", "Patchy ERP and management data", 0.06, 2],
        ],
        note: "Ratings: 4 major strength, 3 minor strength, 2 minor weakness, 1 major weakness.",
      },
    ],
    tasks: [
      "Load the factors and check the total weighted score. Is Meher above or below 2.50?",
      "Which single factor moves the total most if improved? Test it by changing one rating.",
      "Continue the story in the EFE, CPM and QSPM cases.",
    ],
    loadable: true,
    related: ["efe", "cpm", "qspm"],
  },
  {
    id: "efe",
    tool: "EFE Matrix",
    module: "matrix-lab",
    href: "/sim/matrix-lab/efe",
    title: "Meher Textiles: the world outside the mill",
    company: "Meher Textiles",
    sector: "Home-textile exports",
    setting: "Faisalabad, Punjab",
    hook: "Buyers are leaving China. Energy costs are punishing. Is Meher responding?",
    body: [
      "Global buyers are spreading orders beyond China, and Pakistan's preferential access to the EU has been extended. At the same time, industrial energy tariffs are among the highest in the region, and Bangladesh and India are competing hard on price.",
      "Omar Meher asked the export team how well the company's current strategy responds to each external factor. Their ratings show how well Meher is acting on each one, not how important it is.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: External factors (weights sum to 1.00)",
        columns: ["Type", "Factor", "Weight", "Response rating (1-4)"],
        rows: [
          ["Opportunity", "EU GSP+ preferential access extended", 0.14, 3],
          ["Opportunity", "Buyers diversifying away from China (China+1)", 0.12, 3],
          ["Opportunity", "Online home-décor demand in the Gulf", 0.08, 1],
          ["Opportunity", "Demand for sustainable and recycled cotton", 0.1, 2],
          ["Opportunity", "Export refinance scheme at concessional rates", 0.06, 3],
          ["Threat", "Industrial energy tariffs among the highest in the region", 0.14, 2],
          ["Threat", "Price competition from Bangladesh and India", 0.12, 2],
          ["Threat", "EU due-diligence and carbon-reporting rules", 0.1, 2],
          ["Threat", "Cotton crop failures and raw-material volatility", 0.08, 1],
          ["Threat", "Exchange-rate volatility", 0.06, 2],
        ],
        note: "Ratings: 4 superior response, 3 above average, 2 average, 1 poor.",
      },
    ],
    tasks: [
      "Load the factors. What does the total weighted score say about Meher's response?",
      "Which opportunity is Meher ignoring? What would it take to respond?",
      "Compare with your IFE result: does the IE matrix suggest grow, hold or harvest?",
    ],
    loadable: true,
    related: ["ife", "cpm", "qspm"],
  },
  {
    id: "cpm",
    tool: "Competitive Profile Matrix",
    module: "matrix-lab",
    href: "/sim/matrix-lab/cpm",
    title: "Meher Textiles against Chenab Home and Ravi Linens",
    company: "Meher Textiles",
    sector: "Home-textile exports",
    setting: "Faisalabad, Punjab",
    hook: "Meher thinks it is the best mill in Faisalabad. The buyers' scorecards say otherwise.",
    body: [
      "Two rivals bid for the same European orders. Chenab Home is the low-cost volume player. Ravi Linens is smaller, design-led and already sells online to boutique retailers.",
      "A buying agent shared her scorecard of the three mills on the factors her clients care about most. Omar Meher was surprised that his company did not come first.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Critical success factors and ratings (1-4)",
        columns: ["Critical success factor", "Weight", "Meher", "Chenab Home", "Ravi Linens"],
        rows: [
          ["Product quality", 0.2, 4, 3, 3],
          ["Price competitiveness", 0.2, 2, 4, 3],
          ["Delivery reliability", 0.15, 3, 3, 4],
          ["Sustainability certification", 0.15, 4, 2, 3],
          ["Design and innovation", 0.1, 3, 2, 4],
          ["Buyer relationships", 0.1, 4, 3, 2],
          ["Digital and e-commerce capability", 0.1, 1, 2, 3],
        ],
      },
    ],
    tasks: [
      "Load the scorecard. Who leads, and by how much?",
      "Find the factor with the largest gap between Meher and the leader.",
      "Which one change would let Meher overtake the leader? Test it.",
    ],
    loadable: true,
    related: ["ife", "efe", "qspm"],
  },
  {
    id: "bcg",
    tool: "BCG Matrix",
    module: "matrix-lab",
    href: "/sim/matrix-lab/bcg",
    title: "Indus Consumer Group: five businesses, one budget",
    company: "Indus Consumer Group",
    sector: "Packaged food and beverages",
    setting: "Head office in Lahore",
    hook: "The board can fund only two growth bets next year. Which units earn the cash, and which consume it?",
    body: [
      "Indus Consumer Group owns five businesses. Dairy is the oldest and largest. Snacks has grown fast for three years. Plant-based drinks and frozen foods are recent launches, and bottled water was acquired in a deal many now regret.",
      "The CFO wants a portfolio view before budget season: which units generate cash, which deserve investment, and which should be fixed or sold.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Business units",
        columns: ["Unit", "Market share %", "Market growth %", "Revenue (PKR m)"],
        rows: [
          ["Dairy (UHT milk)", 34, 4, 42000],
          ["Snacks", 28, 14, 18000],
          ["Frozen foods", 12, 16, 5200],
          ["Plant-based drinks", 6, 22, 2500],
          ["Bottled water", 9, 3, 3800],
        ],
        note: "The simulator uses 15% share and 10% growth as its dividing lines.",
      },
    ],
    tasks: [
      "Load the portfolio. Which unit is the cash cow funding the rest?",
      "Choose the two question marks or stars you would fund, and say why.",
      "What would you do with bottled water: fix, harvest or divest?",
    ],
    loadable: true,
  },
  {
    id: "space",
    tool: "SPACE Matrix",
    module: "matrix-lab",
    href: "/sim/matrix-lab/space",
    title: "Saffar EV: attack or dig in?",
    company: "Saffar EV",
    sector: "Electric two-wheelers",
    setting: "Lahore, Punjab",
    hook: "Sales are doubling. The balance sheet is stretched. The policy environment changes every budget.",
    body: [
      "Saffar EV assembles electric motorbikes and sells 14,000 a year. The industry is growing quickly and government incentives help, but those incentives have been changed twice in three years. Saffar's battery-swap network is the largest in Lahore, though debt has risen to fund it.",
      "The board must decide whether to expand aggressively into Karachi or consolidate. The strategy team averaged its scores for the four SPACE dimensions.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: SPACE dimension scores (averages of sub-factors)",
        columns: ["Dimension", "Sub-factors considered", "Average score"],
        rows: [
          ["Financial strength (FS)", "Leverage, cash flow, working capital", 3],
          ["Competitive advantage (CA)", "Swap network, brand, product quality", -2],
          ["Industry strength (IS)", "Growth potential, profit potential, ease of entry", 5],
          ["Environmental stability (ES)", "Policy changes, demand variability, price range", -4],
        ],
        note: "FS and IS run from +1 (worst) to +6 (best). CA and ES run from -1 (best) to -6 (worst).",
      },
    ],
    tasks: [
      "Load the scores. Which quadrant does the vector point to?",
      "What does that posture imply for the Karachi expansion?",
      "Which single score would have to change for the posture to become aggressive?",
    ],
    loadable: true,
  },
  {
    id: "qspm",
    tool: "QSPM",
    module: "matrix-lab",
    href: "/sim/matrix-lab/qspm",
    title: "Meher Textiles: brand or looms?",
    company: "Meher Textiles",
    sector: "Home-textile exports",
    setting: "Faisalabad, Punjab",
    hook: "Two good ideas and money for one.",
    body: [
      "After the IFE, EFE and CPM work, Omar Meher has two strategies on the table. Strategy A: launch an own-brand online home-décor store for Gulf customers. Strategy B: invest in modern looms and a recycled-cotton line for existing European buyers.",
      "The board asked for a Quantitative Strategic Planning Matrix: each key factor weighted as before, and each strategy given an attractiveness score from 1 (not attractive) to 4 (highly attractive) for that factor.",
    ],
    exhibits: [
      {
        title: "Exhibit 1: Key factors and attractiveness scores",
        columns: ["Type", "Key factor", "Weight", "A: Gulf D2C brand", "B: Looms and recycled cotton"],
        rows: [
          ["Strength", "Vertical integration", 0.14, 2, 4],
          ["Strength", "Long-standing EU buyers", 0.12, 1, 4],
          ["Weakness", "No own brand or digital presence", 0.08, 1, 3],
          ["Weakness", "Ageing looms", 0.12, 2, 4],
          ["Opportunity", "Buyers diversifying away from China", 0.12, 2, 4],
          ["Opportunity", "Online home-décor demand in the Gulf", 0.08, 4, 1],
          ["Opportunity", "Demand for sustainable cotton", 0.1, 2, 4],
          ["Threat", "High industrial energy tariffs", 0.14, 3, 2],
        ],
      },
    ],
    tasks: [
      "Load the matrix. Which strategy has the higher total attractiveness score?",
      "Is the gap large enough to be decisive? What would change your mind?",
      "Write the one-paragraph recommendation you would give the Meher board.",
    ],
    loadable: true,
    related: ["ife", "efe", "cpm"],
  },
]

export const getCase = (id: string) => CASES.find((c) => c.id === id)
export const casesForModule = (m: ModuleId) => CASES.filter((c) => c.module === m || (m === "strategic-analysis" && ["ife", "efe", "cpm"].includes(c.id)))
