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
    throw new Error(`Webhook upload failed: ${error.message}`);
  }
}

// Function to upload PDF to the webhook API
async function uploadPDFToWebhook(pdfBuffer: Buffer, fileName: string, customerEmail: string): Promise<any> {
  const webhookUrl = 'https://ai-automation.cloud.skalena.com.br/webhook-test/34c5499d-8f52-43a0-b2ea-5d8a881f96ac';
  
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
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        size: 'A4',
        info: {
          Title: `AI Readiness Assessment - ${assessment.industry}`,
          Author: 'AI Readiness Assessment Platform',
          Subject: 'AI Readiness Assessment Report',
          Keywords: 'AI, assessment, readiness, report'
        }
      });

      // Define color scheme - only black colors
      const colors = {
        primary: '#000000',
        secondary: '#000000',
        accent: '#000000',
        light: '#ffffff',
        dark: '#000000',
        success: '#000000',
        warning: '#000000',
        technology: '#000000',
        people: '#000000',
        process: '#000000',
        strategy: '#000000'
      };
      
      // Define available fonts - only use standard fonts
      interface FontSet {
        normal: string;
        bold: string;
        italic: string;
      }
      
      const fonts: FontSet = {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold', 
        italic: 'Helvetica'  // Use regular Helvetica for italic text
      };

      // Helper function for properly wrapped text
      const addWrappedText = (text: string, fontSize = 12, fontType = fonts.normal, x = 50, width = 500) => {
        doc.fontSize(fontSize)
           .font(fontType)
           .fillColor(colors.dark)
           .text(text, x, doc.y, { width, align: 'left' });
      };

      // Title page with Skalena logo
      try {
        // Add Skalena logo at the top
        doc.fontSize(16)
           .font(fonts.bold)
           .fillColor(colors.dark)
           .text('SKALENA', 50, 50)
           .moveDown(0.5);
        
        doc.fontSize(10)
           .font(fonts.normal)
           .text('Transforming Business Through AI Innovation', 50, 75)
           .moveDown(2);
      } catch (error) {
        console.warn('Error adding logo section:', error);
      }

      doc.fontSize(24)
         .font(fonts.bold)
         .text('AI Readiness Assessment Report', { align: 'center' })
         .moveDown(0.5);

      doc.fontSize(16)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text(`Industry: ${assessment.industry}`, { align: 'center' })
         .moveDown(0.2);

      doc.fontSize(12)
         .text(`Generated for: ${assessment.email}`, { align: 'center' })
         .moveDown(0.2);

      if (assessment.linkedinUrl) {
        doc.fontSize(10)
           .fillColor(colors.dark)
           .text(`LinkedIn: ${assessment.linkedinUrl}`, { align: 'center', link: assessment.linkedinUrl })
           .moveDown(0.5);
      }

      doc.fontSize(12)
         .fillColor(colors.dark)
         .text(`Date: ${new Date().toLocaleDateString()}`, { align: 'center' })
         .moveDown(2);

      // Parse recommendations if it's stored as a string
      const recommendations = typeof assessment.recommendations === 'string' 
        ? JSON.parse(assessment.recommendations) 
        : assessment.recommendations;

      // Overall score
      doc.fontSize(18)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('Overall AI Readiness Score', { align: 'center' })
         .moveDown(0.5);

      const scoreText = `${recommendations.overallScore}/100`;
      doc.fontSize(42)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text(scoreText, { align: 'center' })
         .moveDown(1);

      // Score interpretation
      let scoreInterpretation = '';
      if (recommendations.overallScore >= 80) {
        scoreInterpretation = 'Advanced - Your organization demonstrates leadership in AI readiness.';
      } else if (recommendations.overallScore >= 60) {
        scoreInterpretation = 'Progressing - Your organization has significant AI capabilities with opportunities for enhancement.';
      } else if (recommendations.overallScore >= 40) {
        scoreInterpretation = 'Developing - Your organization is building AI capabilities but has considerable work ahead.';
      } else {
        scoreInterpretation = 'Emerging - Your organization is in the early stages of AI readiness.';
      }

      doc.fontSize(14)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text(scoreInterpretation, { align: 'center' })
         .moveDown(2);

      // Table of contents
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('Table of Contents', { align: 'center' })
         .moveDown(1);

      doc.fontSize(12)
         .font(fonts.normal)
         .text('1. Executive Summary')
         .moveDown(0.5);
      
      doc.text('2. Assessment Results')
         .moveDown(0.5);
      
      doc.text('3. Strengths & Areas for Improvement')
         .moveDown(0.5);
      
      doc.text('4. Specific Recommendations')
         .moveDown(0.5);
      
      doc.text('5. Action Plan')
         .moveDown(0.5);
      
      doc.text('6. Expected ROI')
         .moveDown(0.5);
         
      doc.text('7. Implementation KPIs')
         .moveDown(0.5);
      
      // Executive Summary
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('1. Executive Summary')
         .moveDown(1);

      doc.fontSize(12)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text(`This comprehensive AI readiness assessment has been conducted by Skalena, a leading AI transformation consultancy specializing in enterprise artificial intelligence adoption across multiple industries. Our proprietary evaluation framework analyzes your organization's capabilities across four critical dimensions: Technology & Data Infrastructure, People & Culture, Process & Governance, and Strategy & Leadership.`)
         .moveDown(1);

      doc.text(`Your organization achieved an overall AI readiness score of ${recommendations.overallScore}/100, positioning you within the ${scoreInterpretation.split(' - ')[0]} maturity level for AI adoption in the ${assessment.industry} sector.`)
         .moveDown(1);

      doc.text(`Key organizational strengths identified include: ${recommendations.strengths.join(', ')}. These foundational capabilities provide a solid platform for accelerated AI implementation and should be leveraged to drive transformation initiatives.`)
         .moveDown(0.5);

      doc.text(`Primary development opportunities include: ${recommendations.improvements.join(', ')}. Addressing these areas will be critical for achieving AI maturity and realizing the full potential of artificial intelligence within your organization.`)
         .moveDown(1);

      doc.text(`Skalena's assessment methodology draws from our extensive experience implementing AI solutions across Fortune 500 companies and emerging enterprises. This report provides industry-specific recommendations, proven implementation frameworks, and strategic guidance to accelerate your AI transformation journey while mitigating common adoption risks.`)
         .moveDown(0.5);

      doc.text(`The strategic roadmap outlined in this assessment is designed to deliver measurable business value, enhance operational efficiency, and establish sustainable competitive advantages through intelligent automation and data-driven decision making.`)
         .moveDown(2);

      // Assessment Results - Quadrant Scores
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('2. Assessment Results')
         .moveDown(1);

      doc.fontSize(16)
         .font(fonts.bold)
         .text('Quadrant Scores')
         .moveDown(0.5);

      // Draw quadrant score bars
      const quadrants = recommendations.quadrants;
      const quadrantLabels = [
        { key: 'technology', label: 'Technology & Data' },
        { key: 'people', label: 'People & Culture' },
        { key: 'process', label: 'Process & Governance' },
        { key: 'strategy', label: 'Strategy & Leadership' }
      ];

      const barHeight = 30;
      const barSpacing = 15;
      const barWidth = 400;
      let currentY = doc.y;

      quadrantLabels.forEach((item, index) => {
        const score = quadrants[item.key];
        const quadrantColor = colors.dark;
        
        // Label
        doc.fontSize(12)
           .font(fonts.bold)
           .fillColor(colors.dark)
           .text(item.label, 50, currentY, { width: 150 });
        
        // Background bar
        doc.rect(200, currentY, barWidth, barHeight)
           .fillColor('#f0f0f0')
           .fill();
        
        // Score bar
        doc.rect(200, currentY, (barWidth * score) / 100, barHeight)
           .fillColor(colors.dark)
           .fill();
        
        // Score text
        doc.fontSize(12)
           .font(fonts.bold)
           .fillColor(colors.dark)
           .text(`${score}%`, 200 + (barWidth * score) / 100 - 40, currentY + barHeight / 2 - 6, {
              width: 35,
              align: 'center'
           });
        
        currentY += barHeight + barSpacing;
      });

      doc.moveDown(3);

      // Interpretation of scores
      doc.fontSize(14)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('Interpretation')
         .moveDown(0.5);

      doc.fontSize(12)
         .font(fonts.normal)
         .text('This assessment evaluates your organization across four key dimensions of AI readiness:')
         .moveDown(0.5);

      // Use manual bullet points with proper text wrapping
      const bulletPoints = [
        'Technology & Data: Infrastructure, data quality, and technical readiness',
        'People & Culture: Skills, expertise, and organizational culture',
        'Process & Governance: Workflows, ethics, and governance frameworks',
        'Strategy & Leadership: Vision, leadership support, and strategic alignment'
      ];
      
      bulletPoints.forEach((item, index) => {
        doc.fontSize(12)
           .font(fonts.normal)
           .fillColor(colors.dark)
           .text(`• ${item}`, 50, doc.y, { width: 500, align: 'left' })
           .moveDown(0.5);
      });
      
      doc.moveDown(1);

      // Strengths & Areas for Improvement
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('3. Strengths & Areas for Improvement')
         .moveDown(1);

      // Strengths
      doc.fontSize(16)
         .fillColor(colors.dark)
         .text('Strengths')
         .moveDown(0.5);

      doc.fontSize(12)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text('Your organization demonstrates particular strength in the following areas:')
         .moveDown(0.5);
      
      if (recommendations.strengths && recommendations.strengths.length > 0) {
        recommendations.strengths.forEach((strength: string, index: number) => {
          doc.fontSize(12)
             .font(fonts.normal)
             .fillColor(colors.dark)
             .text(`${index + 1}. ${strength}`, 50, doc.y, { width: 500, align: 'left' })
             .moveDown(0.5);
        });
      } else {
        doc.fontSize(12)
           .font(fonts.normal)
           .fillColor(colors.dark)
           .text('No specific strengths were identified in this assessment.', 50, doc.y, { width: 500, align: 'left' })
           .moveDown(0.5);
      }
      
      doc.moveDown(1);

      // Areas for Improvement
      doc.fontSize(16)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('Areas for Improvement')
         .moveDown(0.5);

      doc.fontSize(12)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text('Your organization should focus on improving these areas:')
         .moveDown(0.5);
      
      if (recommendations.improvements && recommendations.improvements.length > 0) {
        recommendations.improvements.forEach((improvement: string, index: number) => {
          doc.fontSize(12)
             .font(fonts.normal)
             .fillColor(colors.dark)
             .text(`${index + 1}. ${improvement}`, 50, doc.y, { width: 500, align: 'left' })
             .moveDown(0.5);
        });
      } else {
        doc.fontSize(12)
           .font(fonts.normal)
           .fillColor(colors.dark)
           .text('No specific improvement areas were identified in this assessment.', 50, doc.y, { width: 500, align: 'left' })
           .moveDown(0.5);
      }

      // Specific Recommendations
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('4. Specific Recommendations')
         .moveDown(1);

      doc.fontSize(12)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text('Based on your assessment results, we recommend the following strategic initiatives:')
         .moveDown(1);

      if (recommendations.specificRecommendations && recommendations.specificRecommendations.length > 0) {
        recommendations.specificRecommendations.forEach((rec: any, index: number) => {
          // Recommendation title
          doc.fontSize(14)
             .font(fonts.bold)
             .fillColor(colors.dark)
             .text(`${index + 1}. ${rec.title}`)
             .moveDown(0.5);
          
          // Description
          addWrappedText(rec.description, 12, fonts.normal);
          doc.moveDown(0.5);
          
          // Implementation details
          if (rec.detail) {
            addWrappedText(`Implementation: ${rec.detail}`, 12, fonts.italic);
            doc.moveDown(1);
          }
        });
      } else {
        doc.text('No specific recommendations were generated for this assessment.')
           .moveDown(1);
      }

      // Action Plan
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('5. Action Plan')
         .moveDown(1);

      // Short-term actions
      doc.fontSize(16)
         .fillColor(colors.dark)
         .text('Short-term Actions (1-3 months)')
         .moveDown(0.5);

      if (recommendations.actionPlan && recommendations.actionPlan.shortTerm && recommendations.actionPlan.shortTerm.length > 0) {
        recommendations.actionPlan.shortTerm.forEach((action: any, index: number) => {
          // Action title
          doc.fontSize(14)
             .font(fonts.bold)
             .fillColor(colors.dark)
             .text(`${index + 1}. ${action.action}`)
             .moveDown(0.3);
          
          // Details
          addWrappedText(action.details, 12, fonts.normal);
          doc.moveDown(0.3);
          
          // Timeline and expected outcome
          addWrappedText(`Timeline: ${action.timeline}`, 12, fonts.normal);
          doc.moveDown(0.3);
          
          addWrappedText(`Expected Outcome: ${action.expectedOutcome}`, 12, fonts.normal);
          doc.moveDown(0.3);
          
          // Case study if available
          if (action.caseStudy) {
            doc.fontSize(12)
               .font(fonts.italic)
               .fillColor(colors.dark)
               .text('Case Reference:')
               .moveDown(0.2);
            
            addWrappedText(`${action.caseStudy.company} (${action.caseStudy.industry}): ${action.caseStudy.outcome}`, 11, fonts.normal);
            doc.moveDown(0.2);
            
            addWrappedText(`ROI: ${action.caseStudy.roi}`, 11, fonts.normal);
            doc.moveDown(0.8);
          }
        });
      } else if (recommendations.shortTermActions && recommendations.shortTermActions.length > 0) {
        // Fallback to legacy format
        recommendations.shortTermActions.forEach((action: string, index: number) => {
          addWrappedText(`${index + 1}. ${action}`, 12, fonts.normal);
          doc.moveDown(0.5);
        });
      } else {
        doc.text('No short-term actions were identified in this assessment.')
           .moveDown(0.5);
      }

      doc.moveDown(1);

      // Medium-term actions
      doc.fontSize(16)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('Medium-term Actions (4-12 months)')
         .moveDown(0.5);

      if (recommendations.actionPlan && recommendations.actionPlan.mediumTerm && recommendations.actionPlan.mediumTerm.length > 0) {
        recommendations.actionPlan.mediumTerm.forEach((action: any, index: number) => {
          // Action title
          doc.fontSize(14)
             .font(fonts.bold)
             .fillColor(colors.dark)
             .text(`${index + 1}. ${action.action}`)
             .moveDown(0.3);
          
          // Details
          addWrappedText(action.details, 12, fonts.normal);
          doc.moveDown(0.3);
          
          // Timeline and expected outcome
          addWrappedText(`Timeline: ${action.timeline}`, 12, fonts.normal);
          doc.moveDown(0.3);
          
          addWrappedText(`Expected Outcome: ${action.expectedOutcome}`, 12, fonts.normal);
          doc.moveDown(0.3);
          
          // Case study if available
          if (action.caseStudy) {
            doc.fontSize(12)
               .font(fonts.italic)
               .fillColor(colors.dark)
               .text('Case Reference:')
               .moveDown(0.2);
            
            addWrappedText(`${action.caseStudy.company} (${action.caseStudy.industry}): ${action.caseStudy.outcome}`, 11, fonts.normal);
            doc.moveDown(0.2);
            
            addWrappedText(`ROI: ${action.caseStudy.roi}`, 11, fonts.normal);
            doc.moveDown(0.8);
          }
        });
      } else if (recommendations.mediumTermActions && recommendations.mediumTermActions.length > 0) {
        // Fallback to legacy format
        recommendations.mediumTermActions.forEach((action: string, index: number) => {
          addWrappedText(`${index + 1}. ${action}`, 12, fonts.normal);
          doc.moveDown(0.5);
        });
      } else {
        doc.text('No medium-term actions were identified in this assessment.')
           .moveDown(0.5);
      }

      // Expected ROI
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('6. Expected ROI')
         .moveDown(1);

      if (recommendations.roi) {
        // ROI Summary
        doc.fontSize(14)
           .font(fonts.bold)
           .fillColor(colors.dark)
           .text('Summary')
           .moveDown(0.5);

        addWrappedText(recommendations.roi.summary || 'No ROI summary available.', 12, fonts.normal);
        doc.moveDown(1);

        // ROI Metrics
        if (recommendations.roi.metrics && recommendations.roi.metrics.length > 0) {
          doc.fontSize(14)
             .font(fonts.bold)
             .text('Key Metrics')
             .moveDown(0.5);

          recommendations.roi.metrics.forEach((metric: any, index: number) => {
            doc.fontSize(12)
               .font(fonts.bold)
               .text(metric.name)
               .moveDown(0.2);
            
            addWrappedText(metric.description, 12, fonts.normal);
            doc.moveDown(0.2);
            
            addWrappedText(`Potential Improvement: ${metric.potentialImprovement}`, 12, fonts.bold);
            doc.moveDown(0.4);
               
            // Add industry references with clickable links if available
            if (metric.industryReference) {
              const refText = `Industry Research: ${metric.industryReference}`;
              // Extract URL pattern from the text if it exists
              const urlMatch = metric.industryReference.match(/(https?:\/\/[^\s]+)/g);
              if (urlMatch && urlMatch.length > 0) {
                const url = urlMatch[0];
                const displayText = metric.industryReference.replace(url, '').trim();
                doc.fontSize(11)
                   .font(fonts.italic)
                   .fillColor(colors.dark)
                   .text('Industry Research: ', { continued: true })
                   .fillColor('#0000FF') // Blue for hyperlinks
                   .text(displayText, { 
                     link: url,
                     underline: true
                   })
                   .moveDown(0.3);
              } else {
                doc.fontSize(11)
                   .font(fonts.italic)
                   .fillColor(colors.dark)
                   .text(refText)
                   .moveDown(0.3);
              }
            }
            
            // Add KPIs for measurement if available
            if (metric.measurementKPIs && metric.measurementKPIs.length > 0) {
              doc.fontSize(11)
                 .font(fonts.normal)
                 .fillColor(colors.dark)
                 .text('Measurement KPIs:')
                 .moveDown(0.2);
              
              doc.list(metric.measurementKPIs, { bulletRadius: 1.5, textIndent: 10 })
                 .moveDown(0.7);
            } else {
              doc.moveDown(0.3);
            }
          });
        }
        
        // Add implementation KPIs section if available
        if (recommendations.roi.implementationKPIs && recommendations.roi.implementationKPIs.length > 0) {
          doc.addPage();
          doc.fontSize(20)
             .font(fonts.bold)
             .fillColor(colors.dark)
             .text('7. Implementation KPIs')
             .moveDown(1);
             
          doc.fontSize(14)
             .font(fonts.normal)
             .fillColor(colors.dark)
             .text('Key Performance Indicators for Measuring AI Adoption Success')
             .moveDown(1);
             
          recommendations.roi.implementationKPIs.forEach((kpiCategory: any) => {
            doc.fontSize(14)
               .font(fonts.bold)
               .fillColor(colors.dark)
               .text(kpiCategory.category)
               .moveDown(0.5);
               
            if (kpiCategory.metrics && kpiCategory.metrics.length > 0) {
              doc.list(kpiCategory.metrics, { bulletRadius: 2, textIndent: 10 })
                 .moveDown(1);
            }
          });
          
          doc.fontSize(12)
             .font(fonts.italic)
             .fillColor(colors.dark)
             .text('Note: These KPIs should be customized to your specific organization\'s goals and industry context. We recommend selecting 3-5 key metrics to focus on initially.')
             .moveDown(1);
        }
      } else {
        doc.fontSize(12)
           .font(fonts.normal)
           .text('No ROI information was generated for this assessment.')
           .moveDown(1);
      }

      // Final note
      doc.fontSize(14)
         .font(fonts.bold)
         .fillColor(colors.dark)
         .text('Next Steps')
         .moveDown(0.5);

      doc.fontSize(12)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text('We recommend reviewing this report with key stakeholders and developing an implementation plan based on the recommendations provided. For further assistance or to discuss these findings in detail, please contact our team.')
         .moveDown(1);

      doc.fontSize(12)
         .text('This assessment provides a snapshot of your current AI readiness. We recommend reassessing every 6-12 months to track progress and adjust your strategy as needed.');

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