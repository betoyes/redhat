import React from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function PrivacyTerms() {
  const [, setLocation] = useLocation();

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary mb-2">Privacy Policy & Terms</h1>
          <p className="text-muted-foreground">
            In compliance with GDPR (EU) and LGPD (Brazil)
          </p>
        </div>

        <div className="bg-card rounded-lg shadow-sm p-6 border">
          <ScrollArea className="h-[60vh] w-full rounded-md">
            <div className="p-4 space-y-8">
              <section>
                <h2 className="text-2xl font-bold mb-4">1. Introduction</h2>
                <p className="mb-4">
                  This Privacy Policy explains how we collect, use, store, protect, and share your personal information 
                  when you use our AI Readiness Assessment platform. We are committed to ensuring the privacy and security 
                  of your data in compliance with the General Data Protection Regulation (GDPR) and the Brazilian General 
                  Data Protection Law (LGPD - Lei Geral de Proteção de Dados).
                </p>
                <p>
                  By using our platform, you agree to the collection and use of information in accordance with this policy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">2. Information We Collect</h2>
                <p className="mb-4">We collect the following types of information:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Personal Information:</strong> Email address, professional information from your LinkedIn profile 
                    (if provided), and other contact information you choose to provide.
                  </li>
                  <li>
                    <strong>Assessment Data:</strong> Responses to assessment questions, industry information, and other 
                    details related to your organization's AI readiness.
                  </li>
                  <li>
                    <strong>Usage Information:</strong> Information about how you use our platform, including log data, 
                    device information, and analytics.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">3. How We Use Your Information</h2>
                <p className="mb-4">We use your information for the following purposes:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>To provide and improve our AI Readiness Assessment service</li>
                  <li>To generate personalized assessment reports and recommendations</li>
                  <li>To send you your assessment results</li>
                  <li>To communicate with you about our services (if you opt-in to our mailing list)</li>
                  <li>To analyze usage patterns and improve our platform</li>
                  <li>To ensure the security and functionality of our service</li>
                  <li>To comply with legal obligations</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">4. Legal Basis for Processing (GDPR & LGPD)</h2>
                <p className="mb-4">We process your personal data based on the following legal grounds:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Consent:</strong> You have given clear consent for us to process your personal data for 
                    specific purposes.
                  </li>
                  <li>
                    <strong>Contract:</strong> Processing is necessary to provide the assessment service you have requested.
                  </li>
                  <li>
                    <strong>Legitimate Interests:</strong> Processing is necessary for our legitimate interests, such as 
                    improving our services and ensuring security, provided that your interests and fundamental rights do not 
                    override these interests.
                  </li>
                  <li>
                    <strong>Legal Obligation:</strong> Processing is necessary to comply with legal obligations to which we 
                    are subject.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">5. Data Storage and Security</h2>
                <p className="mb-4">
                  We implement appropriate technical and organizational measures to protect your personal data against 
                  unauthorized or unlawful processing, accidental loss, destruction, or damage. Your data is stored in 
                  secure databases and is only accessible to authorized personnel.
                </p>
                <p>
                  We retain your personal information only for as long as necessary to fulfill the purposes outlined in 
                  this Privacy Policy, unless a longer retention period is required or permitted by law.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">6. Your Data Protection Rights</h2>
                <p className="mb-4">Under the GDPR and LGPD, you have the following rights:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>The right to access the personal data we hold about you</li>
                  <li>The right to rectify inaccurate personal data</li>
                  <li>The right to erasure ("right to be forgotten")</li>
                  <li>The right to restrict processing of your personal data</li>
                  <li>The right to data portability</li>
                  <li>The right to object to processing of your personal data</li>
                  <li>The right to withdraw consent at any time (where processing is based on consent)</li>
                  <li>The right to lodge a complaint with a supervisory authority</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">7. International Data Transfers</h2>
                <p>
                  Your information may be transferred to and processed in countries other than the country in which you 
                  reside. These countries may have data protection laws that are different from the laws of your country. 
                  We ensure that appropriate safeguards are in place to protect your personal data in compliance with GDPR 
                  and LGPD requirements.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">8. Changes to This Privacy Policy</h2>
                <p>
                  We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new 
                  Privacy Policy on this page and updating the "Last Updated" date. You are advised to review this Privacy 
                  Policy periodically for any changes.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">9. Contact Us</h2>
                <p>
                  If you have any questions about this Privacy Policy or our data practices, please contact us at:
                  <br />
                  <strong>Email:</strong> privacy@aireadinessassessment.com
                </p>
              </section>

              <div className="text-right text-sm text-muted-foreground pt-4">
                Last Updated: May 06, 2025
              </div>
            </div>
          </ScrollArea>
        </div>

        <div className="flex justify-center space-x-4 mt-6">
          <Button
            variant="outline"
            onClick={() => setLocation('/')}
          >
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
}