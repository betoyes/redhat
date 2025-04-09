import { apiRequest } from '@/lib/queryClient';
import { BenchmarkData } from '@/components/ui/benchmark-comparison';

// Fetch industry benchmark data from the server
export async function fetchIndustryBenchmarks(industry: string, userScores: {
  technology: number;
  people: number;
  process: number;
  strategy: number;
}) {
  try {
    const response = await apiRequest('POST', '/api/industry-benchmarks', {
      industry,
      userScores
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching industry benchmarks:', error);
    return { 
      success: false, 
      benchmarks: generateFallbackBenchmarks(industry, userScores),
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

// Generate benchmark data based on industry and user scores
// This is used as a fallback when the API fails and to preview the UI during development
function generateFallbackBenchmarks(industry: string, userScores: {
  technology: number;
  people: number;
  process: number;
  strategy: number;
}): BenchmarkData[] {
  const technologyVariance = Math.random() * 10 + 5; // Random number between 5-15
  const peopleVariance = Math.random() * 10 + 5;
  const processVariance = Math.random() * 10 + 5;
  const strategyVariance = Math.random() * 10 + 5;
  
  // Get different variances for each industry
  const industryMultiplier = {
    'retail': 0.9,
    'government': 0.85,
    'banking': 1.1,
    'insurance': 1.0,
    'healthplans': 0.95,
    'hospitals': 0.9,
    'laboratories': 1.05
  }[industry] || 1.0;
  
  return [
    {
      category: 'Technology & Data',
      userScore: Math.round(userScores.technology),
      industryAvg: Math.min(100, Math.round(userScores.technology - technologyVariance * industryMultiplier)),
      topPerformers: Math.min(100, Math.round(userScores.technology + (100 - userScores.technology) * 0.6)),
      description: 'Measures the quality and accessibility of data, infrastructure capabilities, and existing AI technologies.'
    },
    {
      category: 'People & Culture',
      userScore: Math.round(userScores.people),
      industryAvg: Math.min(100, Math.round(userScores.people - peopleVariance * industryMultiplier)),
      topPerformers: Math.min(100, Math.round(userScores.people + (100 - userScores.people) * 0.7)),
      description: 'Evaluates the organization\'s talent, skills, and cultural readiness for AI adoption.'
    },
    {
      category: 'Process & Governance',
      userScore: Math.round(userScores.process),
      industryAvg: Math.min(100, Math.round(userScores.process - processVariance * industryMultiplier)),
      topPerformers: Math.min(100, Math.round(userScores.process + (100 - userScores.process) * 0.65)),
      description: 'Assesses the maturity of AI governance, workflows, and ethical frameworks.'
    },
    {
      category: 'Strategy & Leadership',
      userScore: Math.round(userScores.strategy),
      industryAvg: Math.min(100, Math.round(userScores.strategy - strategyVariance * industryMultiplier)),
      topPerformers: Math.min(100, Math.round(userScores.strategy + (100 - userScores.strategy) * 0.55)),
      description: 'Evaluates executive support, strategic vision, and resource allocation for AI initiatives.'
    }
  ];
}

// Get specific industry benchmark descriptions
export function getIndustryInsights(industry: string): {
  title: string;
  insights: string[];
} {
  type IndustryKey = 'retail' | 'government' | 'banking' | 'insurance' | 'healthplans' | 'hospitals' | 'laboratories';
  
  const insights: Record<IndustryKey, { title: string; insights: string[] }> = {
    'retail': {
      title: 'Retail Industry AI Insights',
      insights: [
        'Top retail performers use AI for demand forecasting, reducing inventory costs by 20-30%.',
        'Leading retailers deploy personalization engines that increase average order value by 15-25%.',
        'Industry leaders are applying computer vision for store analytics and autonomous checkout systems.',
        'Retail organizations with mature data governance have 35% higher success rates with AI initiatives.'
      ]
    },
    'government': {
      title: 'Government/Public Sector AI Insights',
      insights: [
        'Top public sector organizations leverage AI for process automation, reducing processing time by 40-60%.',
        'Leading government agencies use predictive analytics to improve service delivery and resource allocation.',
        'Agencies with strong AI governance frameworks have 45% fewer ethical and compliance issues.',
        'Public sector leaders integrate AI into strategic planning for long-term efficiency improvements of 15-25%.'
      ]
    },
    'banking': {
      title: 'Banking Industry AI Insights',
      insights: [
        'Leading banks use AI for fraud detection, reducing false positives by 60% while improving detection rates.',
        'Top performers implement AI-driven credit scoring that improves approval accuracy by 25-35%.',
        'Banks with mature data infrastructure report 40% faster development of AI solutions.',
        'Industry leaders leverage AI for hyper-personalized customer experiences, increasing engagement by 30%.'
      ]
    },
    'insurance': {
      title: 'Insurance Industry AI Insights',
      insights: [
        'Top insurance companies use AI for claims processing, reducing settlement time by 25-45%.',
        'Leading insurers implement predictive analytics for risk assessment, improving accuracy by 30%.',
        'Insurance companies with mature AI governance report 50% fewer regulatory issues.',
        'Industry leaders apply computer vision and IoT data to improve underwriting processes by 20-35%.'
      ]
    },
    'healthplans': {
      title: 'Health Plans Industry AI Insights',
      insights: [
        'Top health plans leverage AI for member engagement, increasing satisfaction scores by 25-40%.',
        'Leading organizations use predictive analytics to identify high-risk members, reducing costs by 15-25%.',
        'Health plans with integrated data platforms report 35% faster deployment of AI solutions.',
        'Industry leaders use NLP to analyze clinical documentation, improving coding accuracy by 30%.'
      ]
    },
    'hospitals': {
      title: 'Hospital Industry AI Insights',
      insights: [
        'Top hospitals implement AI for clinical decision support, reducing diagnostic errors by 30-45%.',
        'Leading healthcare providers use predictive analytics for resource allocation, increasing utilization by 20%.',
        'Hospitals with mature data governance report 40% fewer issues with AI implementations.',
        'Industry leaders leverage computer vision for medical imaging, improving diagnostic speed by 25-35%.'
      ]
    },
    'laboratories': {
      title: 'Laboratory Industry AI Insights',
      insights: [
        'Top laboratories use AI for test result interpretation, improving accuracy by 20-35%.',
        'Leading labs implement machine learning for quality control, reducing errors by 25-40%.',
        'Laboratories with integrated data systems report 50% faster development of AI solutions.',
        'Industry leaders leverage AI for research and discovery, accelerating timelines by 30-45%.'
      ]
    }
  };
  
  return (industry in insights ? insights[industry as IndustryKey] : {
    title: 'Industry AI Insights',
    insights: [
      'Organizations with mature data infrastructure report 40% faster AI implementation times.',
      'Companies with strong AI leadership and strategy show 30% higher ROI on AI investments.',
      'Top performers integrate AI ethics and governance into their core processes from the beginning.',
      'Leaders in AI adoption invest heavily in talent development and cultural transformation.'
    ]
  });
}