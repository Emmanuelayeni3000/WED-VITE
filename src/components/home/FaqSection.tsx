'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    question: "Is Elivra really free to use?",
    answer: "Yes! Elivra is free to get started. You can create events, manage guest lists, send digital invitations, and track RSVPs without adding a credit card. We believe in providing essential tools for your celebration completely free."
  },
  {
    question: "Do my guests need to download an app?",
    answer: "No, not at all. Your guests receive a link to a personalized, mobile-responsive web page where they can view event details and RSVP instantly. It works seamlessly on any device without any downloads."
  },
  {
    question: "How does the QR code check-in work?",
    answer: "Each guest receives a unique QR code on their invitation card after RSVPing. On the day of your event, your team can use our built-in scanner (or any QR scanner) to scan codes for instant verification and table assignment."
  },
  {
    question: "Can I manage multiple events like a Wedding and Reception?",
    answer: "Absolutely. You can create separate events in your dashboard for different parts of your celebration (e.g., Wedding Ceremony, Reception, Rehearsal Dinner) and manage guest lists for each one independently."
  },
  {
    question: "Can I export my guest list data?",
    answer: "Yes, you can export your entire guest list, including RSVP status, and table assignments, to a PDF file at any time for offline use or sharing with vendors."
  }
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative overflow-hidden py-24 bg-pearl-beige/30">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 -mt-20 -mr-20 h-96 w-96 rounded-full bg-gold-foil/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 -mb-20 -ml-20 h-96 w-96 rounded-full bg-royal-navy/5 blur-3xl" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-gold-foil/10 px-4 py-1.5 text-sm font-semibold text-royal-navy mb-6">
            <HelpCircle className="h-4 w-4 text-gold-foil" />
            <span className="uppercase tracking-widest">Common Questions</span>
          </div>
          <h2 className="font-playfair-display text-4xl text-royal-navy sm:text-5xl font-medium">
            Frequently Asked <span className="text-gold-foil font-great-vibes">Questions</span>
          </h2>
          <p className="mt-4 text-lg text-slate-gray max-w-2xl mx-auto">
            Everything you need to know about planning your perfect celebration with Elivra.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              key={index}
              className={cn(
                "group rounded-2xl border transition-all duration-300",
                openIndex === index 
                  ? "bg-white border-gold-foil/30 shadow-lg shadow-gold-foil/5" 
                  : "bg-white/60 border-transparent hover:bg-white hover:border-gold-foil/20"
              )}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="flex w-full items-center justify-between p-6 text-left"
              >
                <span className={cn(
                  "text-lg font-medium transition-colors font-playfair-display",
                  openIndex === index ? "text-royal-navy" : "text-royal-navy/80"
                )}>
                  {faq.question}
                </span>
                <span className={cn(
                  "ml-6 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                  openIndex === index 
                    ? "border-gold-foil bg-gold-foil text-white rotate-180" 
                    : "border-slate-200 bg-transparent text-slate-400 group-hover:border-gold-foil group-hover:text-gold-foil"
                )}>
                  {openIndex === index ? (
                    <Minus className="h-5 w-5" />
                  ) : (
                    <Plus className="h-5 w-5" />
                  )}
                </span>
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 text-slate-gray leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
