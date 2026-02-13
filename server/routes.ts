import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { emailSchema, industrySchema, answersSchema, linkedinSchema } from "@shared/schema";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
const geminiAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Cache for industry-specific questions to improve performance
const questionsCache: Record<string, any> = {};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Validate corporate email
  app.post("/api/validate-email", async (req: Request, res: Response) => {
    try {
      // Check if email is provided in the request body
      if (!req.body || !req.body.email) {
        return res.status(400).json({ 
          valid: false, 
          message: "Email is required" 
        });
      }
      
      // Parse and validate email with Zod schema
      const { email } = emailSchema.parse(req.body);
      
      // If we get here, validation passed
      return res.json({ 
        valid: true, 
        email 
      });
    } catch (error) {
      // Handle Zod validation errors
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          valid: false, 
          message: error.issues[0].message 
        });
      } 
      
      // Handle unexpected errors
      console.error("Email validation error:", error);
      return res.status(500).json({ 
        valid: false, 
        message: "An unexpected error occurred during email validation. Please try again." 
      });
    }
  });

  // Validate industry selection
  app.post("/api/validate-industry", async (req: Request, res: Response) => {
    try {
      // Check if industry is provided
      if (!req.body || !req.body.industry) {
        return res.status(400).json({ 
          valid: false, 
          message: "Industry selection is required" 
        });
      }
      
      // Parse and validate industry with Zod schema
      const { industry } = industrySchema.parse(req.body);
      
      // If we get here, validation passed
      return res.json({ 
        valid: true, 
        industry 
      });
    } catch (error) {
      // Handle Zod validation errors
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          valid: false, 
          message: error.issues[0].message 
        });
      } 
      
      // Handle unexpected errors
      console.error("Industry validation error:", error);
      return res.status(500).json({ 
        valid: false, 
        message: "An unexpected error occurred during industry validation. Please try again." 
      });
    }
  });

  // Industry-specific questions endpoint
  app.get("/api/industry-questions/:industry", async (req: Request, res: Response) => {
    try {
      const { industry } = req.params;
      
      // Validate the industry
      try {
        industrySchema.parse({ industry });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({
            success: false,
            error: error.issues[0].message
          });
        }
      }
      
      // 1. Check if questions for this industry are in the cache
      if (questionsCache[industry]) {
        console.log(`Using cached questions for industry: ${industry}`);
        return res.json({
          success: true,
          questions: questionsCache[industry]
        });
      }
      
      // 2. If not in cache, get industry-specific questions from storage
      const existingQuestions = await storage.getIndustryQuestions(industry);
      
      if (existingQuestions) {
        // Save to cache if found
        questionsCache[industry] = existingQuestions.questionSet;
        return res.json({
          success: true,
          questions: existingQuestions.questionSet
        });
      }
      
      // 3. If we get here, we need to generate new questions
      // Default questions to use as a base and fallback - 10 questions
      const defaultQuestions = [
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
          ]
        },
        {
          id: 2,
          category: 'Technical Expertise',
          question: 'How would you rate your organization\'s technical AI expertise?',
          description: 'This evaluates the availability of technical talent and expertise needed to develop and implement AI solutions.',
          options: [
            { value: 1, text: 'No AI/ML expertise in-house' },
            { value: 2, text: 'Limited expertise with basic understanding' },
            { value: 3, text: 'Some AI specialists but lacking coordinated approach' },
            { value: 4, text: 'Dedicated AI team with strong expertise' },
            { value: 5, text: 'World-class AI team with deep specialized knowledge' }
          ]
        },
        {
          id: 3,
          category: 'Organizational Culture',
          question: `How would you describe your ${industry} organization's culture regarding AI adoption?`,
          description: 'This evaluates your organizational readiness to embrace AI-driven innovation.',
          options: [
            { value: 1, text: 'Resistant to AI implementation and change' },
            { value: 2, text: 'Somewhat open but with significant reservations' },
            { value: 3, text: 'Neutral with pockets of enthusiasm' },
            { value: 4, text: 'Generally supportive of AI initiatives' },
            { value: 5, text: 'Actively promotes AI innovation and experimentation' }
          ]
        },
        {
          id: 4,
          category: `${industry}-Specific AI Knowledge`,
          question: `What is your team's level of knowledge about AI applications in the ${industry} sector?`,
          description: 'This assesses your team\'s understanding of industry-specific AI use cases and implementations.',
          options: [
            { value: 1, text: 'Minimal knowledge of AI applications in our industry' },
            { value: 2, text: 'Basic awareness of some use cases' },
            { value: 3, text: 'Moderate understanding of common applications' },
            { value: 4, text: 'Good knowledge of various industry implementations' },
            { value: 5, text: 'Expert understanding of advanced applications in our sector' }
          ]
        },
        {
          id: 5,
          category: 'Data Quality',
          question: 'How would you rate the quality and accessibility of your organization\'s data?',
          description: 'This evaluates how clean, complete, and accessible your data is for AI applications.',
          options: [
            { value: 1, text: 'Poor data quality with significant gaps and inconsistencies' },
            { value: 2, text: 'Basic data quality with many inconsistencies' },
            { value: 3, text: 'Moderate data quality with some standardization' },
            { value: 4, text: 'Good data quality with established standards' },
            { value: 5, text: 'Excellent data quality with robust validation and accessibility' }
          ]
        },
        {
          id: 6,
          category: 'AI Governance',
          question: 'What level of AI governance and ethics frameworks does your organization have?',
          description: 'This assesses your organization\'s approach to responsible AI, compliance, and risk management.',
          options: [
            { value: 1, text: 'No governance or ethics frameworks for AI' },
            { value: 2, text: 'Basic discussions but no formal procedures' },
            { value: 3, text: 'Developing governance with limited implementation' },
            { value: 4, text: 'Established governance with active monitoring' },
            { value: 5, text: 'Comprehensive governance with regular audits and improvements' }
          ]
        },
        {
          id: 7,
          category: 'Leadership Support',
          question: 'How would you characterize executive support for AI initiatives?',
          description: 'This evaluates leadership commitment to AI transformation and innovation.',
          options: [
            { value: 1, text: 'Limited awareness or interest from leadership' },
            { value: 2, text: 'Some interest but no significant resource allocation' },
            { value: 3, text: 'Moderate support with some resources allocated' },
            { value: 4, text: 'Strong support with appropriate funding' },
            { value: 5, text: 'Full leadership commitment with strategic investment' }
          ]
        },
        {
          id: 8,
          category: 'Infrastructure Readiness',
          question: 'How prepared is your technical infrastructure for AI implementation?',
          description: 'This assesses your hardware, software, and cloud capabilities for AI workloads.',
          options: [
            { value: 1, text: 'Legacy systems unable to support AI requirements' },
            { value: 2, text: 'Limited capabilities with significant upgrades needed' },
            { value: 3, text: 'Moderate capabilities requiring some enhancements' },
            { value: 4, text: 'Good infrastructure with most necessary capabilities' },
            { value: 5, text: 'Advanced infrastructure fully capable of supporting AI' }
          ]
        },
        {
          id: 9,
          category: `${industry} Integration Strategy`,
          question: `How well-defined is your strategy for integrating AI into your ${industry} processes?`,
          description: 'This evaluates your strategic approach to implementing AI within your industry context.',
          options: [
            { value: 1, text: 'No strategy for AI integration' },
            { value: 2, text: 'Basic ideas but no formal strategy' },
            { value: 3, text: 'Strategy in development with preliminary roadmap' },
            { value: 4, text: 'Well-defined strategy with implementation plan' },
            { value: 5, text: 'Comprehensive strategy with measurable outcomes and timelines' }
          ]
        },
        {
          id: 10,
          category: 'Innovation Culture',
          question: 'How would you rate your organization\'s culture of experimentation and innovation?',
          description: 'This assesses your organization\'s willingness to test new technologies and approaches.',
          options: [
            { value: 1, text: 'Risk-averse culture with resistance to change' },
            { value: 2, text: 'Limited experimentation in isolated areas' },
            { value: 3, text: 'Moderate support for innovation with some constraints' },
            { value: 4, text: 'Strong innovation culture with established processes' },
            { value: 5, text: 'Pervasive culture of experimentation and continuous learning' }
          ]
        }
      ];
      
      // Industry-specific questions - start with default questions
      let industrySpecificQuestions = defaultQuestions;
      
      // Attempt to use Gemini to customize questions, but with fallback
      if (GEMINI_API_KEY && GEMINI_API_KEY.length > 0) {
        try {
          // Use Gemini to adapt questions to the industry
          const model = geminiAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
          
          const prompt = `Transform these generic AI assessment questions into highly specialized ${industry}-specific questions that reflect real-world implementation challenges and opportunities in the ${industry} sector.

INDUSTRY CONTEXT: ${industry}
REQUIREMENTS:
1. Use authentic ${industry} terminology, systems, and processes
2. Reference actual ${industry} regulations, compliance requirements, and standards
3. Include questions about Agentic AI and Autonomous AI systems specific to ${industry} operations
4. Address ${industry}-specific data types, workflows, and operational challenges
5. Consider ${industry} customer interactions, business models, and value chains
6. MUST include questions about on-premise or private LLM models — assess whether the organization has considered deploying AI models locally for data privacy, compliance, and control. Consider that the customer may have NO knowledge about private LLMs, so questions should educate while assessing readiness.
7. MUST include questions that can recommend the usage of Red Hat AI products: Red Hat OpenShift AI (for ML model serving, training, and lifecycle management on Kubernetes), Red Hat Ansible Automation Platform with AI capabilities (for IT automation, configuration management, and intelligent operations), and Red Hat Enterprise Linux AI (RHEL AI for running AI workloads on enterprise Linux)

MANDATORY STRUCTURE:
Return exactly 10 questions in this JSON format:

{
  "questions": [
    {
      "id": 1,
      "category": "${industry}-specific category name",
      "question": "Question using actual ${industry} terminology and processes",
      "description": "Assessment explanation with ${industry} context and specific use cases",
      "options": [
        {"value": 1, "text": "Lowest maturity level with ${industry} context"},
        {"value": 2, "text": "Basic level with ${industry} specifics"},
        {"value": 3, "text": "Intermediate level with ${industry} processes"},
        {"value": 4, "text": "Advanced level with ${industry} integration"},
        {"value": 5, "text": "Leading-edge ${industry} implementation"}
      ]
    }
  ]
}

CRITICAL REQUIREMENTS:
- Questions must address real ${industry} operational scenarios
- Include regulatory/compliance considerations specific to ${industry}
- Reference actual ${industry} technologies, platforms, and systems
- Address customer-facing, operational, and strategic AI applications in ${industry}
- Questions should evaluate readiness for implementing AI in actual ${industry} workflows
- Include questions about autonomous decision-making systems relevant to ${industry}
- AT LEAST 1-2 questions must assess readiness for on-premise/private LLM deployment: data sovereignty concerns, infrastructure for local AI model hosting, experience with open-source models, and understanding of benefits vs cloud-only AI. Frame questions so that even organizations with zero knowledge can answer meaningfully.
- AT LEAST 1-2 questions must assess readiness for Red Hat AI solutions: container orchestration maturity (OpenShift AI), IT automation practices (Ansible AI), enterprise Linux usage (RHEL AI), and Kubernetes experience. Questions should naturally lead to recommending these products based on answers.
- Ensure questions assess both technical and organizational readiness for ${industry}-specific AI adoption

Original structure to adapt: ${JSON.stringify(defaultQuestions, null, 2)}

Return ONLY valid JSON with no explanatory text.`;
          
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const content = response.text();
          
          // Extract JSON from response (sometimes Gemini adds explanation text)
          const jsonMatch = content.match(/{[\s\S]*}/);
          const jsonContent = jsonMatch ? jsonMatch[0] : content;
          
          try {
            const parsedResult = JSON.parse(jsonContent);
            if (parsedResult.questions && Array.isArray(parsedResult.questions) && parsedResult.questions.length > 0) {
              // Ensure we have exactly 10 questions
              if (parsedResult.questions.length > 10) {
                // If we have more than 10, take the first 10
                industrySpecificQuestions = parsedResult.questions.slice(0, 10);
              } else if (parsedResult.questions.length < 10) {
                // If we have less than 10, keep what we have and add more from the defaults to reach 10
                const remainingCount = 10 - parsedResult.questions.length;
                industrySpecificQuestions = [
                  ...parsedResult.questions,
                  ...defaultQuestions.slice(0, remainingCount)
                ];
              } else {
                // If we have exactly 10, use all of them
                industrySpecificQuestions = parsedResult.questions;
              }
              
              // Ensure each question has a unique ID from 1-10
              industrySpecificQuestions = industrySpecificQuestions.map((q, index) => ({
                ...q,
                id: index + 1
              }));
            }
          } catch (jsonError) {
            console.error("Error parsing Gemini response as JSON:", jsonError);
            // Continue with fallback questions
          }
        } catch (geminiError: any) {
          // Log the error but continue with the fallback questions
          console.error("Gemini API error:", geminiError?.message || "Unknown error");
        }
      }
      
      // Final validation: Ensure we always have exactly 10 questions
      if (industrySpecificQuestions.length !== 10) {
        console.warn(`Generated ${industrySpecificQuestions.length} questions for ${industry}, adjusting to exactly 10`);
        
        if (industrySpecificQuestions.length > 10) {
          industrySpecificQuestions = industrySpecificQuestions.slice(0, 10);
        } else {
          // Fill remaining slots with default questions
          const remainingCount = 10 - industrySpecificQuestions.length;
          industrySpecificQuestions = [
            ...industrySpecificQuestions,
            ...defaultQuestions.slice(0, remainingCount)
          ];
        }
        
        // Re-normalize IDs after adjustment
        industrySpecificQuestions = industrySpecificQuestions.map((q, index) => ({
          ...q,
          id: index + 1
        }));
      }

      // Store the generated questions in the database
      const newQuestionSet = {
        questions: industrySpecificQuestions
      };
      
      const savedQuestions = await storage.createIndustryQuestions({
        industry,
        questionSet: newQuestionSet
      });
      
      // Store in cache for future requests
      questionsCache[industry] = savedQuestions.questionSet;
      
      return res.json({
        success: true,
        questions: savedQuestions.questionSet
      });
    } catch (error) {
      console.error("Error generating industry questions:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to generate industry questions"
      });
    }
  });

  // Clear cached industry questions (for regeneration)
  app.delete("/api/industry-questions/:industry", async (req: Request, res: Response) => {
    try {
      const { industry } = req.params;
      
      // Clear from cache
      delete questionsCache[industry];
      
      // Try to delete from database storage as well
      try {
        await storage.deleteIndustryQuestions(industry);
        console.log(`Cleared cached questions for industry: ${industry}`);
      } catch (error) {
        console.log(`Cache cleared, but no database record found for industry: ${industry}`);
      }
      
      return res.json({
        success: true,
        message: `Cached questions cleared for ${industry} industry`
      });
    } catch (error) {
      console.error("Error clearing industry questions cache:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to clear questions cache"
      });
    }
  });

  // Calculate assessment score and generate recommendations
  app.post("/api/submit-assessment", async (req: Request, res: Response) => {
    try {
      const { email, industry, answers } = req.body;
      
      // Validate email
      emailSchema.parse({ email });
      
      // Validate industry
      industrySchema.parse({ industry });
      
      // Validate answers
      answersSchema.parse({ answers });
      
      // Calculate score (0-100)
      const questionsAnswered = Object.keys(answers).length;
      const totalScore = Object.values(answers).reduce((sum: number, value) => sum + (value as number), 0);
      const maxPossibleScore = questionsAnswered * 5; // Each question has max score of 5
      const normalizedScore = Math.round((totalScore / maxPossibleScore) * 100);
      
      // Calculate quadrant scores
      const technologyQuestions = ['q1', 'q2']; // Data infrastructure, technical expertise
      const peopleQuestions = ['q3', 'q4'];     // Culture, talent
      const processQuestions = ['q5', 'q6', 'q7']; // Governance, ethics, processes
      const strategyQuestions = ['q8', 'q9', 'q10']; // Vision, leadership, investment
      
      const calculateQuadrantScore = (questionKeys: string[]) => {
        const quadrantTotal = questionKeys.reduce((sum: number, key: string) => sum + (answers[key] || 0), 0);
        const quadrantMax = questionKeys.length * 5;
        return Math.round((quadrantTotal / quadrantMax) * 100);
      };
      
      const quadrants = {
        technology: calculateQuadrantScore(technologyQuestions),
        people: calculateQuadrantScore(peopleQuestions),
        process: calculateQuadrantScore(processQuestions),
        strategy: calculateQuadrantScore(strategyQuestions)
      };
      
      // Determine strengths and areas for improvement
      const quadrantEntries = Object.entries(quadrants) as [keyof typeof quadrants, number][];
      quadrantEntries.sort((a, b) => b[1] - a[1]);
      
      const strengths = quadrantEntries.slice(0, 2).map(([key]) => {
        const labels = {
          technology: "Technology and Data",
          people: "People and Culture",
          process: "Processes and Governance",
          strategy: "Strategy and Leadership"
        };
        return labels[key];
      });
      
      const improvements = quadrantEntries.slice(-2).map(([key]) => {
        const labels = {
          technology: "Technology and Data",
          people: "People and Culture",
          process: "Processes and Governance",
          strategy: "Strategy and Leadership"
        };
        return labels[key];
      });
      
      let recommendations: any[] = [];
      let redHatAdoptionPlan: any = undefined;
      
      try {
        if (GEMINI_API_KEY) {
          // Initialize Gemini model
          const model = geminiAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
          
          const prompt = `You are a senior AI transformation consultant specializing in ${industry} industry implementations. Generate exactly 3 highly specific, actionable recommendations AND a personalized RAG adoption plan for a ${industry} organization seeking AI adoption.

ORGANIZATION PROFILE:
- Industry: ${industry}
- Overall AI Readiness Score: ${normalizedScore}/100
- Technology & Data Maturity: ${quadrants.technology}%
- People & Culture Readiness: ${quadrants.people}%
- Process & Governance Capability: ${quadrants.process}%
- Strategy & Leadership Commitment: ${quadrants.strategy}%
- Primary Strengths: ${strengths.join(', ')}
- Key Improvement Areas: ${improvements.join(', ')}

REQUIREMENTS:
1. Generate 3 recommendations that directly address their weakness areas while leveraging their strengths. Each recommendation must be industry-specific with actual ${industry} terminology, processes, and use cases.
2. Create a personalized Red Hat AI adoption plan tailored to their readiness level and industry needs. This plan must recommend specific Red Hat products: OpenShift AI (for ML model serving and training on Kubernetes), Ansible Automation Platform with AI (for intelligent IT automation), and RHEL AI (for running AI workloads on enterprise Linux). Also strongly recommend investing in on-premise/private LLM deployment for data sovereignty, compliance, and operational control — even if the organization has no current knowledge of private LLMs, emphasize why they must invest in this capability.

MANDATORY STRUCTURE - Return valid JSON object with this exact format:

{
  "recommendations": [

[
  {
    "title": "Industry-specific recommendation title",
    "description": "1-2 sentence description using ${industry} terminology",
    "detail": "Detailed implementation approach with ${industry}-specific processes",
    "actionPlan": {
      "shortTerm": [
        {
          "action": "Specific action with ${industry} context",
          "details": "Step-by-step implementation plan with industry processes and systems. Include specific technologies, platforms, or methodologies relevant to ${industry}. Mention regulatory considerations if applicable.",
          "timeline": "X-Y months",
          "expectedOutcome": "Measurable result with specific metrics and ${industry} KPIs",
          "caseStudy": {
            "company": "Real company name",
            "industry": "${industry}",
            "outcome": "Specific quantified results",
            "roi": "Dollar amount or percentage improvement"
          }
        }
      ],
      "mediumTerm": [
        {
          "action": "Advanced ${industry}-specific initiative",
          "details": "Comprehensive implementation strategy addressing ${industry} challenges. Include integration with existing ${industry} systems and workflows.",
          "timeline": "X-Y months", 
          "expectedOutcome": "Transformational outcome with industry-relevant metrics",
          "caseStudy": {
            "company": "Real company name",
            "industry": "${industry}",
            "outcome": "Specific quantified results",
            "roi": "Dollar amount or percentage improvement"
          }
        }
      ]
    },
    "roi": {
      "summary": "${industry}-specific ROI summary with realistic projections",
      "metrics": [
        {
          "name": "${industry}-relevant metric name",
          "description": "How this metric applies to ${industry} operations", 
          "potentialImprovement": "X-Y% improvement range",
          "industryReference": "Benchmark from ${industry} leaders",
          "measurementKPIs": ["KPI1", "KPI2", "KPI3"]
        }
      ]
    }
  }
]

  ],
  "redHatAdoptionPlan": {
    "readinessLevel": "Brief assessment based on scores (Beginner/Intermediate/Advanced) with explanation of readiness for Red Hat AI solutions and on-premise LLMs",
    "privateLLMImportance": "A compelling paragraph explaining why this ${industry} organization MUST invest in on-premise/private LLM models — cover data sovereignty, regulatory compliance, latency, cost control, and competitive advantage. Emphasize this is critical even if they have zero current knowledge.",
    "keyGaps": [
      "Specific gap related to on-premise AI infrastructure",
      "Gap related to container orchestration/Kubernetes readiness for OpenShift AI",
      "Gap related to IT automation maturity for Ansible AI"
    ],
    "redHatProducts": [
      {
        "product": "Red Hat OpenShift AI",
        "relevance": "Why this product matters for ${industry}",
        "useCase": "Specific ${industry} use case this product addresses",
        "benefit": "Concrete benefit with metrics"
      },
      {
        "product": "Red Hat Ansible Automation Platform",
        "relevance": "Why intelligent IT automation matters for ${industry}",
        "useCase": "Specific ${industry} automation scenario",
        "benefit": "Concrete benefit with metrics"
      },
      {
        "product": "Red Hat Enterprise Linux AI (RHEL AI)",
        "relevance": "Why enterprise Linux AI workloads matter for ${industry}",
        "useCase": "Specific ${industry} use case for running local AI models",
        "benefit": "Concrete benefit with metrics"
      }
    ],
    "adoptionPhases": [
      {
        "phase": "Phase 1: Foundation (0-3 months)",
        "objective": "Establish ${industry} AI infrastructure with Red Hat",
        "technicalFocus": ["RHEL AI deployment", "OpenShift cluster setup", "Private LLM evaluation"],
        "governanceNeeds": ["${industry} data governance", "AI model compliance", "Security framework"],
        "successMetrics": ["Metric 1", "Metric 2", "Metric 3"]
      },
      {
        "phase": "Phase 2: Implementation (3-6 months)",
        "objective": "Deploy on-premise LLMs and Red Hat AI solutions for ${industry}",
        "technicalFocus": ["OpenShift AI model serving", "Ansible AI automation playbooks", "Private LLM fine-tuning"],
        "governanceNeeds": ["Model governance", "Quality assurance", "Monitoring"],
        "successMetrics": ["Model performance metric", "Automation metric", "Adoption metric"]
      },
      {
        "phase": "Phase 3: Scale & Optimize (6-12 months)",
        "objective": "Scale AI across ${industry} operations",
        "technicalFocus": ["Multi-model orchestration", "Advanced automation", "LLM optimization"],
        "governanceNeeds": ["Enterprise AI governance", "Continuous improvement", "Risk management"],
        "successMetrics": ["Business impact", "ROI metric", "User satisfaction"]
      }
    ]
  }
}

CRITICAL REQUIREMENTS:
1. Use ONLY authentic ${industry} terminology, processes, and systems
2. Reference real ${industry} regulations, standards, and compliance requirements
3. Include genuine case studies from actual ${industry} companies
4. Provide realistic ROI projections based on ${industry} benchmarks
5. Address specific ${industry} challenges (e.g., regulatory, operational, customer-facing)
6. Ensure all recommendations directly improve their weak quadrants: ${improvements.join(', ')}
7. For Red Hat adoption plan: tailor readiness level to actual scores, address weak quadrants in keyGaps, recommend specific Red Hat products (OpenShift AI, Ansible AI, RHEL AI), and strongly advocate for on-premise/private LLM investment
8. Return ONLY valid JSON - no explanatory text, markdown, code fences, or formatting

Focus on practical, implementable solutions that ${industry} organizations have successfully deployed.`;
          
          // Generate content with Gemini
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const text = response.text();
          
          try {
            // Extract JSON from the response (Gemini sometimes adds explanations or code fences)
            let cleanedText = text.trim();
            
            // Remove markdown code fences if present
            if (cleanedText.startsWith('```')) {
              cleanedText = cleanedText.replace(/^```(?:json)?\n?/,  '').replace(/\n?```$/,  '');
            }
            
            // Extract JSON object
            const jsonMatch = cleanedText.match(/{[\s\S]*}/);
            const jsonText = jsonMatch ? jsonMatch[0] : cleanedText;
            
            // Parse the JSON response
            const jsonResponse = JSON.parse(jsonText);
            
            if (jsonResponse.recommendations && Array.isArray(jsonResponse.recommendations)) {
              recommendations = jsonResponse.recommendations;
              redHatAdoptionPlan = jsonResponse.redHatAdoptionPlan;
            } else if (Array.isArray(jsonResponse)) {
              // Fallback: if response is just an array, treat it as recommendations
              recommendations = jsonResponse;
            } else {
              // Try to find recommendations in the response
              recommendations = jsonResponse.items || Object.values(jsonResponse)[0] || [];
            }
                            
            // Ensure we have at least one recommendation
            if (recommendations.length === 0) {
              throw new Error("No recommendations returned");
            }
          } catch (e) {
            console.error("Error parsing Gemini response:", e);
            // Fallback if Gemini doesn't return valid JSON
            recommendations = [
              {
                title: "Implement data governance framework",
                description: "Establish proper data governance protocols to ensure data quality and accessibility.",
                detail: "Start with data inventory and classification, then implement access controls and quality checks."
              },
              {
                title: "Develop AI skills training program",
                description: "Create training programs to upskill employees on AI fundamentals.",
                detail: "Focus on both technical and non-technical training to build organization-wide AI literacy."
              },
              {
                title: "Create AI ethics committee",
                description: "Form a cross-functional committee to oversee ethical AI implementation.",
                detail: "Include representatives from legal, tech, and business units to address compliance and fairness."
              }
            ];
          }
        } else {
          // Fallback recommendations if API key is not available
          recommendations = [
            {
              title: "Implement data governance framework",
              description: "Establish proper data governance protocols to ensure data quality and accessibility.",
              detail: "Start with data inventory and classification, then implement access controls and quality checks."
            },
            {
              title: "Develop AI skills training program",
              description: "Create training programs to upskill employees on AI fundamentals.",
              detail: "Focus on both technical and non-technical training to build organization-wide AI literacy."
            },
            {
              title: "Create AI ethics committee",
              description: "Form a cross-functional committee to oversee ethical AI implementation.",
              detail: "Include representatives from legal, tech, and business units to address compliance and fairness."
            }
          ];
        }
      } catch (error) {
        console.error("Error generating recommendations:", error);
        // Fallback recommendations
        recommendations = [
          {
            title: "Implement data governance framework",
            description: "Establish proper data governance protocols to ensure data quality and accessibility.",
            detail: "Start with data inventory and classification, then implement access controls and quality checks."
          },
          {
            title: "Develop AI skills training program",
            description: "Create training programs to upskill employees on AI fundamentals.",
            detail: "Focus on both technical and non-technical training to build organization-wide AI literacy."
          },
          {
            title: "Create AI ethics committee",
            description: "Form a cross-functional committee to oversee ethical AI implementation.",
            detail: "Include representatives from legal, tech, and business units to address compliance and fairness."
          }
        ];
      }
      
      const recommendationData = {
        overallScore: normalizedScore,
        strengths,
        improvements,
        quadrants,
        specificRecommendations: recommendations,
        shortTermActions: recommendations.map(r => r.title),
        mediumTermActions: recommendations.map(r => r.title),
        redHatAdoptionPlan,
        actionPlan: {
          shortTerm: [
            {
              action: "Establish data governance framework",
              details: "Create a cross-functional team to inventory data assets and establish ownership. Implement data quality metrics and monitoring tools to ensure data readiness for AI initiatives.",
              timeline: "3-4 months",
              expectedOutcome: "Improved data quality scores by 30% and increased data accessibility across departments."
            },
            {
              action: "Conduct AI skills assessment",
              details: "Evaluate current technical and non-technical AI skills across the organization. Identify key gaps and develop targeted training programs.",
              timeline: "2-3 months",
              expectedOutcome: "Complete skills inventory and training plan for key personnel."
            },
            {
              action: "Develop AI use case prioritization framework",
              details: "Create methodology to evaluate and prioritize AI use cases based on feasibility, ROI, and strategic alignment. Apply framework to identify 3-5 initial high-value opportunities.",
              timeline: "3 months",
              expectedOutcome: "Prioritized list of AI initiatives with implementation roadmap."
            }
          ],
          mediumTerm: [
            {
              action: "Establish AI center of excellence",
              details: "Create a dedicated team to oversee AI strategy, implementation, and best practices. Ensure representation from technology, business, and compliance teams.",
              timeline: "6-8 months",
              expectedOutcome: "Centralized governance structure for all AI initiatives with clear decision-making protocols."
            },
            {
              action: "Implement AI ethics framework",
              details: "Develop principles and processes for ethical AI development and deployment. Include bias detection, fairness metrics, and transparency guidelines.",
              timeline: "6-9 months",
              expectedOutcome: "Documented ethical guidelines with compliance process for all AI projects."
            },
            {
              action: "Launch pilot projects in high-priority areas",
              details: "Implement 2-3 AI initiatives identified in the prioritization framework. Focus on measuring outcomes and documenting lessons learned.",
              timeline: "8-12 months",
              expectedOutcome: "Successful deployment of initial AI use cases with documented ROI and scaling plan."
            }
          ]
        },
        roi: {
          summary: "Based on industry benchmarks and your assessment results, implementing the recommended AI initiatives could generate significant returns through operational efficiency gains, improved decision making, and enhanced customer experiences.",
          metrics: [
            {
              name: "Operational Efficiency",
              description: "Reduction in manual processes through automation",
              potentialImprovement: "20-30%",
              industryReference: "Similar organizations in your industry have reported 25% average reduction in operational costs",
              measurementKPIs: ["Process completion time", "Labor hours per task", "Error rates"]
            },
            {
              name: "Decision Quality",
              description: "Improved accuracy and speed of key business decisions",
              potentialImprovement: "15-25%",
              industryReference: "Leading companies report 20% faster decision cycles with AI augmentation",
              measurementKPIs: ["Decision cycle time", "Decision accuracy", "Business outcome metrics"]
            },
            {
              name: "Customer Experience",
              description: "Enhanced personalization and response times",
              potentialImprovement: "10-20%",
              industryReference: "Customer satisfaction scores increase 15% on average with AI-enhanced interactions",
              measurementKPIs: ["Customer satisfaction", "Response time", "Conversion rates"]
            },
            {
              name: "Innovation Capacity",
              description: "Accelerated product development and market insights",
              potentialImprovement: "25-40%",
              industryReference: "Organizations with mature AI capabilities bring products to market 30% faster",
              measurementKPIs: ["Time to market", "New product success rate", "Innovation pipeline metrics"]
            }
          ],
          implementationKPIs: [
            {
              category: "Technology",
              metrics: ["Data quality score", "System integration time", "Model accuracy metrics", "Infrastructure utilization"]
            },
            {
              category: "People",
              metrics: ["AI skills development", "Cross-functional collaboration", "Change readiness", "Knowledge sharing"]
            },
            {
              category: "Process",
              metrics: ["Process standardization", "Automation rate", "Compliance adherence", "Decision velocity"]
            },
            {
              category: "Strategy",
              metrics: ["Strategic alignment", "Investment efficiency", "Business impact", "Competitive positioning"]
            }
          ]
        }
      };
      
      // Save assessment to database with complete data structure
      const assessmentData = {
        email,
        industry,
        score: normalizedScore,
        answers,
        recommendations: {
          ...recommendationData,
          quadrants, // Include quadrants in recommendations
          strengths, // Include processed strengths
          improvements // Include processed improvements  
        }
      };
      
      // Check if assessment already exists
      const existingAssessment = await storage.getAssessmentByEmail(email);
      
      let assessment;
      
      // Always create new assessment (overwrite if exists) - each submission creates a new lead record
      assessment = await storage.createAssessment(assessmentData);
      
      // Generate and upload PDF to webhook
      let pdfPath: string | null = null;
      try {
        const { generateAndUploadAssessmentPDF } = await import('./pdf-generator');
        const { buffer, webhookResponse } = await generateAndUploadAssessmentPDF(assessment);
        
        // Use webhook response or generate a reference path
        pdfPath = webhookResponse?.fileUrl || `webhook-upload-${email}-${Date.now()}.pdf`;
        
        // Update assessment with PDF path
        await storage.updateAssessmentPdfPath(email, pdfPath);
        console.log(`PDF generated and uploaded to webhook for assessment: ${email}`);
        console.log(`Webhook response:`, webhookResponse);
      } catch (pdfError) {
        console.error("Error generating or uploading PDF:", pdfError);
        // Don't fail the assessment if PDF generation fails
      }
      
      // Create sales lead record
      try {
        const salesLeadData = {
          email,
          industry,
          score: normalizedScore,
          quadrants,
          overallScore: normalizedScore,
          strengths: strengths,
          improvements: improvements,
          pdfPath, // Include PDF path in sales lead data
          leadSummary: {
            readinessLevel: normalizedScore >= 80 ? 'Advanced' : normalizedScore >= 60 ? 'Intermediate' : normalizedScore >= 40 ? 'Basic' : 'Beginner',
            primaryInterest: strengths[0] || 'General AI Implementation',
            keyOpportunity: improvements[0] || 'AI Strategy Development',
            industryContext: `${industry} sector AI adoption`
          }
        };
        
        await storage.createSalesLead(salesLeadData);
        console.log(`Sales lead created and stored in database: ${email} from ${industry} industry with score ${normalizedScore}/100`);
      } catch (leadError) {
        console.error("Error creating sales lead:", leadError);
        // Don't fail the assessment if sales lead creation fails
      }
      
      return res.json({
        success: true,
        score: normalizedScore,
        email: assessment.email,
        industry: assessment.industry,
        quadrants,
        recommendations: recommendationData
      });
    } catch (error) {
      console.error("Error processing assessment:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: error.issues[0].message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: "An error occurred while processing your assessment. Please try again."
      });
    }
  });

  // Get assessment results by email
  app.get("/api/assessment/:email", async (req: Request, res: Response) => {
    try {
      const { email } = req.params;
      
      // Validate email
      emailSchema.parse({ email });
      
      // Get assessment by email
      const assessment = await storage.getAssessmentByEmail(email);
      
      if (!assessment) {
        return res.status(404).json({
          success: false,
          error: "Assessment not found for this email."
        });
      }
      
      return res.json({
        success: true,
        assessment
      });
    } catch (error) {
      console.error("Error fetching assessment:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: error.issues[0].message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: "An error occurred while fetching your assessment. Please try again."
      });
    }
  });

  // Generate and download assessment PDF
  app.get("/api/assessment/:email/pdf", async (req: Request, res: Response) => {
    try {
      const { email } = req.params;
      
      // Validate email
      emailSchema.parse({ email });
      
      // Get assessment by email
      const assessment = await storage.getAssessmentByEmail(email);
      
      if (!assessment) {
        return res.status(404).json({
          success: false,
          error: "Assessment not found for this email."
        });
      }
      
      // Check if PDF file exists on disk
      if (assessment.pdfPath) {
        const fullPath = path.join(process.cwd(), assessment.pdfPath);
        if (fs.existsSync(fullPath)) {
          // Serve the existing PDF file
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename=ai-assessment-${email}.pdf`);
          return res.sendFile(fullPath);
        }
      }
      
      // Generate PDF if no file exists
      const generatePDF = await import('./pdf-generator');
      const pdfBuffer = await generatePDF.generateAssessmentPDF(assessment);
      
      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=ai-assessment-${email}.pdf`);
      
      // Send the PDF
      return res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: error.issues[0].message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: "An error occurred while generating your PDF. Please try again."
      });
    }
  });

  // Update LinkedIn URL for assessment
  app.post("/api/update-linkedin", async (req: Request, res: Response) => {
    try {
      const { email, linkedinUrl } = req.body;
      
      // Validate email
      emailSchema.parse({ email });
      
      // Validate LinkedIn URL
      linkedinSchema.parse({ linkedinUrl });
      
      // Update LinkedIn URL
      const updatedAssessment = await storage.updateAssessmentLinkedin(email, linkedinUrl);
      
      if (!updatedAssessment) {
        return res.status(404).json({
          success: false,
          error: "Assessment not found for this email."
        });
      }
      
      return res.json({
        success: true,
        linkedinUrl: updatedAssessment.linkedinUrl
      });
    } catch (error) {
      console.error("Error updating LinkedIn URL:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: error.issues[0].message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: "An error occurred while updating your LinkedIn URL. Please try again."
      });
    }
  });

  // Industry benchmark comparison endpoint
  app.post("/api/industry-benchmarks", async (req: Request, res: Response) => {
    try {
      const { industry, userScores } = req.body;
      
      // Validate industry
      industrySchema.parse({ industry });
      
      // Validate userScores object
      if (!userScores || typeof userScores !== 'object') {
        return res.status(400).json({
          success: false,
          error: "Invalid userScores. Expected an object with quadrant scores."
        });
      }
      
      const { technology, people, process, strategy } = userScores;
      
      // Validate individual scores (should be between 0-100)
      if ([technology, people, process, strategy].some(score => 
        typeof score !== 'number' || score < 0 || score > 100
      )) {
        return res.status(400).json({
          success: false,
          error: "Invalid quadrant scores. All scores must be numbers between 0 and 100."
        });
      }
      
      // Industry benchmark data for each quadrant
      type IndustryKey = 'retail' | 'government' | 'banking' | 'insurance' | 'healthplans' | 'hospitals';
      
      const benchmarks: Record<IndustryKey, {
        technology: { average: number, leaders: number },
        people: { average: number, leaders: number },
        process: { average: number, leaders: number },
        strategy: { average: number, leaders: number }
      }> = {
        retail: {
          technology: { average: 45, leaders: 75 },
          people: { average: 42, leaders: 68 },
          process: { average: 38, leaders: 65 },
          strategy: { average: 48, leaders: 72 }
        },
        government: {
          technology: { average: 35, leaders: 62 },
          people: { average: 40, leaders: 65 },
          process: { average: 45, leaders: 70 },
          strategy: { average: 38, leaders: 60 }
        },
        banking: {
          technology: { average: 58, leaders: 82 },
          people: { average: 52, leaders: 76 },
          process: { average: 60, leaders: 85 },
          strategy: { average: 55, leaders: 78 }
        },
        insurance: {
          technology: { average: 50, leaders: 78 },
          people: { average: 48, leaders: 72 },
          process: { average: 55, leaders: 80 },
          strategy: { average: 52, leaders: 75 }
        },
        healthplans: {
          technology: { average: 42, leaders: 70 },
          people: { average: 45, leaders: 68 },
          process: { average: 48, leaders: 75 },
          strategy: { average: 44, leaders: 67 }
        },
        hospitals: {
          technology: { average: 40, leaders: 68 },
          people: { average: 43, leaders: 65 },
          process: { average: 46, leaders: 72 },
          strategy: { average: 42, leaders: 65 }
        },
      };
      
      // Get benchmark for the specified industry, defaulting to retail if not found
      const industryBenchmark = benchmarks[industry as IndustryKey] || benchmarks.retail;
      
      // Create benchmark comparison data for each quadrant
      const benchmarkData = [
        {
          category: 'Technology & Data',
          userScore: technology,
          industryAvg: industryBenchmark.technology.average,
          topPerformers: industryBenchmark.technology.leaders,
          description: 'Data infrastructure, technical expertise, and AI/ML capabilities'
        },
        {
          category: 'People & Culture',
          userScore: people,
          industryAvg: industryBenchmark.people.average,
          topPerformers: industryBenchmark.people.leaders,
          description: 'Organizational culture, AI literacy, and change readiness'
        },
        {
          category: 'Process & Governance',
          userScore: process,
          industryAvg: industryBenchmark.process.average,
          topPerformers: industryBenchmark.process.leaders,
          description: 'AI governance, ethics frameworks, and process integration'
        },
        {
          category: 'Strategy & Leadership',
          userScore: strategy,
          industryAvg: industryBenchmark.strategy.average,
          topPerformers: industryBenchmark.strategy.leaders,
          description: 'Executive support, strategic vision, and investment commitment'
        }
      ];
      
      return res.json({
        success: true,
        benchmarks: benchmarkData
      });
    } catch (error) {
      console.error("Error generating industry benchmark comparison:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: error.issues[0].message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: "An error occurred while generating your industry comparison. Please try again."
      });
    }
  });

  // Gemini memory endpoints for chat history persistence
  app.post("/api/gemini-memory", async (req: Request, res: Response) => {
    try {
      const { email, chatId, messages } = req.body;
      
      if (!email || !chatId || !messages) {
        return res.status(400).json({
          success: false,
          error: "Email, chatId, and messages are required"
        });
      }
      
      // Get existing memory
      const existingMemory = await storage.getGeminiMemory(email, chatId);
      
      let result;
      
      if (existingMemory) {
        // Update existing memory
        result = await storage.updateGeminiMemory(email, chatId, messages);
      } else {
        // Create new memory
        result = await storage.createGeminiMemory({ email, chatId, messages });
      }
      
      return res.json({
        success: true,
        memory: result
      });
    } catch (error) {
      console.error("Error saving Gemini memory:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to save chat memory"
      });
    }
  });

  // Get Gemini memory by email and chatId
  app.get("/api/gemini-memory/:email/:chatId", async (req: Request, res: Response) => {
    try {
      const { email, chatId } = req.params;
      
      if (!email || !chatId) {
        return res.status(400).json({
          success: false,
          error: "Email and chatId are required"
        });
      }
      
      const memory = await storage.getGeminiMemory(email, chatId);
      
      if (!memory) {
        return res.json({
          success: true,
          memory: null
        });
      }
      
      return res.json({
        success: true,
        memory
      });
    } catch (error) {
      console.error("Error fetching Gemini memory:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch chat memory"
      });
    }
  });

  // Get all Gemini memories for an email
  app.get("/api/gemini-memory/:email", async (req: Request, res: Response) => {
    try {
      const { email } = req.params;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          error: "Email is required"
        });
      }
      
      const memories = await storage.getAllGeminiMemoriesByEmail(email);
      
      return res.json({
        success: true,
        memories
      });
    } catch (error) {
      console.error("Error fetching Gemini memories:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch chat memories"
      });
    }
  });

  // Get all sales leads (for admin/sales team) with search functionality
  app.get("/api/sales-leads", async (req: Request, res: Response) => {
    try {
      const { search, industry, email, domain } = req.query;
      
      // Get sales leads from the salesLeads table instead of assessments
      let salesLeads = await storage.getAllSalesLeads();
      
      // Add full recommendations by looking up the associated assessment
      // Match on both email AND timestamp (within 1 second window) for better reliability
      const assessments = await storage.getAllAssessments();
      
      salesLeads = salesLeads.map(lead => {
        // Find assessment matching email and timestamp (within 1 second)
        const matchingAssessment = assessments.find(a => 
          a.email === lead.email && 
          Math.abs(new Date(a.createdAt).getTime() - new Date(lead.submittedAt).getTime()) < 1000
        );
        
        return {
          ...lead,
          // Include full recommendations from associated assessment for View Details
          recommendations: matchingAssessment?.recommendations
        };
      });
      
      // Apply search filters
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        salesLeads = salesLeads.filter(lead => 
          lead.email.toLowerCase().includes(searchTerm) ||
          lead.industry.toLowerCase().includes(searchTerm) ||
          lead.strengths.some(strength => strength.toLowerCase().includes(searchTerm)) ||
          lead.improvements.some(improvement => improvement.toLowerCase().includes(searchTerm))
        );
      }
      
      if (industry) {
        salesLeads = salesLeads.filter(lead => lead.industry.toLowerCase() === (industry as string).toLowerCase());
      }
      
      if (email) {
        salesLeads = salesLeads.filter(lead => lead.email.toLowerCase().includes((email as string).toLowerCase()));
      }
      
      if (domain) {
        salesLeads = salesLeads.filter(lead => {
          const emailDomain = lead.email.split('@')[1];
          return emailDomain && emailDomain.toLowerCase().includes((domain as string).toLowerCase());
        });
      }
      
      // Sort by submission date (newest first)
      salesLeads.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
      
      return res.json({
        success: true,
        leads: salesLeads,
        totalLeads: salesLeads.length,
        summary: {
          totalAssessments: salesLeads.length,
          industriesRepresented: [...new Set(salesLeads.map(l => l.industry))],
          averageScore: salesLeads.reduce((sum, l) => sum + l.score, 0) / salesLeads.length || 0,
          recentLeads: salesLeads.slice(0, 10) // Last 10 submissions
        }
      });
    } catch (error) {
      console.error("Error getting sales leads:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to get sales leads"
      });
    }
  });

  // Delete individual sales lead
  app.delete("/api/sales-leads/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: "Invalid lead ID"
        });
      }
      
      const deleted = await storage.deleteSalesLead(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: "Lead not found"
        });
      }
      
      return res.json({
        success: true,
        message: "Lead deleted successfully"
      });
    } catch (error) {
      console.error("Error deleting sales lead:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to delete lead"
      });
    }
  });

  // Delete all sales leads (bulk delete)
  app.delete("/api/sales-leads", async (req: Request, res: Response) => {
    try {
      const deletedCount = await storage.deleteAllSalesLeads();
      
      return res.json({
        success: true,
        message: `Successfully deleted ${deletedCount} leads`,
        deletedCount
      });
    } catch (error) {
      console.error("Error deleting all sales leads:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to delete all leads"
      });
    }
  });

  // Delete selected sales leads by IDs
  app.post("/api/sales-leads/delete-selected", async (req: Request, res: Response) => {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          error: "Invalid or empty IDs array"
        });
      }
      
      const deletedCount = await storage.deleteSalesLeadsByIds(ids);
      
      return res.json({
        success: true,
        message: `Successfully deleted ${deletedCount} leads`,
        deletedCount
      });
    } catch (error) {
      console.error("Error deleting selected sales leads:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to delete selected leads"
      });
    }
  });

  // Update sales lead comment
  app.patch("/api/sales-leads/:id/comment", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { comments } = req.body;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: "Invalid lead ID"
        });
      }
      
      if (typeof comments !== 'string') {
        return res.status(400).json({
          success: false,
          error: "Comments must be a string"
        });
      }
      
      const updatedLead = await storage.updateSalesLeadComment(id, comments);
      
      if (!updatedLead) {
        return res.status(404).json({
          success: false,
          error: "Lead not found"
        });
      }
      
      return res.json({
        success: true,
        lead: updatedLead
      });
    } catch (error) {
      console.error("Error updating sales lead comment:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to update comment"
      });
    }
  });

  // Export sales leads as CSV
  app.get("/api/sales-leads/export", async (req: Request, res: Response) => {
    try {
      const { search, industry, email, domain } = req.query;
      
      const assessments = await storage.getAllAssessments();
      
      // Format assessments as sales leads (same filtering logic as GET /api/sales-leads)
      let salesLeads = assessments.map(assessment => ({
        id: assessment.id,
        email: assessment.email,
        industry: assessment.industry,
        score: assessment.score,
        submittedAt: assessment.createdAt,
        quadrants: assessment.recommendations.quadrants,
        strengths: assessment.recommendations.strengths,
        improvements: assessment.recommendations.improvements,
      }));
      
      // Apply same search filters
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        salesLeads = salesLeads.filter(lead => 
          lead.email.toLowerCase().includes(searchTerm) ||
          lead.industry.toLowerCase().includes(searchTerm) ||
          lead.strengths.some(strength => strength.toLowerCase().includes(searchTerm)) ||
          lead.improvements.some(improvement => improvement.toLowerCase().includes(searchTerm))
        );
      }
      
      if (industry) {
        salesLeads = salesLeads.filter(lead => lead.industry.toLowerCase() === (industry as string).toLowerCase());
      }
      
      if (email) {
        salesLeads = salesLeads.filter(lead => lead.email.toLowerCase().includes((email as string).toLowerCase()));
      }
      
      if (domain) {
        salesLeads = salesLeads.filter(lead => {
          const emailDomain = lead.email.split('@')[1];
          return emailDomain && emailDomain.toLowerCase().includes((domain as string).toLowerCase());
        });
      }
      
      // Generate CSV
      const csvHeaders = [
        'ID',
        'Email',
        'Industry',
        'Score',
        'Technology %',
        'People %',
        'Process %',
        'Strategy %',
        'Strengths',
        'Improvements',
        'Submitted At'
      ].join(',');
      
      const csvRows = salesLeads.map(lead => [
        lead.id,
        `"${lead.email}"`,
        `"${lead.industry}"`,
        lead.score,
        lead.quadrants.technology,
        lead.quadrants.people,
        lead.quadrants.process,
        lead.quadrants.strategy,
        `"${lead.strengths.join('; ')}"`,
        `"${lead.improvements.join('; ')}"`,
        new Date(lead.submittedAt).toISOString()
      ].join(','));
      
      const csv = [csvHeaders, ...csvRows].join('\n');
      
      // Set response headers for CSV download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="sales-leads-${new Date().toISOString().split('T')[0]}.csv"`);
      
      return res.send(csv);
    } catch (error) {
      console.error("Error exporting sales leads:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to export leads"
      });
    }
  });

  // Export sales leads to Excel
  app.get("/api/sales-leads/export-excel", async (req: Request, res: Response) => {
    try {
      const XLSX = await import('xlsx');
      const { search, industry, email, domain } = req.query;
      
      const assessments = await storage.getAllAssessments();
      
      // Format assessments as sales leads (same filtering logic as CSV export)
      let salesLeads = assessments.map(assessment => ({
        id: assessment.id,
        email: assessment.email,
        industry: assessment.industry,
        score: assessment.score,
        submittedAt: assessment.createdAt,
        quadrants: assessment.recommendations.quadrants,
        strengths: assessment.recommendations.strengths,
        improvements: assessment.recommendations.improvements,
      }));
      
      // Apply same search filters
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        salesLeads = salesLeads.filter(lead => 
          lead.email.toLowerCase().includes(searchTerm) ||
          lead.industry.toLowerCase().includes(searchTerm) ||
          lead.strengths.some(strength => strength.toLowerCase().includes(searchTerm)) ||
          lead.improvements.some(improvement => improvement.toLowerCase().includes(searchTerm))
        );
      }
      
      if (industry) {
        salesLeads = salesLeads.filter(lead => lead.industry.toLowerCase() === (industry as string).toLowerCase());
      }
      
      if (email) {
        salesLeads = salesLeads.filter(lead => lead.email.toLowerCase().includes((email as string).toLowerCase()));
      }
      
      if (domain) {
        salesLeads = salesLeads.filter(lead => {
          const emailDomain = lead.email.split('@')[1];
          return emailDomain && emailDomain.toLowerCase().includes((domain as string).toLowerCase());
        });
      }
      
      // Convert data to Excel format
      const excelData = salesLeads.map(lead => ({
        'ID': lead.id,
        'Email': lead.email,
        'Industry': lead.industry,
        'Score': lead.score,
        'Technology %': lead.quadrants.technology,
        'People %': lead.quadrants.people,
        'Process %': lead.quadrants.process,
        'Strategy %': lead.quadrants.strategy,
        'Strengths': lead.strengths.join('; '),
        'Improvements': lead.improvements.join('; '),
        'Submitted At': new Date(lead.submittedAt).toISOString()
      }));
      
      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);
      
      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Sales Leads');
      
      // Generate Excel file buffer
      const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      
      // Set response headers for Excel download
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="sales-leads-${new Date().toISOString().split('T')[0]}.xlsx"`);
      
      return res.send(excelBuffer);
    } catch (error) {
      console.error("Error exporting sales leads to Excel:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to export leads to Excel"
      });
    }
  });

  return httpServer;
}