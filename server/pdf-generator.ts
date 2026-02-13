import PDFDocument from 'pdfkit';
import { Assessment } from '@shared/schema';
import path from 'path';
import fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';

// Function that uploads PDF to webhook instead of saving locally
export async function generateAndUploadAssessmentPDF(assessment: Assessment): Promise<{ buffer: Buffer; webhookResponse: any }> {
  // Generate PDF buffer
  const buffer = await generateAssessmentPDF(assessment);
  
  // Create filename for upload
  const timestamp = new Date().getTime();
  const safeEmail = assessment.email.replace(/[^a-zA-Z0-9@.-]/g, '_');
  const filename = `ai-assessment-${safeEmail}.pdf`;
  
  try {
    // Upload to webhook
    const webhookResponse = await uploadPDFToWebhook(buffer, filename, assessment.email);
    
    return {
      buffer,
      webhookResponse
    };
  } catch (error) {
    console.error('Failed to upload PDF to webhook:', error);
    throw new Error(`Webhook upload failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Function to upload PDF to the webhook API
async function uploadPDFToWebhook(pdfBuffer: Buffer, fileName: string, customerEmail: string): Promise<any> {
  const webhookUrl = 'https://ai-automation.cloud.skalena.com.br/webhook/34c5499d-8f52-43a0-b2ea-5d8a881f96ac';
  
  // Create form data
  const formData = new FormData();
  formData.append('fileName', pdfBuffer, {
    filename: fileName,
    contentType: 'application/pdf'
  });
  formData.append('customerEmail', customerEmail);
  
  try {
    const response = await axios.post(webhookUrl, formData, {
      headers: {
        ...formData.getHeaders()
      },
      timeout: 30000 // 30 second timeout
    });
    
    console.log('PDF uploaded successfully to webhook:', response.status);
    return response.data;
  } catch (error) {
    console.error('Webhook upload error:', error.response?.data || error.message);
    throw error;
  }
}

// Enhanced function that saves PDF to disk and returns both buffer and file path (kept for backward compatibility)
export async function generateAndSaveAssessmentPDF(assessment: Assessment): Promise<{ buffer: Buffer; filePath: string }> {
  // Create unique filename based on email and timestamp
  const timestamp = new Date().getTime();
  const safeEmail = assessment.email.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `assessment_${safeEmail}_${timestamp}.pdf`;
  const uploadsDir = path.join(process.cwd(), 'uploads', 'assessments');
  const filePath = path.join(uploadsDir, filename);
  
  // Ensure the uploads directory exists
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  // Generate PDF buffer
  const buffer = await generateAssessmentPDF(assessment);
  
  // Save to file
  fs.writeFileSync(filePath, buffer);
  
  // Return relative path for database storage
  const relativePath = path.join('uploads', 'assessments', filename);
  
  return {
    buffer,
    filePath: relativePath
  };
}

export async function generateAssessmentPDF(assessment: Assessment): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margins: { top: 60, bottom: 80, left: 60, right: 60 },
        size: 'A4',
        info: {
          Title: `AI Readiness Assessment - ${assessment.industry}`,
          Author: 'Skalena',
          Subject: 'AI Readiness Assessment Report',
          Keywords: 'AI, assessment, readiness, report, Skalena'
        }
      });

      // Define fonts
      const fonts = {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold'
      };

      // Colors - Red Hat branding
      const colors = {
        primary: '#000000',
        secondary: '#333333',
        light: '#666666',
        redhat: '#EE0000'
      };

      // Helper functions - simplified without page tracking
      const addSection = (title: string, content: string) => {
        doc.fontSize(14)
           .font(fonts.bold)
           .fillColor(colors.redhat)
           .text(title, { align: 'left' })
           .moveDown(0.5);

        doc.fontSize(11)
           .font(fonts.normal)
           .fillColor(colors.primary)
           .text(content, { 
             align: 'left',
             width: doc.page.width - 120,
             lineGap: 2
           })
           .moveDown(1);
      };

      const addBulletPoint = (text: string) => {
        doc.fontSize(11)
           .font(fonts.normal)
           .fillColor(colors.primary)
           .text(`• ${text}`, { 
             align: 'left',
             width: doc.page.width - 140,
             indent: 20,
             lineGap: 2
           })
           .moveDown(0.3);
      };

      // Title page
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.redhat)
         .text('SKALENA', { align: 'left' })
         .moveDown(0.3);
      
      doc.fontSize(12)
         .font(fonts.normal)
         .fillColor(colors.redhat)
         .text('Red Hat Authorized AI Solutions Partner')
         .moveDown(0.3);

      doc.fontSize(10)
         .font(fonts.normal)
         .fillColor(colors.light)
         .text('Reselling & Implementing Red Hat AI Solutions')
         .moveDown(2);

      // Main title
      doc.fontSize(26)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text('AI Readiness Assessment Report', { align: 'center' })
         .moveDown(1);

      // Assessment details
      doc.fontSize(16)
         .font(fonts.normal)
         .fillColor(colors.primary)
         .text(`Industry: ${assessment.industry}`, { align: 'center' })
         .moveDown(0.5);

      doc.fontSize(14)
         .text(`Generated for: ${assessment.email}`, { align: 'center' })
         .moveDown(0.5);

      doc.fontSize(12)
         .fillColor(colors.secondary)
         .text(`Date: ${new Date().toLocaleDateString()}`, { align: 'center' })
         .moveDown(2);

      // Parse recommendations
      const recommendations = typeof assessment.recommendations === 'string' 
        ? JSON.parse(assessment.recommendations) 
        : assessment.recommendations;

      // Overall score section
      doc.fontSize(18)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text('Overall AI Readiness Score', { align: 'center' })
         .moveDown(0.8);

      doc.fontSize(48)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text(`${recommendations.overallScore}/100`, { align: 'center' })
         .moveDown(0.8);

      // Score interpretation
      let scoreLevel = '';
      if (recommendations.overallScore >= 80) scoreLevel = 'Advanced';
      else if (recommendations.overallScore >= 60) scoreLevel = 'Progressing'; 
      else if (recommendations.overallScore >= 40) scoreLevel = 'Developing';
      else scoreLevel = 'Emerging';

      doc.fontSize(14)
         .font(fonts.normal)
         .fillColor(colors.secondary)
         .text(`${scoreLevel} - Your organization demonstrates ${scoreLevel.toLowerCase()} AI readiness capabilities.`, { 
           align: 'center',
           width: doc.page.width - 120
         })
         .moveDown(1);

      // Table of contents
      doc.addPage();
      
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text('Table of Contents', { align: 'center' })
         .moveDown(1);

      const tocItems = [
        '1. Executive Summary',
        '2. Assessment Results', 
        '3. Strengths & Areas for Improvement',
        '4. Specific Recommendations',
        '5. Red Hat AI Solutions & Private LLMs',
        '6. Action Plan',
        '7. Expected ROI',
        '8. Implementation KPIs'
      ];

      tocItems.forEach(item => {
        doc.fontSize(12)
           .font(fonts.normal)
           .fillColor(colors.primary)
           .text(item)
           .moveDown(0.4);
      });
      
      // Executive Summary
      doc.addPage();
      
      addSection('1. Executive Summary', 
        `This comprehensive AI readiness assessment has been conducted by Skalena, a leading AI transformation consultancy specializing in enterprise artificial intelligence adoption across multiple industries. Our proprietary evaluation framework analyzes your organization's capabilities across four critical dimensions: Technology & Data Infrastructure, People & Culture, Process & Governance, and Strategy & Leadership.\n\nYour organization achieved an overall AI readiness score of ${recommendations.overallScore}/100, positioning you within the ${scoreLevel} maturity level for AI adoption in the ${assessment.industry} sector.\n\nKey organizational strengths identified include: ${recommendations.strengths.join(', ')}. These foundational capabilities provide a solid platform for accelerated AI implementation and should be leveraged to drive transformation initiatives.\n\nPrimary development opportunities include: ${recommendations.improvements.join(', ')}. Addressing these areas will be critical for achieving AI maturity and realizing the full potential of artificial intelligence within your organization.\n\nSkalena's assessment methodology draws from our extensive experience implementing AI solutions across Fortune 500 companies and emerging enterprises. This report provides industry-specific recommendations, proven implementation frameworks, and strategic guidance to accelerate your AI transformation journey while mitigating common adoption risks.`
      );

      // Assessment Results
      doc.addPage();
      
      doc.fontSize(18)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text('2. Assessment Results')
         .moveDown(1);

      doc.fontSize(14)
         .font(fonts.bold)
         .text('Quadrant Scores')
         .moveDown(0.8);

      // Simple quadrant scores display
      const quadrants = recommendations.quadrants;
      const quadrantLabels = [
        { key: 'technology', label: 'Technology & Data' },
        { key: 'people', label: 'People & Culture' },
        { key: 'process', label: 'Process & Governance' },
        { key: 'strategy', label: 'Strategy & Leadership' }
      ];

      quadrantLabels.forEach((item) => {
        doc.fontSize(12)
           .font(fonts.bold)
           .fillColor(colors.primary)
           .text(item.label)
           .moveDown(0.2);
        
        doc.fontSize(24)
           .font(fonts.bold)
           .fillColor(colors.primary)
           .text(`${quadrants[item.key]}%`, { indent: 60 })
           .moveDown(0.6);
      });

      addSection('Interpretation', 
        'This assessment evaluates your organization across four key dimensions of AI readiness:\n\n• Technology & Data: Infrastructure, data quality, and technical readiness\n• People & Culture: Skills, expertise, and organizational culture\n• Process & Governance: Workflows, ethics, and governance frameworks\n• Strategy & Leadership: Vision, leadership support, and strategic alignment'
      );

      // Strengths & Areas for Improvement
      doc.addPage();
      
      doc.fontSize(18)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text('3. Strengths & Areas for Improvement')
         .moveDown(1);

      // Strengths
      addSection('Strengths', 
        `Your organization demonstrates particular strength in the following areas:\n\n${recommendations.strengths.map((strength: string, index: number) => `${index + 1}. ${strength}`).join('\n')}`
      );

      // Areas for Improvement  
      addSection('Areas for Improvement',
        `Your organization should focus on improving these areas:\n\n${recommendations.improvements.map((improvement: string, index: number) => `${index + 1}. ${improvement}`).join('\n')}`
      );

      // Specific Recommendations  
      doc.addPage();
      
      let recContent = 'Based on your assessment results, we recommend the following strategic initiatives:\n\n';
      if (recommendations.specificRecommendations && recommendations.specificRecommendations.length > 0) {
        recContent += recommendations.specificRecommendations.map((rec: any, index: number) => 
          `${index + 1}. ${rec.title}\n${rec.description}\n${rec.detail ? `Implementation: ${rec.detail}` : ''}`
        ).join('\n\n');
      } else {
        recContent += 'No specific recommendations were generated for this assessment.';
      }
      
      addSection('4. Specific Recommendations', recContent);

      // Red Hat AI Solutions & On-Premise LLMs
      doc.addPage();
      
      let redHatContent = 'Red Hat AI Solutions & On-Premise Private LLMs\n\n';
      redHatContent += 'CRITICAL INVESTMENT: ON-PREMISE PRIVATE LLMs\n\n';
      
      if (recommendations.redHatAdoptionPlan && recommendations.redHatAdoptionPlan.privateLLMImportance) {
        redHatContent += recommendations.redHatAdoptionPlan.privateLLMImportance + '\n\n';
      } else {
        redHatContent += `Deploying on-premise private LLM models is essential for ${assessment.industry} organizations. Private LLMs provide complete data sovereignty, regulatory compliance, reduced latency, predictable costs, and competitive advantage. This is not optional — it is a strategic necessity.\n\n`;
      }
      
      redHatContent += 'RECOMMENDED RED HAT AI PRODUCTS\n\n';
      
      if (recommendations.redHatAdoptionPlan && recommendations.redHatAdoptionPlan.redHatProducts && recommendations.redHatAdoptionPlan.redHatProducts.length > 0) {
        redHatContent += recommendations.redHatAdoptionPlan.redHatProducts.map((product: any, index: number) =>
          `${index + 1}. ${product.product}\n${product.relevance}\nUse Case: ${product.useCase}\nBenefit: ${product.benefit}`
        ).join('\n\n');
      } else {
        redHatContent += '1. Red Hat OpenShift AI - Deploy, train, and serve ML models at scale on Kubernetes with enterprise-grade security.\n\n';
        redHatContent += '2. Red Hat Ansible Automation Platform - Leverage AI-powered IT automation for intelligent operations and configuration management.\n\n';
        redHatContent += '3. Red Hat Enterprise Linux AI (RHEL AI) - Run AI workloads on enterprise Linux with full control over data sovereignty.';
      }
      
      addSection('5. Red Hat AI Solutions & Private LLMs', redHatContent);

      // Action Plan
      doc.addPage();
      
      let actionContent = '';
      
      // Short-term actions
      actionContent += 'Short-term Actions (1-3 months)\n\n';
      if (recommendations.actionPlan && recommendations.actionPlan.shortTerm && recommendations.actionPlan.shortTerm.length > 0) {
        actionContent += recommendations.actionPlan.shortTerm.map((action: any, index: number) =>
          `${index + 1}. ${action.action}\n${action.details}\nTimeline: ${action.timeline}\nExpected Outcome: ${action.expectedOutcome}`
        ).join('\n\n');
      } else if (recommendations.shortTermActions && recommendations.shortTermActions.length > 0) {
        actionContent += recommendations.shortTermActions.map((action: string, index: number) =>
          `${index + 1}. ${action}`
        ).join('\n');
      } else {
        actionContent += 'No short-term actions were identified in this assessment.';
      }
      
      actionContent += '\n\nMedium-term Actions (4-12 months)\n\n';
      if (recommendations.actionPlan && recommendations.actionPlan.mediumTerm && recommendations.actionPlan.mediumTerm.length > 0) {
        actionContent += recommendations.actionPlan.mediumTerm.map((action: any, index: number) =>
          `${index + 1}. ${action.action}\n${action.details}\nTimeline: ${action.timeline}\nExpected Outcome: ${action.expectedOutcome}`
        ).join('\n\n');
      } else if (recommendations.mediumTermActions && recommendations.mediumTermActions.length > 0) {
        actionContent += recommendations.mediumTermActions.map((action: string, index: number) =>
          `${index + 1}. ${action}`
        ).join('\n');
      } else {
        actionContent += 'No medium-term actions were identified in this assessment.';
      }
      
      addSection('6. Action Plan', actionContent);

      // Expected ROI
      doc.addPage();
      
      let roiContent = '';
      if (recommendations.roi) {
        roiContent = recommendations.roi.summary || 'No ROI summary available.';
        
        if (recommendations.roi.metrics && recommendations.roi.metrics.length > 0) {
          roiContent += '\n\nKey Metrics:\n\n';
          roiContent += recommendations.roi.metrics.map((metric: any, index: number) =>
            `${index + 1}. ${metric.name}\n${metric.description}\nPotential Improvement: ${metric.potentialImprovement}`
          ).join('\n\n');
        }
      } else {
        roiContent = 'No ROI information was generated for this assessment.';
      }
      
      addSection('7. Expected ROI', roiContent);

      // Implementation KPIs
      doc.addPage();
      
      let kpiContent = 'Key Performance Indicators for Measuring AI Adoption Success\n\n';
      if (recommendations.roi && recommendations.roi.implementationKPIs && recommendations.roi.implementationKPIs.length > 0) {
        kpiContent += recommendations.roi.implementationKPIs.map((kpiCategory: any) =>
          `${kpiCategory.category}\n${kpiCategory.metrics ? kpiCategory.metrics.map((metric: string) => `• ${metric}`).join('\n') : ''}`
        ).join('\n\n');
        kpiContent += '\n\nNote: These KPIs should be customized to your specific organization\'s goals and industry context. We recommend selecting 3-5 key metrics to focus on initially.';
      } else {
        kpiContent += 'No implementation KPIs were generated for this assessment.';
      }
      
      addSection('8. Implementation KPIs', kpiContent);

      // Next Steps
      addSection('Next Steps', 
        'We recommend reviewing this report with key stakeholders and developing an implementation plan based on the recommendations provided. For further assistance or to discuss these findings in detail, please contact our team.\n\nThis assessment provides a snapshot of your current AI readiness. We recommend reassessing every 6-12 months to track progress and adjust your strategy as needed.'
      );

      // Final footer on last page
      doc.fontSize(10)
         .fillColor(colors.secondary)
         .text(`Generated by Skalena AI Assessment Platform | ${new Date().toLocaleDateString()} | Contact: support@skalena.com`, 
               50, doc.page.height - 50, { 
                 width: doc.page.width - 100, 
                 align: 'center' 
               });

      // Generate a buffer from the PDF
      const chunks: Buffer[] = [];
      doc.on('data', (chunk: any) => chunks.push(chunk));
      doc.on('end', () => {
        const result = Buffer.concat(chunks);
        resolve(result);
      });
      doc.on('error', (err: any) => reject(err));

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
}

// Helper function to get color based on score
function getScoreColor(score: number): string {
  return '#000000'; // Always black for professional appearance
}