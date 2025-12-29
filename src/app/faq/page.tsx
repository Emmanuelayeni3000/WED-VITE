import Link from 'next/link';
import { ArrowLeft, ChevronDown } from 'lucide-react';

export const metadata = {
  title: 'FAQ | Elivra',
  description: 'Frequently asked questions about Elivra event management platform.',
};

const faqs = [
  {
    category: 'Getting Started',
    questions: [
      {
        q: 'What is Elivra?',
        a: 'Elivra is an elegant digital invitation and event management platform. It helps you create beautiful invitations, manage guest lists, track RSVPs, organize table seating, and provide seamless check-in experiences at your events.',
      },
      {
        q: 'Is Elivra free to use?',
        a: 'Yes! Elivra offers a free tier that includes event creation, guest management, digital invitations, and RSVP tracking. You can start planning your event without any cost.',
      },
      {
        q: 'What types of events can I manage with Elivra?',
        a: 'Elivra supports all types of celebrations including weddings, receptions, birthday parties, anniversaries, baby showers, corporate events, graduations, memorial services, and more.',
      },
    ],
  },
  {
    category: 'Invitations & RSVPs',
    questions: [
      {
        q: 'How do guests receive their invitations?',
        a: 'Guests receive personalized email invitations with a unique link to your event page. They can view event details, RSVP, and download their invite card with a QR code.',
      },
      {
        q: 'Can guests download their invitation?',
        a: 'Yes! After RSVPing, guests can download a beautiful invite card that includes their name, table assignment, and a unique QR code for check-in at the venue.',
      },
      {
        q: 'How do RSVP reminders work?',
        a: 'You can send automated reminders to guests who haven\'t responded yet. Set custom reminder schedules to maximize your response rate.',
      },
    ],
  },
  {
    category: 'Guest Management',
    questions: [
      {
        q: 'Can I import my guest list?',
        a: 'Yes! You can import guests from CSV or Excel files. You can also add guests manually one by one.',
      },
      {
        q: 'How do I assign guests to tables?',
        a: 'Use the Tables section in your dashboard to create tables with custom names and capacities. Then assign guests to tables from the guest list or table management views.',
      },
      {
        q: 'Can guests bring plus-ones?',
        a: 'You can configure whether guests are allowed to bring plus-ones when sending invitations. This setting can be customized per event.',
      },
    ],
  },
  {
    category: 'QR Code & Check-in',
    questions: [
      {
        q: 'How does QR code check-in work?',
        a: 'Each guest\'s invite card contains a unique QR code. At the venue, use Elivra\'s built-in QR scanner to instantly verify guests, confirm their attendance, and display their table assignment.',
      },
      {
        q: 'Do I need special equipment for QR scanning?',
        a: 'No special equipment needed! The QR scanner works on any smartphone or tablet with a camera. Just open the scanner in your browser.',
      },
    ],
  },
  {
    category: 'Account & Privacy',
    questions: [
      {
        q: 'How is my data protected?',
        a: 'We take data privacy seriously. All data is encrypted in transit and at rest. We never share your personal information or guest data with third parties.',
      },
      {
        q: 'Can I delete my account?',
        a: 'Yes, you can request account deletion at any time. This will permanently remove all your events, guest lists, and associated data.',
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-pearl-beige">
      {/* Header */}
      <header className="bg-royal-navy text-pure-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-gold-foil hover:text-gold-foil/80 transition mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="font-playfair-display text-4xl md:text-5xl font-bold">Frequently Asked Questions</h1>
          <p className="mt-4 text-pure-white/80 text-lg">
            Find answers to common questions about Elivra.
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="space-y-12">
          {faqs.map((category, categoryIndex) => (
            <div key={categoryIndex}>
              <h2 className="font-playfair-display text-2xl text-royal-navy mb-6 pb-2 border-b-2 border-gold-foil/30">
                {category.category}
              </h2>
              <div className="space-y-4">
                {category.questions.map((faq, faqIndex) => (
                  <details 
                    key={faqIndex} 
                    className="group bg-white rounded-lg shadow-sm border border-royal-navy/10 overflow-hidden"
                  >
                    <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                      <span className="font-semibold text-royal-navy pr-4">{faq.q}</span>
                      <ChevronDown className="h-5 w-5 text-gold-foil shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-5 pb-5 text-slate-gray leading-relaxed">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Still Have Questions */}
        <div className="mt-16 text-center bg-white rounded-xl p-8 shadow-lg">
          <h2 className="font-playfair-display text-2xl text-royal-navy mb-4">
            Still have questions?
          </h2>
          <p className="text-slate-gray mb-6">
            Can&apos;t find the answer you&apos;re looking for? We&apos;re here to help.
          </p>
          <Link 
            href="/contact"
            className="inline-flex items-center justify-center px-6 py-3 bg-royal-navy text-pure-white rounded-lg hover:bg-royal-navy/90 transition font-semibold"
          >
            Contact Us
          </Link>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="bg-royal-navy text-pure-white/60 py-6 px-4 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} Elivra. All rights reserved.</p>
      </footer>
    </div>
  );
}
