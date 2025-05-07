import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { emailSchema, industrySchema, answersSchema, linkedinSchema } from "@shared/schema";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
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
          const model = geminiAI.getGenerativeModel({ model: "gemini-1.5-flash" });
          
          const prompt = `Adapt these general AI assessment questions to be HIGHLY SPECIFIC to the ${industry} industry. 
          Focus on AI use cases, challenges, and opportunities unique to the ${industry} sector.
          
          IMPORTANT REQUIREMENTS:
          1. Make ALL questions industry-specific with actual ${industry} terminology and use cases
          2. Include at least 3 questions specifically about Agentic AI and Autonomous AI systems relevant to the ${industry} industry
          3. Include questions about AI maturity and readiness specific to ${industry}
          4. Include questions about regulatory and compliance considerations in ${industry}
          5. Reference specific ${industry} processes and workflows in questions
          
          DEFINITIONS:
          - Agentic AI refers to systems that can act with agency on behalf of users, making decisions and executing tasks autonomously
          - Autonomous AI refers to systems that can operate independently without human intervention
          
          GOOD EXAMPLES:
          - For healthcare: "How prepared is your hospital for implementing autonomous diagnostic AI that can operate without physician oversight to analyze medical imaging for early disease detection?"
          - For retail: "What is your organization's readiness level for deploying agentic AI shopping assistants that can complete entire purchase journeys for customers, from product recommendation to checkout?"
          - For banking: "To what extent has your bank implemented AI-powered fraud detection systems that can autonomously flag suspicious transactions and take preventative actions?"
          
          BAD EXAMPLES (too generic):
          - "How would you rate your organization's AI strategy?"
          - "What is your company's data quality level?"
          
          Keep the same structure but make questions, descriptions, and options HIGHLY SPECIFIC to ${industry}-related AI use cases, using industry terminology and referencing actual industry processes.
          
          Original questions: ${JSON.stringify(defaultQuestions, null, 2)}
          
          Return just the JSON object with the adapted questions in the 'questions' field, maintaining the exact same structure as the original. The response must be JSON data that can be parsed directly.`;
          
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
      
      // Generate recommendations using Gemini
      let recommendations: any[] = [];
      
      try {
        if (GEMINI_API_KEY) {
          // Initialize Gemini model
          const model = geminiAI.getGenerativeModel({ model: "gemini-1.5-flash" });
          
          const prompt = `You are an AI adoption consultant. Generate 3 specific, actionable recommendations for a company in the ${industry} industry looking to adopt AI. 
          Their overall AI readiness score is ${normalizedScore}/100.
          Their quadrant scores are:
          - Technology and Data: ${quadrants.technology}%
          - People and Culture: ${quadrants.people}%
          - Processes and Governance: ${quadrants.process}%
          - Strategy and Leadership: ${quadrants.strategy}%
          
          Their strengths are: ${strengths.join(', ')}
          Areas they need to improve: ${improvements.join(', ')}
          
          Format each recommendation as a JSON object with these fields:
          - title: A short, specific title for the recommendation
          - description: A 1-2 sentence description of the recommendation
          - detail: Implementation details for the recommendation
          
          THE MOST IMPORTANT PART: YOU MUST ALWAYS INCLUDE A COMPREHENSIVE DETAILED ACTION PLAN with the following components:
          
          1. SHORT TERM ACTIONS (3-6 months):
          At least 3 specific actions, each containing:
          - action: The specific action to take
          - details: Comprehensive steps for implementation (at least 2 sentences)
          - timeline: Expected timeline for completion
          - expectedOutcome: The specific measurable outcome of this action
          - caseStudy: A relevant case study with company name, industry, specific outcome metrics, and ROI with dollar amounts when possible
          
          2. MEDIUM TERM ACTIONS (6-12 months):
          At least 3 specific actions with the same detailed structure as short-term actions
          
          3. POTENTIAL ROI IMPACT:
          - A summary of potential ROI
          - At least 4 specific metrics with descriptions, potential improvement percentages, industry references, and measurement KPIs
          
          4. KEY METRICS TO TRACK IMPLEMENTATION:
          Specific KPIs for each category (Technology, People, Process, Strategy)
          
          Return the response as a valid JSON array of 3 recommendation objects with all the above components. The response must be parseable JSON with no explanatory text.`;
          
          // Generate content with Gemini
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const text = response.text();
          
          try {
            // Extract JSON from the response (Gemini sometimes adds explanations)
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            const jsonText = jsonMatch ? jsonMatch[0] : text;
            
            // Parse the JSON response
            const jsonResponse = JSON.parse(jsonText);
            
            // Check if the response is an array or has a recommendations array
            recommendations = Array.isArray(jsonResponse) ? jsonResponse : 
                            (jsonResponse.recommendations || jsonResponse.items || Object.values(jsonResponse)[0] || []);
                            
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
      
      // Create detailed recommendation data structure
      const recommendationData = {
        overallScore: normalizedScore,
        strengths,
        improvements,
        quadrants,
        specificRecommendations: recommendations,
        shortTermActions: recommendations.map(r => r.title), // For backward compatibility
        mediumTermActions: recommendations.map(r => r.title), // For backward compatibility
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
      
      // Save assessment to database
      const assessmentData = {
        email,
        industry,
        score: normalizedScore,
        answers,
        quadrants,
        recommendations: recommendationData
      };
      
      // Check if assessment already exists
      const existingAssessment = await storage.getAssessmentByEmail(email);
      
      let assessment;
      
      if (existingAssessment) {
        // Update existing assessment
        assessment = await storage.updateAssessment(email, assessmentData);
      } else {
        // Create new assessment
        assessment = await storage.createAssessment(assessmentData);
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
      
      // Generate PDF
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
      const { industry, score } = req.body;
      
      // Validate industry
      industrySchema.parse({ industry });
      
      // Validate score (should be between 0-100)
      if (typeof score !== 'number' || score < 0 || score > 100) {
        return res.status(400).json({
          success: false,
          error: "Invalid score. Score must be a number between 0 and 100."
        });
      }
      
      // Industry benchmark data
      type IndustryKey = 'retail' | 'government' | 'banking' | 'insurance' | 'healthplans' | 'hospitals' | 'laboratories';
      
      const benchmarks: Record<IndustryKey, { average: number, leaders: number, laggards: number }> = {
        retail: { average: 47, leaders: 72, laggards: 28 },
        government: { average: 39, leaders: 65, laggards: 24 },
        banking: { average: 56, leaders: 78, laggards: 35 },
        insurance: { average: 52, leaders: 76, laggards: 32 },
        healthplans: { average: 45, leaders: 70, laggards: 28 },
        hospitals: { average: 43, leaders: 68, laggards: 26 },
        laboratories: { average: 51, leaders: 76, laggards: 34 }
      };
      
      // Get benchmark for the specified industry, defaulting to retail if not found
      const benchmark = benchmarks[industry as IndustryKey] || benchmarks.retail;
      
      // Compare user's score with industry benchmarks
      const comparison = {
        yourScore: score,
        industryAverage: benchmark.average,
        industryLeaders: benchmark.leaders,
        industryLaggards: benchmark.laggards,
        percentileEstimate: calculatePercentile(score, benchmark)
      };
      
      return res.json({
        success: true,
        comparison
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

  // Helper function to calculate percentile
  function calculatePercentile(score: number, benchmark: { average: number, leaders: number, laggards: number }): number {
    if (score >= benchmark.leaders) {
      // Score is at or above leaders
      return 90 + ((score - benchmark.leaders) / (100 - benchmark.leaders)) * 10;
    } else if (score >= benchmark.average) {
      // Score is between average and leaders
      return 50 + ((score - benchmark.average) / (benchmark.leaders - benchmark.average)) * 40;
    } else if (score >= benchmark.laggards) {
      // Score is between laggards and average
      return 10 + ((score - benchmark.laggards) / (benchmark.average - benchmark.laggards)) * 40;
    } else {
      // Score is below laggards
      return (score / benchmark.laggards) * 10;
    }
  }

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

  return httpServer;
}