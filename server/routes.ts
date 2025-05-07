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

// Cache for pre-generated industry questions to improve performance
const industryQuestionsCache: Record<string, any> = {};

// Helper functions for industry questions caching
function getCachedQuestions(industry: string): any | null {
  if (industryQuestionsCache[industry]) {
    console.log(`Serving cached questions for ${industry} industry from memory`);
    return industryQuestionsCache[industry];
  }
  return null;
}

function cacheQuestions(industry: string, questions: any): void {
  industryQuestionsCache[industry] = questions;
  console.log(`Cached questions for ${industry} industry in memory`);
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Email validation endpoint
  app.post("/api/validate-email", async (req: Request, res: Response) => {
    try {
      const { email } = req.body;

      // Validate the email
      const result = emailSchema.safeParse({ email });
      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid email format"
        });
      }

      // Check if assessment already exists for this email
      const existingAssessment = await storage.getAssessmentByEmail(email);

      return res.json({
        success: true,
        exists: !!existingAssessment,
        email
      });
    } catch (error) {
      console.error("Error validating email:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to validate email"
      });
    }
  });

  // Industry validation endpoint
  app.post("/api/validate-industry", async (req: Request, res: Response) => {
    try {
      const { industry } = req.body;

      // Validate the industry
      const result = industrySchema.safeParse({ industry });
      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid industry"
        });
      }

      return res.json({
        success: true,
        industry
      });
    } catch (error) {
      console.error("Error validating industry:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to validate industry"
      });
    }
  });

  // Assessment submission endpoint
  app.post("/api/submit-assessment", async (req: Request, res: Response) => {
    try {
      const { email, industry, answers } = req.body;

      if (!email || !industry || !answers) {
        return res.status(400).json({
          success: false,
          error: "Missing required fields: email, industry, answers"
        });
      }

      // Validate email and industry
      const emailResult = emailSchema.safeParse({ email });
      const industryResult = industrySchema.safeParse({ industry });
      const answersResult = answersSchema.safeParse({ answers });

      if (!emailResult.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid email format"
        });
      }

      if (!industryResult.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid industry"
        });
      }

      if (!answersResult.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid answers format"
        });
      }

      // Calculate scores
      let totalScore = 0;
      try {
        Object.values(answers).forEach((value: number) => {
          totalScore += value;
        });
      } catch (scoreError) {
        console.error("Error calculating scores:", scoreError);
        return res.status(500).json({ success: false, error: "Failed to calculate scores" });
      }


      // Assume each answer is on a scale of 1-5 and we have 10 questions
      const questionCount = Object.keys(answers).length;
      const maxPossibleScore = questionCount * 5;
      const normalizedScore = Math.round((totalScore / maxPossibleScore) * 100);

      // Calculate quadrant scores (simplified for this example)
      const technologyKeys = ["1", "5", "8"]; // Questions related to technology
      const peopleKeys = ["2", "3", "10"];    // Questions related to people
      const processKeys = ["4", "6", "9"];    // Questions related to process
      const strategyKeys = ["7"];             // Questions related to strategy

      function calculateQuadrantScore(keys: string[]): number {
        let quadrantTotal = 0;
        keys.forEach(key => {
          if (answers[key]) {
            quadrantTotal += answers[key];
          }
        });
        const quadrantMax = keys.length * 5;
        return Math.round((quadrantTotal / quadrantMax) * 100);
      }

      const technologyScore = calculateQuadrantScore(technologyKeys);
      const peopleScore = calculateQuadrantScore(peopleKeys);
      const processScore = calculateQuadrantScore(processKeys);
      const strategyScore = calculateQuadrantScore(strategyKeys);

      // Store or update the assessment
      const existingAssessment = await storage.getAssessmentByEmail(email);

      let assessment;
      try {
        if (existingAssessment) {
          // For now, we'll just create a new assessment
          // In a real application, you might want to update the existing one
          assessment = await storage.createAssessment({
            email,
            industry,
            answers,
            overallScore: normalizedScore,
            quadrantScores: {
              technology: technologyScore,
              people: peopleScore,
              process: processScore,
              strategy: strategyScore
            },
            recommendations: null,
            status: "completed",
            completedAt: new Date(),
            linkedinUrl: ""
          });
        } else {
          assessment = await storage.createAssessment({
            email,
            industry,
            answers,
            overallScore: normalizedScore,
            quadrantScores: {
              technology: technologyScore,
              people: peopleScore,
              process: processScore,
              strategy: strategyScore
            },
            recommendations: null,
            status: "completed",
            completedAt: new Date(),
            linkedinUrl: ""
          });
        }
      } catch (assessmentError) {
        console.error("Error creating/updating assessment:", assessmentError);
        return res.status(500).json({ success: false, error: "Failed to create/update assessment" });
      }

      return res.json({
        success: true,
        assessment: {
          email: assessment.email,
          industry: assessment.industry,
          overallScore: assessment.overallScore,
          quadrantScores: assessment.quadrantScores,
          status: assessment.status,
          completedAt: assessment.completedAt,
          linkedinUrl: assessment.linkedinUrl || ""
        }
      });
    } catch (error) {
      console.error("Error submitting assessment:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to submit assessment"
      });
    }
  });

  // Get assessment by email
  app.get("/api/assessment/:email", async (req: Request, res: Response) => {
    try {
      const { email } = req.params;

      // Validate the email
      const result = emailSchema.safeParse({ email });
      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid email format"
        });
      }

      const assessment = await storage.getAssessmentByEmail(email);

      if (!assessment) {
        return res.status(404).json({
          success: false,
          error: "Assessment not found"
        });
      }

      return res.json({
        success: true,
        assessment: {
          email: assessment.email,
          industry: assessment.industry,
          overallScore: assessment.overallScore,
          quadrantScores: assessment.quadrantScores,
          recommendations: assessment.recommendations,
          status: assessment.status,
          completedAt: assessment.completedAt,
          linkedinUrl: assessment.linkedinUrl || ""
        }
      });
    } catch (error) {
      console.error("Error fetching assessment:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch assessment"
      });
    }
  });

  // Generate and download PDF
  app.get("/api/assessment/:email/pdf", async (req: Request, res: Response) => {
    try {
      const { email } = req.params;

      // Validate the email
      const result = emailSchema.safeParse({ email });
      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid email format"
        });
      }

      const assessment = await storage.getAssessmentByEmail(email);

      if (!assessment) {
        return res.status(404).json({
          success: false,
          error: "Assessment not found"
        });
      }

      // Import is done dynamically to avoid dependency issues
      const { generateAssessmentPDF } = await import('./pdf-generator');

      // Generate the PDF
      const pdfBuffer = await generateAssessmentPDF(assessment);

      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="assessment-${email}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);

      // Send the PDF
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to generate PDF"
      });
    }
  });

  // Update LinkedIn URL
  app.post("/api/update-linkedin", async (req: Request, res: Response) => {
    try {
      const { email, linkedinUrl } = req.body;

      if (!email || !linkedinUrl) {
        return res.status(400).json({
          success: false,
          error: "Missing required fields: email, linkedinUrl"
        });
      }

      // Validate email and linkedinUrl
      const emailResult = emailSchema.safeParse({ email });
      const linkedinResult = linkedinSchema.safeParse({ linkedinUrl });

      if (!emailResult.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid email format"
        });
      }

      if (!linkedinResult.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid LinkedIn URL format"
        });
      }

      // Update the LinkedIn URL for the assessment
      const updatedAssessment = await storage.updateAssessmentLinkedin(email, linkedinUrl);

      if (!updatedAssessment) {
        return res.status(404).json({
          success: false,
          error: "Assessment not found"
        });
      }

      return res.json({
        success: true,
        assessment: {
          email: updatedAssessment.email,
          linkedinUrl: updatedAssessment.linkedinUrl
        }
      });
    } catch (error) {
      console.error("Error updating LinkedIn URL:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to update LinkedIn URL"
      });
    }
  });

  // Industry-specific questions endpoint with tiered caching
  app.get("/api/industry-questions/:industry", async (req: Request, res: Response) => {
    try {
      const { industry } = req.params;

      // Validate the industry
      const result = industrySchema.safeParse({ industry });
      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid industry"
        });
      }

      // TIER 1: Check memory cache first (fastest)
      const cachedQuestions = getCachedQuestions(industry);
      if (cachedQuestions) {
        return res.json({
          success: true,
          questions: cachedQuestions,
          source: "memory_cache"
        });
      }

      // TIER 2: Check database if not in memory
      const questionsFromDB = await storage.getIndustryQuestions(industry);
      if (questionsFromDB) {
        // Update memory cache and return from DB
        cacheQuestions(industry, questionsFromDB.questionSet);
        return res.json({
          success: true,
          questions: questionsFromDB.questionSet,
          source: "database"
        });
      }

      // TIER 3: Generate new questions if not in cache or database
      console.log(`Generating new questions for ${industry} industry`);

      // Default questions template - 10 questions
      const baseQuestions = [
        {
          id: 1,
          category: 'Data Infrastructure',
          question: `What is the current level of data infrastructure in your ${industry} organization?`,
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
          question: `How would you rate your ${industry} organization's technical AI expertise?`,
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
          question: `How would you rate the quality and accessibility of your ${industry} organization's data?`,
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
          question: `What level of AI governance and ethics frameworks does your ${industry} organization have?`,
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
          question: `How would you characterize executive support for AI initiatives in your ${industry} organization?`,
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
          question: `How prepared is your ${industry} technical infrastructure for AI implementation?`,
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
          question: `How would you rate your ${industry} organization's culture of experimentation and innovation?`,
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

      try {
        // Create questionSet and store in database
        const questionSet = { questions: baseQuestions };
        try {
          await storage.createIndustryQuestions({
            industry,
            questionSet
          });
        } catch (dbError) {
          console.error("Error storing questions in DB:", dbError);
          return res.status(500).json({ success: false, error: "Failed to store industry questions" });
        }

        // Cache the questions for future requests
        cacheQuestions(industry, questionSet);

        return res.json({
          success: true,
          questions: questionSet,
          source: "generated"
        });
      } catch (innerError) {
        console.error("Error generating industry questions:", innerError);
        return res.status(500).json({
          success: false,
          error: "Failed to generate industry-specific questions"
        });
      }
    } catch (outerError) {
      console.error("Error in industry questions endpoint:", outerError);
      return res.status(500).json({
        success: false,
        error: "An unexpected error occurred"
      });
    }
  });

  // Industry Benchmarks API
  app.post("/api/industry-benchmarks", async (req: Request, res: Response) => {
    try {
      const { industry, userScores } = req.body;

      if (!industry || !userScores) {
        return res.status(400).json({
          success: false,
          error: "Missing required fields: industry and userScores"
        });
      }

      // Validate industry
      const result = industrySchema.safeParse({ industry });
      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid industry"
        });
      }

      // Use Gemini to generate industry-specific benchmark data
      let benchmarkData = [];

      if (GEMINI_API_KEY) {
        try {
          // Initialize Gemini model
          const model = geminiAI.getGenerativeModel({ model: "gemini-1.5-flash" });

          // Create the prompt for generating benchmark data
          const prompt = `Generate accurate industry benchmark data for AI adoption in the ${industry} industry.

          Given the user's current scores:
          - Technology & Data: ${userScores.technology}%
          - People & Culture: ${userScores.people}%
          - Process & Governance: ${userScores.process}%
          - Strategy & Leadership: ${userScores.strategy}%

          For each category, provide the following:
          1. The average score for the ${industry} industry (industryAvg)
          2. The average score for top performers in the ${industry} industry (topPerformers)
          3. A brief description of what each category measures

          Make sure the industryAvg is realistic and slightly lower than the user's score in most cases.
          Make sure the topPerformers score is always higher than both the user's score and industry average.

          Use your knowledge of AI adoption in the ${industry} industry to provide accurate benchmarks.

          Format the response as a JSON array: 
          [
            {
              "category": "Technology & Data",
              "userScore": ${userScores.technology},
              "industryAvg": number,
              "topPerformers": number,
              "description": "string"
            },
            ... (repeat for other categories)
          ]

          Ensure all values are reasonable and the JSON is valid.`;

          // Generate content with Gemini
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const jsonContent = response.text();

          try {
            const parsedResult = JSON.parse(jsonContent);
            if (Array.isArray(parsedResult) && parsedResult.length > 0) {
              benchmarkData = parsedResult;
            }
          } catch (jsonError) {
            console.error("Error parsing Gemini response as JSON:", jsonError);
            // Will fall back to generated data below
          }
        } catch (geminiError: any) {
          console.error("Gemini API error:", geminiError?.message || "Unknown error");
          // Will fall back to generated data below
        }
      }

      // If we couldn't generate data with Gemini, use a fallback
      if (benchmarkData.length === 0) {
        type IndustryKey = 'retail' | 'government' | 'banking' | 'insurance' | 'healthplans' | 'hospitals' | 'laboratories';

        const industryMultipliers: Record<IndustryKey, number> = {
          'retail': 0.9,
          'government': 0.85,
          'banking': 1.1,
          'insurance': 1.0,
          'healthplans': 0.95,
          'hospitals': 0.9,
          'laboratories': 1.05
        };

        const industryMultiplier = (industry in industryMultipliers) 
          ? industryMultipliers[industry as IndustryKey] 
          : 1.0;

        // Generate reasonable benchmark data
        const technologyVariance = Math.random() * 10 + 5; // Random number between 5-15
        const peopleVariance = Math.random() * 10 + 5;
        const processVariance = Math.random() * 10 + 5;
        const strategyVariance = Math.random() * 10 + 5;

        benchmarkData = [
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

      return res.json({
        success: true,
        benchmarks: benchmarkData
      });
    } catch (error) {
      console.error("Error generating industry benchmarks:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to generate industry benchmarks"
      });
    }
  });

  // Gemini Memory Persistence API
  app.post("/api/gemini-memory", async (req: Request, res: Response) => {
    try {
      const { email, chatId, messages } = req.body;

      if (!email || !chatId || !messages || !Array.isArray(messages)) {
        return res.status(400).json({
          success: false,
          error: "Invalid request. Required fields: email, chatId, messages (array)"
        });
      }

      // Check if memory already exists
      const existingMemory = await storage.getGeminiMemory(email, chatId);

      let result;
      try {
        if (existingMemory) {
          // Update existing memory
          result = await storage.updateGeminiMemory(email, chatId, messages);
        } else {
          // Create new memory
          result = await storage.createGeminiMemory({
            email,
            chatId,
            messages
          });
        }
      } catch (memoryError) {
        console.error("Error creating/updating Gemini memory:", memoryError);
        return res.status(500).json({ success: false, error: "Failed to create/update Gemini memory" });
      }

      return res.json({
        success: true,
        memory: result
      });
    } catch (error) {
      console.error("Error saving Gemini memory:", error);
      return res.status(500).json({
        success: false,
        error: "Error saving Gemini memory"
      });
    }
  });

  app.get("/api/gemini-memory/:email/:chatId", async (req: Request, res: Response) => {
    try {
      const { email, chatId } = req.params;

      const memory = await storage.getGeminiMemory(email, chatId);

      if (!memory) {
        return res.status(404).json({
          success: false,
          error: "Memory not found"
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
        error: "Error fetching Gemini memory"
      });
    }
  });

  app.get("/api/gemini-memory/:email", async (req: Request, res: Response) => {
    try {
      const { email } = req.params;

      const memories = await storage.getAllGeminiMemoriesByEmail(email);

      return res.json({
        success: true,
        memories
      });
    } catch (error) {
      console.error("Error fetching Gemini memories:", error);
      return res.status(500).json({
        success: false,
        error: "Error fetching Gemini memories"
      });
    }
  });

  return httpServer;
}