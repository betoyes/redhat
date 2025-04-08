export const INDUSTRIES = [
  {
    id: 'retail',
    name: 'Retail',
    description: 'Physical stores, e-commerce, distribution',
    icon: 'ShoppingBag'
  },
  {
    id: 'government',
    name: 'Government/Public Sector',
    description: 'Public agencies, government services',
    icon: 'Shield'
  },
  {
    id: 'banking',
    name: 'Banking',
    description: 'Financial institutions, banking services',
    icon: 'CreditCard'
  },
  {
    id: 'insurance',
    name: 'Insurance',
    description: 'Insurance companies, insurance brokers',
    icon: 'FileText'
  },
  {
    id: 'healthplans',
    name: 'Health Plans',
    description: 'Health insurance providers, health coverage',
    icon: 'Award'
  },
  {
    id: 'hospitals',
    name: 'Hospitals',
    description: 'Hospitals, clinics, medical centers',
    icon: 'Heart'
  },
  {
    id: 'laboratories',
    name: 'Laboratories',
    description: 'Clinical laboratories, diagnostics, analysis',
    icon: 'Flask'
  }
];

export const ASSESSMENT_QUESTIONS = [
  {
    id: 1,
    category: 'Data Infrastructure',
    question: 'What is the current level of data infrastructure in your organization?',
    options: [
      { value: 1, text: 'Decentralized data without defined structure' },
      { value: 2, text: 'Partially centralized data, but without adequate governance' },
      { value: 3, text: 'Centralized data with basic governance' },
      { value: 4, text: 'Data lake implemented with comprehensive governance' },
      { value: 5, text: 'Modern and complete data architecture with advanced governance' }
    ]
  },
  {
    id: 2,
    category: 'Technical Expertise',
    question: 'What is the level of technical AI expertise in your organization?',
    options: [
      { value: 1, text: 'No AI expertise' },
      { value: 2, text: 'Basic knowledge in some departments' },
      { value: 3, text: 'Dedicated team, but with limited capacity' },
      { value: 4, text: 'Specialized team with implementation capacity' },
      { value: 5, text: 'Fully developed AI center of excellence' }
    ]
  },
  {
    id: 3,
    category: 'Culture',
    question: 'How would you describe your organization\'s data-driven culture?',
    options: [
      { value: 1, text: 'Decisions rarely use data' },
      { value: 2, text: 'Some departments use data for decisions' },
      { value: 3, text: 'Organization generally values data, but implementation is inconsistent' },
      { value: 4, text: 'Strong data-driven culture in most areas' },
      { value: 5, text: 'Fully developed data-driven culture throughout the organization' }
    ]
  },
  {
    id: 4,
    category: 'Talent',
    question: 'How would you describe your talent acquisition and retention for AI roles?',
    options: [
      { value: 1, text: 'No dedicated AI talent strategy' },
      { value: 2, text: 'Beginning to define AI roles and requirements' },
      { value: 3, text: 'Some AI roles defined and filled' },
      { value: 4, text: 'Comprehensive AI talent strategy with good retention' },
      { value: 5, text: 'Advanced talent strategy with successful acquisition and retention programs' }
    ]
  },
  {
    id: 5,
    category: 'Governance',
    question: 'What level of AI governance framework is in place in your organization?',
    options: [
      { value: 1, text: 'No AI governance framework' },
      { value: 2, text: 'Basic discussions about AI governance' },
      { value: 3, text: 'Formal AI governance in development' },
      { value: 4, text: 'Comprehensive AI governance framework implemented' },
      { value: 5, text: 'Advanced AI governance with continuous improvement processes' }
    ]
  },
  {
    id: 6,
    category: 'Ethics and Compliance',
    question: 'How does your organization address AI ethics and compliance?',
    options: [
      { value: 1, text: 'No formal consideration of AI ethics' },
      { value: 2, text: 'Beginning awareness of AI ethical considerations' },
      { value: 3, text: 'Formal AI ethics guidelines in development' },
      { value: 4, text: 'Comprehensive AI ethics framework implemented' },
      { value: 5, text: 'Industry-leading approach to AI ethics with external validation' }
    ]
  },
  {
    id: 7,
    category: 'Processes',
    question: 'How would you describe your organization\'s processes for AI implementation?',
    options: [
      { value: 1, text: 'No defined processes for AI implementation' },
      { value: 2, text: 'Ad hoc processes for AI projects' },
      { value: 3, text: 'Some standardized processes for AI development' },
      { value: 4, text: 'Comprehensive framework for AI implementation' },
      { value: 5, text: 'Mature, optimized processes with continuous improvement' }
    ]
  },
  {
    id: 8,
    category: 'Strategic Vision',
    question: 'How well-defined is your organization\'s AI strategy?',
    options: [
      { value: 1, text: 'No defined AI strategy' },
      { value: 2, text: 'Early discussions about AI potential' },
      { value: 3, text: 'Formal AI strategy in development' },
      { value: 4, text: 'Comprehensive AI strategy aligned with business goals' },
      { value: 5, text: 'Mature AI strategy fully integrated with business strategy' }
    ]
  },
  {
    id: 9,
    category: 'Leadership Support',
    question: 'What level of support does AI adoption receive from leadership?',
    options: [
      { value: 1, text: 'Little to no leadership awareness or support' },
      { value: 2, text: 'Some leadership awareness but limited support' },
      { value: 3, text: 'Leadership supportive but with limited resource commitment' },
      { value: 4, text: 'Strong leadership support with appropriate resources' },
      { value: 5, text: 'Executive-led AI vision with prioritized resource allocation' }
    ]
  },
  {
    id: 10,
    category: 'Investment',
    question: 'How would you characterize your organization\'s investment in AI?',
    options: [
      { value: 1, text: 'Minimal or no investment in AI' },
      { value: 2, text: 'Limited investment in isolated AI projects' },
      { value: 3, text: 'Moderate investment with formal budget allocations' },
      { value: 4, text: 'Significant investment aligned with strategic priorities' },
      { value: 5, text: 'Comprehensive, long-term investment strategy for AI' }
    ]
  }
];

export const FREE_EMAIL_PROVIDERS = [
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 
  'aol.com', 'icloud.com', 'protonmail.com', 'mail.com',
  'zoho.com', 'yandex.com'
];
