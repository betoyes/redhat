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
  // Data and Technology quadrant
  {
    id: 1,
    category: 'Data Infrastructure',
    question: 'What is the current level of data infrastructure in your organization?',
    description: 'This assesses your organization\'s ability to collect, store, and access structured and unstructured data to support AI initiatives.',
    options: [
      { value: 1, text: 'Decentralized data without defined structure' },
      { value: 2, text: 'Partially centralized data, but without adequate governance' },
      { value: 3, text: 'Centralized data with basic governance' },
      { value: 4, text: 'Data lake implemented with comprehensive governance' },
      { value: 5, text: 'Modern and complete data architecture with advanced governance' }
    ],
    subQuestions: [
      {
        id: '1a',
        question: 'How would you rate the accessibility of data across departments?',
        options: [
          { value: 1, text: 'Data silos prevent cross-department access' },
          { value: 3, text: 'Some data sharing exists but with limitations' },
          { value: 5, text: 'Seamless data access across the organization' }
        ]
      },
      {
        id: '1b',
        question: 'What is the quality level of your organization\'s data?',
        options: [
          { value: 1, text: 'Significant data quality issues with no formal processes' },
          { value: 3, text: 'Moderate data quality with some validation processes' },
          { value: 5, text: 'High-quality data with robust validation systems' }
        ]
      }
    ]
  },
  {
    id: 2,
    category: 'Technical Expertise',
    question: 'What is the level of technical AI expertise in your organization?',
    description: 'This measures your organization\'s internal capabilities to develop, deploy, and maintain AI solutions.',
    options: [
      { value: 1, text: 'No AI expertise' },
      { value: 2, text: 'Basic knowledge in some departments' },
      { value: 3, text: 'Dedicated team, but with limited capacity' },
      { value: 4, text: 'Specialized team with implementation capacity' },
      { value: 5, text: 'Fully developed AI center of excellence' }
    ],
    subQuestions: [
      {
        id: '2a',
        question: 'How developed is your AI/ML model development capability?',
        options: [
          { value: 1, text: 'No internal capability to develop AI models' },
          { value: 3, text: 'Basic model development capabilities with limitations' },
          { value: 5, text: 'Advanced model development with MLOps practices' }
        ]
      },
      {
        id: '2b',
        question: 'What level of AI infrastructure (compute, storage, etc.) does your organization have?',
        options: [
          { value: 1, text: 'No specialized infrastructure for AI workloads' },
          { value: 3, text: 'Some dedicated AI infrastructure but with limitations' },
          { value: 5, text: 'State-of-the-art infrastructure optimized for AI workloads' }
        ]
      }
    ]
  },
  
  // People and Culture quadrant
  {
    id: 3,
    category: 'Culture',
    question: 'How would you describe your organization\'s data-driven culture?',
    description: 'This evaluates how effectively your organization embraces data-informed decision making across all levels.',
    options: [
      { value: 1, text: 'Decisions rarely use data' },
      { value: 2, text: 'Some departments use data for decisions' },
      { value: 3, text: 'Organization generally values data, but implementation is inconsistent' },
      { value: 4, text: 'Strong data-driven culture in most areas' },
      { value: 5, text: 'Fully developed data-driven culture throughout the organization' }
    ],
    subQuestions: [
      {
        id: '3a',
        question: 'How would you characterize leadership\'s use of data in decision making?',
        options: [
          { value: 1, text: 'Decisions primarily based on intuition or experience' },
          { value: 3, text: 'Balance of data and experience-based decisions' },
          { value: 5, text: 'Comprehensive use of data analytics in all major decisions' }
        ]
      },
      {
        id: '3b',
        question: 'What is the level of AI/data literacy among non-technical staff?',
        options: [
          { value: 1, text: 'Minimal understanding of AI concepts or potential' },
          { value: 3, text: 'Basic understanding with targeted training programs' },
          { value: 5, text: 'Strong AI literacy with widespread understanding of concepts and applications' }
        ]
      }
    ]
  },
  {
    id: 4,
    category: 'Talent',
    question: 'How would you describe your talent acquisition and retention for AI roles?',
    description: 'This assesses your organization\'s ability to attract, develop, and retain AI-related talent.',
    options: [
      { value: 1, text: 'No dedicated AI talent strategy' },
      { value: 2, text: 'Beginning to define AI roles and requirements' },
      { value: 3, text: 'Some AI roles defined and filled' },
      { value: 4, text: 'Comprehensive AI talent strategy with good retention' },
      { value: 5, text: 'Advanced talent strategy with successful acquisition and retention programs' }
    ],
    subQuestions: [
      {
        id: '4a',
        question: 'What upskilling or reskilling programs exist for existing employees?',
        options: [
          { value: 1, text: 'No formal AI skills development programs' },
          { value: 3, text: 'Some training opportunities but not systematically offered' },
          { value: 5, text: 'Comprehensive AI skills development path for all relevant roles' }
        ]
      },
      {
        id: '4b',
        question: 'How would you rate your organization\'s ability to attract top AI talent?',
        options: [
          { value: 1, text: 'Significant challenges attracting qualified candidates' },
          { value: 3, text: 'Moderate success recruiting talent with some limitations' },
          { value: 5, text: 'Strong employer brand for AI talent with competitive advantages' }
        ]
      }
    ]
  },
  
  // Process and Governance quadrant
  {
    id: 5,
    category: 'Governance',
    question: 'What level of AI governance framework is in place in your organization?',
    description: 'This evaluates the formal structures that oversee AI activities, ensuring quality, compliance, and risk management.',
    options: [
      { value: 1, text: 'No AI governance framework' },
      { value: 2, text: 'Basic discussions about AI governance' },
      { value: 3, text: 'Formal AI governance in development' },
      { value: 4, text: 'Comprehensive AI governance framework implemented' },
      { value: 5, text: 'Advanced AI governance with continuous improvement processes' }
    ],
    subQuestions: [
      {
        id: '5a',
        question: 'How formalized are the approval processes for AI initiatives?',
        options: [
          { value: 1, text: 'No formal approval process for AI projects' },
          { value: 3, text: 'Basic review process but not consistently applied' },
          { value: 5, text: 'Structured multi-stakeholder review and approval process' }
        ]
      },
      {
        id: '5b',
        question: 'What monitoring systems are in place for deployed AI solutions?',
        options: [
          { value: 1, text: 'No formal monitoring of AI systems after deployment' },
          { value: 3, text: 'Basic monitoring with limited feedback mechanisms' },
          { value: 5, text: 'Comprehensive monitoring with automated alerts and regular reviews' }
        ]
      }
    ]
  },
  {
    id: 6,
    category: 'Ethics and Compliance',
    question: 'How does your organization address AI ethics and compliance?',
    description: 'This evaluates your approach to responsible AI development, including bias mitigation, transparency, and regulatory compliance.',
    options: [
      { value: 1, text: 'No formal consideration of AI ethics' },
      { value: 2, text: 'Beginning awareness of AI ethical considerations' },
      { value: 3, text: 'Formal AI ethics guidelines in development' },
      { value: 4, text: 'Comprehensive AI ethics framework implemented' },
      { value: 5, text: 'Industry-leading approach to AI ethics with external validation' }
    ],
    subQuestions: [
      {
        id: '6a',
        question: 'How does your organization address bias in AI systems?',
        options: [
          { value: 1, text: 'No formal processes to identify or mitigate bias' },
          { value: 3, text: 'Some bias evaluation but inconsistently applied' },
          { value: 5, text: 'Comprehensive bias detection and mitigation throughout development' }
        ]
      },
      {
        id: '6b',
        question: 'What level of transparency exists for AI decision-making systems?',
        options: [
          { value: 1, text: 'AI systems operate as black boxes with no explanations' },
          { value: 3, text: 'Basic explanations available for some AI decisions' },
          { value: 5, text: 'Comprehensive explainability built into all critical AI systems' }
        ]
      }
    ]
  },
  {
    id: 7,
    category: 'Processes',
    question: 'How would you describe your organization\'s processes for AI implementation?',
    description: 'This assesses the maturity of your workflows and methodologies for developing and deploying AI solutions.',
    options: [
      { value: 1, text: 'No defined processes for AI implementation' },
      { value: 2, text: 'Ad hoc processes for AI projects' },
      { value: 3, text: 'Some standardized processes for AI development' },
      { value: 4, text: 'Comprehensive framework for AI implementation' },
      { value: 5, text: 'Mature, optimized processes with continuous improvement' }
    ],
    subQuestions: [
      {
        id: '7a',
        question: 'How integrated is AI development with existing IT processes?',
        options: [
          { value: 1, text: 'AI development occurs in isolation from other IT processes' },
          { value: 3, text: 'Partial integration with some IT systems and processes' },
          { value: 5, text: 'Fully integrated with enterprise architecture and IT processes' }
        ]
      },
      {
        id: '7b',
        question: 'What level of automation exists in your AI development and deployment?',
        options: [
          { value: 1, text: 'Mainly manual processes with minimal automation' },
          { value: 3, text: 'Some automated pipelines but with manual intervention points' },
          { value: 5, text: 'Advanced CI/CD pipelines with comprehensive automation' }
        ]
      }
    ]
  },
  
  // Strategy and Leadership quadrant
  {
    id: 8,
    category: 'Strategic Vision',
    question: 'How well-defined is your organization\'s AI strategy?',
    description: 'This evaluates how clearly your organization has articulated its AI vision and roadmap for implementation.',
    options: [
      { value: 1, text: 'No defined AI strategy' },
      { value: 2, text: 'Early discussions about AI potential' },
      { value: 3, text: 'Formal AI strategy in development' },
      { value: 4, text: 'Comprehensive AI strategy aligned with business goals' },
      { value: 5, text: 'Mature AI strategy fully integrated with business strategy' }
    ],
    subQuestions: [
      {
        id: '8a',
        question: 'How clearly has your organization identified priority use cases for AI?',
        options: [
          { value: 1, text: 'No systematic identification of AI use cases' },
          { value: 3, text: 'Some prioritization but not comprehensively evaluated' },
          { value: 5, text: 'Structured process with clear criteria for prioritizing AI initiatives' }
        ]
      },
      {
        id: '8b',
        question: 'To what extent is your AI strategy linked to measurable business outcomes?',
        options: [
          { value: 1, text: 'AI projects not connected to specific business metrics' },
          { value: 3, text: 'Some KPIs defined but not consistently tracked' },
          { value: 5, text: 'All AI initiatives mapped to specific, measurable business outcomes' }
        ]
      }
    ]
  },
  {
    id: 9,
    category: 'Leadership Support',
    question: 'What level of support does AI adoption receive from leadership?',
    description: 'This evaluates how committed your organization\'s leadership is to successful AI implementation.',
    options: [
      { value: 1, text: 'Little to no leadership awareness or support' },
      { value: 2, text: 'Some leadership awareness but limited support' },
      { value: 3, text: 'Leadership supportive but with limited resource commitment' },
      { value: 4, text: 'Strong leadership support with appropriate resources' },
      { value: 5, text: 'Executive-led AI vision with prioritized resource allocation' }
    ],
    subQuestions: [
      {
        id: '9a',
        question: 'How would you rate executive understanding of AI opportunities and limitations?',
        options: [
          { value: 1, text: 'Limited understanding of AI capabilities and implications' },
          { value: 3, text: 'Moderate understanding of key AI concepts and applications' },
          { value: 5, text: 'Sophisticated understanding of AI potential and strategic implications' }
        ]
      },
      {
        id: '9b',
        question: 'To what extent are AI initiatives championed by C-suite executives?',
        options: [
          { value: 1, text: 'No executive sponsorship for AI initiatives' },
          { value: 3, text: 'Some executive support but primarily delegated' },
          { value: 5, text: 'Active executive championship with personal involvement' }
        ]
      }
    ]
  },
  {
    id: 10,
    category: 'Investment',
    question: 'How would you characterize your organization\'s investment in AI?',
    description: 'This assesses the financial resources dedicated to AI initiatives and the maturity of your investment approach.',
    options: [
      { value: 1, text: 'Minimal or no investment in AI' },
      { value: 2, text: 'Limited investment in isolated AI projects' },
      { value: 3, text: 'Moderate investment with formal budget allocations' },
      { value: 4, text: 'Significant investment aligned with strategic priorities' },
      { value: 5, text: 'Comprehensive, long-term investment strategy for AI' }
    ],
    subQuestions: [
      {
        id: '10a',
        question: 'How does your organization measure ROI for AI investments?',
        options: [
          { value: 1, text: 'No formal ROI tracking for AI initiatives' },
          { value: 3, text: 'Basic ROI calculations but inconsistently applied' },
          { value: 5, text: 'Sophisticated ROI frameworks with both quantitative and qualitative metrics' }
        ]
      },
      {
        id: '10b',
        question: 'What is your approach to balancing short-term AI wins versus long-term transformation?',
        options: [
          { value: 1, text: 'Focus exclusively on short-term projects with immediate returns' },
          { value: 3, text: 'Mix of short and long-term initiatives but without strategic balance' },
          { value: 5, text: 'Strategic portfolio balancing quick wins and transformational initiatives' }
        ]
      }
    ]
  }
];

export const FREE_EMAIL_PROVIDERS = [
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 
  'aol.com', 'icloud.com', 'protonmail.com', 'mail.com',
  'zoho.com', 'yandex.com'
];
