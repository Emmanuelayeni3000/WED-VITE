import Link from 'next/link';
import Image from 'next/image';
import { Mail, Globe, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Contact Us | Elivra',
  description: 'Get in touch with the Elivra team for support, feedback, or inquiries.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-pearl-beige">
      {/* Header */}
      <header className="bg-royal-navy text-pure-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-gold-foil hover:text-gold-foil/80 transition mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="font-playfair-display text-4xl md:text-5xl font-bold">Contact Us</h1>
          <p className="mt-4 text-pure-white/80 text-lg">
            Have questions or feedback? We&apos;d love to hear from you.
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Information */}
          <Card className="wedding-elevated-card border-0">
            <CardContent className="p-8">
              <h2 className="font-playfair-display text-2xl text-royal-navy mb-6">Get in Touch</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-pearl-beige rounded-lg">
                    <Mail className="h-6 w-6 text-royal-navy" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-royal-navy">Email Us</h3>
                    <p className="text-slate-gray mt-1">For general inquiries and support</p>
                    <a 
                      href="mailto:ayeniemmanuel914@gmail.com"
                      className="text-gold-foil hover:underline mt-2 inline-block"
                    >
                      ayeniemmanuel914@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-pearl-beige rounded-lg">
                    <Globe className="h-6 w-6 text-royal-navy" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-royal-navy">Website</h3>
                    <p className="text-slate-gray mt-1">Visit the developer&apos;s portfolio</p>
                    <a 
                      href="https://eawebcraft.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gold-foil hover:underline mt-2 inline-block"
                    >
                      eawebcraft.vercel.app
                    </a>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Developer Info */}
          <Card className="wedding-elevated-card border-0 bg-gradient-to-br from-royal-navy to-royal-navy/90">
            <CardContent className="p-8 text-pure-white">
              <h2 className="font-playfair-display text-2xl text-royal-navy mb-6">About the Developer</h2>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="h-16 w-16 rounded-full bg-gold-foil/20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-gold-foil">EA</span>
                </div>
                <div>
                  <h3 className="font-semibold text-royal-navy text-xl">Emmanuel Ayeni</h3>
                  <p className="text-royal-navy">Full Stack Developer</p>
                </div>
              </div>

              <p className="text-royal-navy/80 leading-relaxed mb-6">
                Elivra was crafted with passion and attention to detail. Every feature is designed 
                to make your event planning experience elegant and effortless.
              </p>

              <div className="space-y-3">
                <a 
                  href="mailto:ayeniemmanuel914@gmail.com"
                  className="block"
                >
                  <Button className="w-full bg-gold-foil text-royal-navy hover:bg-gold-foil/90">
                    <Mail className="h-4 w-4 mr-2" />
                    Send Email
                  </Button>
                </a>
                <a 
                  href="https://eawebcraft.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button variant="outline" className="w-full border-pure-white/30 text-royal-navy hover:bg-royal-navy/10">
                    <Globe className="h-4 w-4 mr-2" />
                    Visit Portfolio
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Response Time Notice */}
        <div className="mt-8 text-center text-slate-gray">
          <p>We typically respond within 24-48 hours.</p>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="bg-royal-navy text-pure-white/60 py-6 px-4 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} Elivra. All rights reserved.</p>
      </footer>
    </div>
  );
}
