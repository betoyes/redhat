import PDFDocument from 'pdfkit';
import { Assessment } from '@shared/schema';
import path from 'path';
import fs from 'fs';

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

      // Define color scheme
      const colors = {
        primary: '#4361ee',
        secondary: '#3a0ca3',
        accent: '#7209b7',
        light: '#f8f9fa',
        dark: '#212529',
        success: '#4cc9f0',
        warning: '#f72585',
        technology: '#4cc9f0',
        people: '#4361ee',
        process: '#3a0ca3',
        strategy: '#7209b7'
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

      // Title page
      const logoPath = path.join(process.cwd(), 'assets/logo.png');
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 50, 50, { width: 150 });
      } else {
        console.warn('Logo not found at path:', logoPath);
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
           .fillColor(colors.primary)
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
         .fillColor(colors.primary)
         .text('Overall AI Readiness Score', { align: 'center' })
         .moveDown(0.5);

      const scoreText = `${recommendations.overallScore}/100`;
      doc.fontSize(42)
         .font(fonts.bold)
         .fillColor(getScoreColor(recommendations.overallScore))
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
         .fillColor(colors.primary)
         .text('1. Executive Summary')
         .moveDown(1);

      doc.fontSize(12)
         .font(fonts.normal)
         .fillColor(colors.dark)
         .text(`This report provides a comprehensive assessment of your organization's AI readiness based on a structured evaluation across four key dimensions: Technology, People, Process, and Strategy. Your organization achieved an overall readiness score of ${recommendations.overallScore}/100.`)
         .moveDown(1);

      doc.text(`Key strengths identified include: ${recommendations.strengths.join(', ')}.`)
         .moveDown(0.5);

      doc.text(`Primary areas for improvement include: ${recommendations.improvements.join(', ')}.`)
         .moveDown(0.5);

      doc.text('This assessment offers tailored recommendations and a strategic action plan to enhance your AI capabilities and maximize return on investment. Implementation of these recommendations could yield significant operational efficiencies and competitive advantages in your industry.')
         .moveDown(2);

      // Assessment Results - Quadrant Scores
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.primary)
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
        const quadrantColor = colors[item.key as keyof typeof colors] || colors.primary;
        
        // Label
        doc.fontSize(12)
           .font(fonts.bold)
           .fillColor(colors.dark)
           .text(item.label, 50, currentY, { width: 150 });
        
        // Background bar
        doc.rect(200, currentY, barWidth, barHeight)
           .fillColor('#e9ecef')
           .fill();
        
        // Score bar
        doc.rect(200, currentY, (barWidth * score) / 100, barHeight)
           .fillColor(quadrantColor)
           .fill();
        
        // Score text
        doc.fontSize(12)
           .font(fonts.bold)
           .fillColor(colors.light)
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

      doc.list([
        'Technology & Data: Infrastructure, data quality, and technical readiness',
        'People & Culture: Skills, expertise, and organizational culture',
        'Process & Governance: Workflows, ethics, and governance frameworks',
        'Strategy & Leadership: Vision, leadership support, and strategic alignment'
      ], { bulletRadius: 2, textIndent: 20 })
         .moveDown(1);

      // Strengths & Areas for Improvement
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text('3. Strengths & Areas for Improvement')
         .moveDown(1);

      // Strengths
      doc.fontSize(16)
         .fillColor(colors.success)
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
             .text(`${index + 1}. ${strength}`)
             .moveDown(0.5);
        });
      } else {
        doc.text('No specific strengths were identified in this assessment.')
           .moveDown(0.5);
      }
      
      doc.moveDown(1);

      // Areas for Improvement
      doc.fontSize(16)
         .font(fonts.bold)
         .fillColor(colors.warning)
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
             .text(`${index + 1}. ${improvement}`)
             .moveDown(0.5);
        });
      } else {
        doc.text('No specific improvement areas were identified in this assessment.')
           .moveDown(0.5);
      }

      // Specific Recommendations
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.primary)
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
             .fillColor(colors.primary)
             .text(`${index + 1}. ${rec.title}`)
             .moveDown(0.5);
          
          // Description
          doc.fontSize(12)
             .font(fonts.normal)
             .fillColor(colors.dark)
             .text(rec.description)
             .moveDown(0.5);
          
          // Implementation details
          if (rec.detail) {
            doc.fontSize(12)
               .font(fonts.italic)
               .text(`Implementation: ${rec.detail}`)
               .moveDown(1);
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
         .fillColor(colors.primary)
         .text('5. Action Plan')
         .moveDown(1);

      // Short-term actions
      doc.fontSize(16)
         .fillColor(colors.secondary)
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
          doc.fontSize(12)
             .font(fonts.normal)
             .text(action.details)
             .moveDown(0.3);
          
          // Timeline and expected outcome
          doc.fontSize(12)
             .text(`Timeline: ${action.timeline}`)
             .moveDown(0.3);
          
          doc.text(`Expected Outcome: ${action.expectedOutcome}`)
             .moveDown(0.3);
          
          // Case study if available
          if (action.caseStudy) {
            doc.fontSize(12)
               .font(fonts.italic)
               .fillColor(colors.secondary)
               .text('Case Reference:')
               .moveDown(0.2);
            
            doc.fontSize(11)
               .text(`${action.caseStudy.company} (${action.caseStudy.industry}): ${action.caseStudy.outcome}`)
               .moveDown(0.2);
            
            doc.text(`ROI: ${action.caseStudy.roi}`)
               .moveDown(0.8);
          }
        });
      } else if (recommendations.shortTermActions && recommendations.shortTermActions.length > 0) {
        // Fallback to legacy format
        recommendations.shortTermActions.forEach((action: string, index: number) => {
          doc.fontSize(12)
             .font(fonts.normal)
             .text(`${index + 1}. ${action}`)
             .moveDown(0.5);
        });
      } else {
        doc.text('No short-term actions were identified in this assessment.')
           .moveDown(0.5);
      }

      doc.moveDown(1);

      // Medium-term actions
      doc.fontSize(16)
         .font(fonts.bold)
         .fillColor(colors.secondary)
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
          doc.fontSize(12)
             .font(fonts.normal)
             .text(action.details)
             .moveDown(0.3);
          
          // Timeline and expected outcome
          doc.fontSize(12)
             .text(`Timeline: ${action.timeline}`)
             .moveDown(0.3);
          
          doc.text(`Expected Outcome: ${action.expectedOutcome}`)
             .moveDown(0.3);
          
          // Case study if available
          if (action.caseStudy) {
            doc.fontSize(12)
               .font(fonts.italic)
               .fillColor(colors.secondary)
               .text('Case Reference:')
               .moveDown(0.2);
            
            doc.fontSize(11)
               .text(`${action.caseStudy.company} (${action.caseStudy.industry}): ${action.caseStudy.outcome}`)
               .moveDown(0.2);
            
            doc.text(`ROI: ${action.caseStudy.roi}`)
               .moveDown(0.8);
          }
        });
      } else if (recommendations.mediumTermActions && recommendations.mediumTermActions.length > 0) {
        // Fallback to legacy format
        recommendations.mediumTermActions.forEach((action: string, index: number) => {
          doc.fontSize(12)
             .font(fonts.normal)
             .text(`${index + 1}. ${action}`)
             .moveDown(0.5);
        });
      } else {
        doc.text('No medium-term actions were identified in this assessment.')
           .moveDown(0.5);
      }

      // Expected ROI
      doc.addPage();
      doc.fontSize(20)
         .font(fonts.bold)
         .fillColor(colors.primary)
         .text('6. Expected ROI')
         .moveDown(1);

      if (recommendations.roi) {
        // ROI Summary
        doc.fontSize(14)
           .font(fonts.bold)
           .fillColor(colors.dark)
           .text('Summary')
           .moveDown(0.5);

        doc.fontSize(12)
           .font(fonts.normal)
           .text(recommendations.roi.summary || 'No ROI summary available.')
           .moveDown(1);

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
            
            doc.fontSize(12)
               .font(fonts.normal)
               .text(metric.description)
               .moveDown(0.2);
            
            doc.fontSize(12)
               .font(fonts.bold)
               .text(`Potential Improvement: ${metric.potentialImprovement}`)
               .moveDown(0.4);
               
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
                   .fillColor(colors.secondary)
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
                   .fillColor(colors.secondary)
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
             .fillColor(colors.primary)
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
               .fillColor(colors.secondary)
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
         .fillColor(colors.primary)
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
  if (score >= 80) return '#4cc9f0'; // High score - success
  if (score >= 60) return '#4361ee'; // Good score - primary
  if (score >= 40) return '#7209b7'; // Medium score - accent
  return '#f72585'; // Low score - warning
}