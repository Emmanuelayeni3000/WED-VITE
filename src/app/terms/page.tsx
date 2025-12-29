import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service | Elivra',
  description: 'Read the terms and conditions for using Elivra event management platform.',
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-pearl-beige">
      {/* Header */}
      <header className="bg-royal-navy text-pure-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-gold-foil hover:text-gold-foil/80 transition mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="font-playfair-display text-4xl md:text-5xl font-bold">Terms of Service</h1>
          <p className="mt-4 text-pure-white/80 text-lg">
            Last updated: December 2024
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12 space-y-8">
          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">1. Acceptance of Terms</h2>
            <p className="text-slate-gray leading-relaxed">
              By accessing or using Elivra (&quot;the Service&quot;), you agree to be bound by these Terms of Service. 
              If you do not agree to these terms, please do not use our Service.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">2. Description of Service</h2>
            <p className="text-slate-gray leading-relaxed">
              Elivra is a digital event management platform that provides tools for creating invitations, 
              managing guest lists, tracking RSVPs, organizing table seating, and facilitating event check-in 
              through QR codes.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">3. User Accounts</h2>
            <div className="space-y-4 text-slate-gray leading-relaxed">
              <p>To use certain features of the Service, you must create an account. You agree to:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li>Provide accurate, current, and complete information during registration</li>
                <li>Maintain the security of your password and account</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Notify us immediately of any unauthorized use of your account</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">4. Acceptable Use</h2>
            <div className="space-y-4 text-slate-gray leading-relaxed">
              <p>You agree not to use the Service to:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li>Send spam, unsolicited communications, or harass others</li>
                <li>Upload malicious content, viruses, or harmful code</li>
                <li>Impersonate others or provide false information</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Collect data about other users without consent</li>
                <li>Interfere with the proper functioning of the Service</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">5. Content and Data</h2>
            <div className="space-y-4 text-slate-gray leading-relaxed">
              <p>
                You retain ownership of the content you create and upload to Elivra. By using our Service, 
                you grant us a license to store, display, and process your content as necessary to provide 
                the Service.
              </p>
              <p>
                You are responsible for the accuracy and legality of all content you upload, including 
                guest information and event details.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">6. Email Communications</h2>
            <p className="text-slate-gray leading-relaxed">
              When you send invitations or reminders through Elivra, you confirm that you have the 
              necessary permission to contact those recipients. You are responsible for ensuring 
              compliance with applicable anti-spam laws.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">7. Intellectual Property</h2>
            <p className="text-slate-gray leading-relaxed">
              The Service, including its original content, features, and functionality, is owned by 
              Elivra and is protected by international copyright, trademark, and other intellectual 
              property laws. Our templates and designs are provided for your personal, non-commercial 
              event use only.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">8. Disclaimer of Warranties</h2>
            <p className="text-slate-gray leading-relaxed">
              The Service is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, 
              either express or implied. We do not guarantee that the Service will be uninterrupted, 
              secure, or error-free.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">9. Limitation of Liability</h2>
            <p className="text-slate-gray leading-relaxed">
              To the maximum extent permitted by law, Elivra shall not be liable for any indirect, 
              incidental, special, consequential, or punitive damages, or any loss of profits or 
              revenues, whether incurred directly or indirectly.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">10. Termination</h2>
            <p className="text-slate-gray leading-relaxed">
              We reserve the right to suspend or terminate your account at any time for violations 
              of these Terms. You may also close your account at any time by contacting us. Upon 
              termination, your right to use the Service will immediately cease.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">11. Changes to Terms</h2>
            <p className="text-slate-gray leading-relaxed">
              We may modify these Terms at any time. We will notify users of significant changes 
              via email or through the Service. Continued use of the Service after changes 
              constitutes acceptance of the new Terms.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">12. Contact Information</h2>
            <p className="text-slate-gray leading-relaxed">
              If you have any questions about these Terms, please contact us at:
            </p>
            <p className="mt-4">
              <a href="mailto:ayeniemmanuel914@gmail.com" className="text-gold-foil hover:underline">
                ayeniemmanuel914@gmail.com
              </a>
            </p>
          </section>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="bg-royal-navy text-pure-white/60 py-6 px-4 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} Elivra. All rights reserved.</p>
      </footer>
    </div>
  );
}
