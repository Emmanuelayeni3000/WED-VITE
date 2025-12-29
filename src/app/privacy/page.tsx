import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | Elivra',
  description: 'Learn how Elivra collects, uses, and protects your personal information.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-pearl-beige">
      {/* Header */}
      <header className="bg-royal-navy text-pure-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-gold-foil hover:text-gold-foil/80 transition mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="font-playfair-display text-4xl md:text-5xl font-bold">Privacy Policy</h1>
          <p className="mt-4 text-pure-white/80 text-lg">
            Last updated: December 2024
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12 space-y-8">
          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Introduction</h2>
            <p className="text-slate-gray leading-relaxed">
              At Elivra, we take your privacy seriously. This Privacy Policy explains how we collect, 
              use, disclose, and safeguard your information when you use our event management platform. 
              Please read this policy carefully to understand our practices regarding your personal data.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Information We Collect</h2>
            <div className="space-y-4 text-slate-gray leading-relaxed">
              <div>
                <h3 className="font-semibold text-royal-navy mb-2">Personal Information</h3>
                <p>When you register for an account, we collect:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Name and email address</li>
                  <li>Phone number (optional)</li>
                  <li>Profile information</li>
                  <li>Password (encrypted)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-royal-navy mb-2">Event and Guest Data</h3>
                <p>When you create events, we store:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Event details (name, date, location, description)</li>
                  <li>Guest information (names, email addresses, RSVP status)</li>
                  <li>Table assignments and seating arrangements</li>
                  <li>Invitation preferences and customizations</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-royal-navy mb-2">Usage Information</h3>
                <p>We automatically collect:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Log data (IP address, browser type, pages visited)</li>
                  <li>Device information</li>
                  <li>Cookies and similar tracking technologies</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">How We Use Your Information</h2>
            <ul className="list-disc ml-6 text-slate-gray leading-relaxed space-y-2">
              <li>To provide and maintain our services</li>
              <li>To send email invitations and reminders on your behalf</li>
              <li>To process RSVP responses and manage guest lists</li>
              <li>To generate QR codes for event check-in</li>
              <li>To communicate with you about your account and events</li>
              <li>To improve our platform and develop new features</li>
              <li>To ensure security and prevent fraud</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Data Sharing</h2>
            <p className="text-slate-gray leading-relaxed">
              We do not sell, trade, or rent your personal information to third parties. We may share 
              your information only in the following circumstances:
            </p>
            <ul className="list-disc ml-6 mt-4 text-slate-gray leading-relaxed space-y-2">
              <li><strong>Service Providers:</strong> With trusted service providers who assist in operating our platform (e.g., email delivery services)</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
              <li><strong>Consent:</strong> With your explicit consent</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Data Security</h2>
            <p className="text-slate-gray leading-relaxed">
              We implement appropriate technical and organizational security measures to protect your 
              personal data against unauthorized access, alteration, disclosure, or destruction. This includes:
            </p>
            <ul className="list-disc ml-6 mt-4 text-slate-gray leading-relaxed space-y-2">
              <li>SSL/TLS encryption for data in transit</li>
              <li>Encrypted storage for sensitive data</li>
              <li>Regular security audits and updates</li>
              <li>Secure password hashing</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Your Rights</h2>
            <p className="text-slate-gray leading-relaxed">You have the right to:</p>
            <ul className="list-disc ml-6 mt-4 text-slate-gray leading-relaxed space-y-2">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Delete your account and associated data</li>
              <li>Export your data</li>
              <li>Opt out of marketing communications</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Contact Us</h2>
            <p className="text-slate-gray leading-relaxed">
              If you have any questions about this Privacy Policy or our data practices, please contact us at:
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
