import {
  Check,
  Copy,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FormEvent, useState } from 'react';
import { PORTFOLIO_OWNER } from '../data/portfolioData';

export function ContactSection() {
  const prefersReduced = useReducedMotion();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('Java Backend & SMS Systems');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email address, and project brief.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const handleCopy = async (text: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <section id="contact" className="relative pt-24 pb-16">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 rounded-2xl border border-white/10 bg-[#090B10]/94 p-7 md:p-10"
        >
          {/* Left Direct Channels + Instagram QR */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-medium text-[#A3FF12] tracking-wide mb-2">
                Direct Contact · {PORTFOLIO_OWNER.name}
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#EEF4FA] mb-4"
                style={{ textWrap: 'balance' }}
              >
                Connect on WhatsApp, Call, Email, or Instagram.
              </h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed mb-7 max-w-lg">
                Java Developer working on the IndusInd Bank SMS System and building
                interactive 3D web experiences. Reach out anytime for engineering
                discussions or collaborations.
              </p>

              {/* Direct Contact Actions */}
              <div className="space-y-3">
                {/* Mobile & WhatsApp */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`tel:${PORTFOLIO_OWNER.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/12 bg-[#050608] text-sm font-mono-tabular font-medium text-[#EEF4FA] hover:border-[#A3FF12]/40 transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#A3FF12]" />
                    {PORTFOLIO_OWNER.phone}
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(PORTFOLIO_OWNER.phoneRaw, 'phone')}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-white/12 text-xs font-medium text-[#94A3B8] hover:text-[#EEF4FA] hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#A3FF12]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>

                  <a
                    href={PORTFOLIO_OWNER.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#A3FF12] text-[#050608] text-xs font-semibold hover:bg-[#b8ff47] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>

                {/* Email */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`mailto:${PORTFOLIO_OWNER.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/12 bg-[#050608] text-sm font-medium text-[#EEF4FA] hover:border-[#A3FF12]/40 transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[#A3FF12]" />
                    {PORTFOLIO_OWNER.email}
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(PORTFOLIO_OWNER.email, 'email')}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-white/12 text-xs font-medium text-[#94A3B8] hover:text-[#EEF4FA] hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#A3FF12]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Scannable Instagram Card */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-xl border border-white/10 bg-[#050608] p-4">
              <a
                href={PORTFOLIO_OWNER.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 overflow-hidden rounded-lg bg-[#EEF4FA] p-1.5 block hover:opacity-95 transition-opacity"
                aria-label="Open Instagram profile @i_am_krishna_576"
              >
                <img
                  src={PORTFOLIO_OWNER.instagramQrPath}
                  alt="Instagram QR code for @i_am_krishna_576"
                  referrerPolicy="no-referrer"
                  className="h-28 w-28 object-contain"
                />
              </a>

              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3FF12] mb-1">
                  <Instagram className="h-3.5 w-3.5" />
                  Instagram
                </div>
                <div className="font-display text-lg font-semibold text-[#EEF4FA]">
                  {PORTFOLIO_OWNER.instagramHandle}
                </div>
                <p className="text-xs text-[#94A3B8] mt-1 mb-3">
                  Scan the QR code with your phone camera or open profile directly.
                </p>
                <a
                  href={PORTFOLIO_OWNER.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/15 text-xs font-medium text-[#EEF4FA] hover:border-[#A3FF12]/40 hover:bg-white/5 transition-colors"
                >
                  Open Instagram
                </a>
              </div>
            </div>
          </div>

          {/* Right Project Inquiry Form */}
          <div className="lg:col-span-6">
            {submitted ? (
              <div className="flex h-full min-h-[340px] flex-col items-start justify-center rounded-xl border border-white/10 bg-[#050608] p-8">
                <div className="text-xs font-medium text-[#A3FF12] mb-2">
                  Message Ready
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#EEF4FA] mb-2">
                  Thanks, {name}.
                </h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed mb-6">
                  Your message about <span className="text-[#EEF4FA]">{scope}</span> is
                  ready. Send it directly via WhatsApp or Email for the fastest reply.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`${PORTFOLIO_OWNER.whatsappUrl}?text=${encodeURIComponent(
                      `Hi Krishna, I am ${name} (${email}). Topic: ${scope}. ${message}`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3FF12] text-[#050608] text-xs font-semibold hover:bg-[#b8ff47] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send via WhatsApp
                  </a>
                  <a
                    href={`mailto:${PORTFOLIO_OWNER.email}?subject=${encodeURIComponent(
                      `Inquiry: ${scope}`,
                    )}&body=${encodeURIComponent(
                      `Hi Krishna,\n\nName: ${name}\nEmail: ${email}\n\n${message}`,
                    )}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EEF4FA] text-[#050608] text-xs font-semibold hover:bg-white transition-colors"
                  >
                    Open in Mail Client
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="px-4 py-2.5 rounded-lg border border-white/12 text-xs font-medium text-[#EEF4FA] hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Send Another Note
                  </button>
                </div>
              </div>
            ) : (
              <form
                name="portfolio-contact"
                method="POST"
                data-netlify="true"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <input type="hidden" name="form-name" value="portfolio-contact" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#94A3B8] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Krishna Chavan"
                      className="w-full rounded-lg border border-white/12 bg-[#050608] px-4 py-2.5 text-sm text-[#EEF4FA] placeholder:text-[#475569] focus:border-[#A3FF12] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#94A3B8] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="krishnachavan8866@gmail.com"
                      className="w-full rounded-lg border border-white/12 bg-[#050608] px-4 py-2.5 text-sm text-[#EEF4FA] placeholder:text-[#475569] focus:border-[#A3FF12] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-scope"
                    className="block text-xs font-medium text-[#94A3B8] mb-1.5"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-scope"
                    name="scope"
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    className="w-full rounded-lg border border-white/12 bg-[#050608] px-4 py-2.5 text-sm text-[#EEF4FA] focus:border-[#A3FF12] focus:outline-none"
                  >
                    <option>Java Backend & SMS Systems</option>
                    <option>Interactive 3D Website</option>
                    <option>Custom GLSL Shaders & Motion</option>
                    <option>Full-Stack Engineering Opportunity</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#94A3B8] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your project idea, role, or message for Krishna..."
                    className="w-full rounded-lg border border-white/12 bg-[#050608] px-4 py-2.5 text-sm text-[#EEF4FA] placeholder:text-[#475569] focus:border-[#A3FF12] focus:outline-none resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#F87171]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#A3FF12] text-[#050608] text-sm font-semibold hover:bg-[#b8ff47] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
                >
                  Send Message
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </motion.div>

        {/* Quiet Editorial Footer */}
        <footer className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <div>
            © {new Date().getFullYear()} {PORTFOLIO_OWNER.name} · Java Developer
            (IndusInd Bank SMS System).
          </div>
          <div className="flex items-center gap-6">
            <a href="#top" className="hover:text-[#EEF4FA] transition-colors">
              Back to top
            </a>
            <a
              href={PORTFOLIO_OWNER.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#EEF4FA] transition-colors"
            >
              WhatsApp
            </a>
            <a
              href={PORTFOLIO_OWNER.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#EEF4FA] transition-colors"
            >
              Instagram
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
