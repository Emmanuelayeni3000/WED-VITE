import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Cookie Policy | Elivra',
  description: 'Learn how Elivra uses cookies and similar technologies.',
};

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-pearl-beige">
      {/* Header */}
      <header className="bg-royal-navy text-pure-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-gold-foil hover:text-gold-foil/80 transition mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="font-playfair-display text-4xl md:text-5xl font-bold">Cookie Policy</h1>
          <p className="mt-4 text-pure-white/80 text-lg">
            Last updated: December 2024
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12 space-y-8">
          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">What Are Cookies?</h2>
            <p className="text-slate-gray leading-relaxed">
              Cookies are small text files that are placed on your computer or mobile device when 
              you visit a website. They are widely used to make websites work more efficiently 
              and to provide information to the website owners.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">How We Use Cookies</h2>
            <p className="text-slate-gray leading-relaxed mb-4">
              Elivra uses cookies and similar technologies for the following purposes:
            </p>
            
            <div className="space-y-6">
              <div className="border-l-4 border-gold-foil pl-4">
                <h3 className="font-semibold text-royal-navy mb-2">Essential Cookies</h3>
                <p className="text-slate-gray text-sm leading-relaxed">
                  These cookies are necessary for the website to function properly. They enable core 
                  functionality such as security, session management, and remembering your login 
                  status. These cookies cannot be disabled.
                </p>
              </div>

              <div className="border-l-4 border-gold-foil pl-4">
                <h3 className="font-semibold text-royal-navy mb-2">Authentication Cookies</h3>
                <p className="text-slate-gray text-sm leading-relaxed">
                  These cookies help us recognize you when you return to our website, maintain 
                  your session while you use the platform, and keep you logged in securely.
                </p>
              </div>

              <div className="border-l-4 border-gold-foil pl-4">
                <h3 className="font-semibold text-royal-navy mb-2">Preference Cookies</h3>
                <p className="text-slate-gray text-sm leading-relaxed">
                  These cookies remember your preferences and settings, such as your preferred 
                  language, timezone, and display preferences, to provide a personalized experience.
                </p>
              </div>

              <div className="border-l-4 border-gold-foil pl-4">
                <h3 className="font-semibold text-royal-navy mb-2">Analytics Cookies</h3>
                <p className="text-slate-gray text-sm leading-relaxed">
                  We may use analytics cookies to understand how visitors interact with our website. 
                  This helps us improve our platform and user experience. These cookies collect 
                  information anonymously.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Cookies We Use</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-slate-gray">
                <thead>
                  <tr className="border-b-2 border-royal-navy/10">
                    <th className="text-left py-3 pr-4 font-semibold text-royal-navy">Cookie Name</th>
                    <th className="text-left py-3 pr-4 font-semibold text-royal-navy">Purpose</th>
                    <th className="text-left py-3 font-semibold text-royal-navy">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-royal-navy/5">
                    <td className="py-3 pr-4">next-auth.session-token</td>
                    <td className="py-3 pr-4">Maintains your login session</td>
                    <td className="py-3">Session</td>
                  </tr>
                  <tr className="border-b border-royal-navy/5">
                    <td className="py-3 pr-4">next-auth.csrf-token</td>
                    <td className="py-3 pr-4">Security token to prevent CSRF attacks</td>
                    <td className="py-3">Session</td>
                  </tr>
                  <tr className="border-b border-royal-navy/5">
                    <td className="py-3 pr-4">next-auth.callback-url</td>
                    <td className="py-3 pr-4">Redirect URL after authentication</td>
                    <td className="py-3">Session</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Third-Party Cookies</h2>
            <p className="text-slate-gray leading-relaxed">
              We may use third-party services that set their own cookies. These may include:
            </p>
            <ul className="list-disc ml-6 mt-4 text-slate-gray leading-relaxed space-y-2">
              <li><strong>Google Authentication:</strong> If you choose to sign in with Google, 
                Google may set cookies for authentication purposes.</li>
              <li><strong>Email Delivery Services:</strong> Our email service provider may use 
                tracking technologies to measure email engagement.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Managing Cookies</h2>
            <p className="text-slate-gray leading-relaxed">
              Most web browsers allow you to control cookies through their settings. You can:
            </p>
            <ul className="list-disc ml-6 mt-4 text-slate-gray leading-relaxed space-y-2">
              <li>View what cookies are stored on your device</li>
              <li>Delete all or individual cookies</li>
              <li>Block third-party cookies</li>
              <li>Block all cookies from specific sites</li>
              <li>Set your browser to notify you when a cookie is set</li>
            </ul>
            <p className="text-slate-gray leading-relaxed mt-4">
              Please note that blocking essential cookies may affect the functionality of our 
              website and prevent you from using certain features.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Updates to This Policy</h2>
            <p className="text-slate-gray leading-relaxed">
              We may update this Cookie Policy from time to time. Any changes will be posted on 
              this page with an updated revision date.
            </p>
          </section>

          <section>
            <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">Contact Us</h2>
            <p className="text-slate-gray leading-relaxed">
              If you have any questions about our use of cookies, please contact us at:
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
