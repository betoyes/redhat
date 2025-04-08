import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { emailSchema, industrySchema, answersSchema, linkedinSchema } from "@shared/schema";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

// Initialize Google Generative AI
const API_KEY = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Validate corporate email
  app.post("/api/validate-email", async (req: Request, res: Response) => {
    try {
      const { email } = emailSchema.parse(req.body);
      res.json({ valid: true, email });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ valid: false, error: error.issues[0].message });
      } else {
        res.status(500).json({ valid: false, error: "An unexpected error occurred" });
      }
    }
  });

  // Validate industry selection
  app.post("/api/validate-industry", async (req: Request, res: Response) => {
    try {
      const { industry } = industrySchema.parse(req.body);
      res.json({ valid: true, industry });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ valid: false, error: error.issues[0].message });
      } else {
        res.status(500).json({ valid: false, error: "An unexpected error occurred" });
      }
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
      
      // Generate recommendations using Gemini AI
      let recommendations: any[] = [];
      
      try {
        if (API_KEY) {
          const model = genAI.getGenerativeModel({ model: "gemini-pro" });
          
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
          - detail: Additional implementation details (1-2 sentences)
          
          Return the response as a valid JSON array of 3 recommendation objects, without any additional text.`;
          
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const text = response.text();
          
          try {
            recommendations = JSON.parse(text);
          } catch (e) {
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
      
      // Generate short term and medium term action plans
      const shortTermActions = [
        "Conduct data inventory and quality assessment",
        "Develop AI governance framework",
        "Implement training program for leaders"
      ];
      
      const mediumTermActions = [
        "Establish AI center of excellence",
        "Develop centralized data infrastructure",
        "Implement industry-specific pilot projects"
      ];
      
      // Create assessment record
      const assessmentData = {
        email,
        industry,
        answers,
        score: normalizedScore,
        recommendations: {
          overallScore: normalizedScore,
          strengths,
          improvements,
          quadrants,
          specificRecommendations: recommendations,
          shortTermActions,
          mediumTermActions
        }
        // createdAt is handled by default value in the schema
      };
      
      await storage.createAssessment(assessmentData);
      
      res.json({
        success: true,
        assessment: {
          email,
          industry,
          score: normalizedScore,
          strengths,
          improvements,
          quadrants,
          recommendations,
          shortTermActions,
          mediumTermActions
        }
      });
      
    } catch (error) {
      console.error("Assessment submission error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ success: false, error: error.issues[0].message });
      } else {
        res.status(500).json({ success: false, error: "An unexpected error occurred" });
      }
    }
  });

  // Get assessment results for an email
  app.get("/api/assessment/:email", async (req: Request, res: Response) => {
    try {
      const email = req.params.email;
      const assessment = await storage.getAssessmentByEmail(email);
      
      if (!assessment) {
        return res.status(404).json({ success: false, error: "Assessment not found" });
      }
      
      res.json({
        success: true,
        assessment
      });
      
    } catch (error) {
      console.error("Error retrieving assessment:", error);
      res.status(500).json({ success: false, error: "An unexpected error occurred" });
    }
  });

  // Validate and update LinkedIn URL
  app.post("/api/update-linkedin", async (req: Request, res: Response) => {
    try {
      const { email, linkedinUrl } = req.body;
      
      // Validate email
      emailSchema.parse({ email });
      
      // Validate LinkedIn URL
      linkedinSchema.parse({ linkedinUrl });
      
      // Check if assessment exists
      const existingAssessment = await storage.getAssessmentByEmail(email);
      if (!existingAssessment) {
        return res.status(404).json({ success: false, error: "Assessment not found" });
      }
      
      // Update LinkedIn URL
      const updatedAssessment = await storage.updateAssessmentLinkedin(email, linkedinUrl);
      
      res.json({
        success: true,
        linkedinUrl,
        canDownload: true
      });
      
    } catch (error) {
      console.error("LinkedIn URL update error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ success: false, error: error.issues[0].message });
      } else {
        res.status(500).json({ success: false, error: "An unexpected error occurred" });
      }
    }
  });

  return httpServer;
}
