import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContactViewModel } from './viewmodels/useContactViewModel';
import { EMAIL_DIRECTORY, SOCIAL_LINKS } from './types/contact.constants';

const SOCIAL_ICONS: Record<(typeof SOCIAL_LINKS)[number]['label'], ReactNode> = {
  Facebook: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  Instagram: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  YouTube: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon points="9.75,15.02 15.5,12 9.75,8.98 9.75,15.02" fill="white" />
    </svg>
  ),
};

const MAIL_ICON = (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="3" />
    <polyline points="2,4 12,13 22,4" />
  </svg>
);

const Contact = () => {
  const { form, isSubmitted, isLoading, error, handleChange, handleSubmit, handleReset } =
    useContactViewModel();

  const inputClass =
    'w-full bg-transparent border-b border-soft-linen/15 py-3 text-soft-linen font-sans text-base placeholder:text-soft-linen/25 focus:border-harvest-orange outline-none transition-colors duration-300';
  const labelClass =
    'block text-[10px] uppercase tracking-[0.25em] font-bold text-soft-linen/50 mb-2';

  return (
    <section className="py-12 md:pt-32 md:pb-20 bg-midnight-teal">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 items-start">

          {/* ── LEFT COLUMN ─────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="flex flex-col"
          >
            <span className="text-harvest-orange uppercase tracking-[0.4em] text-[10px] font-bold mb-6 block">
              Direct Connection
            </span>
            <h2
              className="text-5xl md:text-7xl text-soft-linen lowercase tracking-tighter mb-6"
              style={{ fontFamily: 'Vogun, serif' }}
            >
              reach out.
            </h2>
            <p className="font-sans text-sm md:text-base text-soft-linen/60 leading-relaxed max-w-md mb-12 italic">
              "We typically respond within 24 hours. Your words are valued and held in confidence."
            </p>

            {/* Email Directory */}
            <div className="mb-10">
              <span className="font-sans text-[10px] uppercase tracking-[0.4em] text-harvest-orange font-bold block mb-3">
                Email Directory
              </span>
              <div className="border-y border-soft-linen/10 divide-y divide-soft-linen/10">
                {EMAIL_DIRECTORY.map((c) => (
                  <a
                    key={c.email}
                    href={`mailto:${c.email}`}
                    className="group flex items-center gap-4 py-4"
                  >
                    <span className="shrink-0 w-10 h-10 rounded-full border border-soft-linen/15 flex items-center justify-center text-soft-linen/60 group-hover:border-harvest-orange group-hover:text-harvest-orange group-hover:bg-harvest-orange/10 transition-all duration-300">
                      {MAIL_ICON}
                    </span>
                    <span className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-sans text-[9px] uppercase tracking-[0.25em] text-soft-linen/45 font-bold">
                        {c.label}
                      </span>
                      <span className="font-sans text-sm md:text-base text-soft-linen/90 group-hover:text-harvest-orange transition-colors duration-300 truncate">
                        {c.email}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Social Media Links */}
            <div>
              <span className="font-sans text-[10px] uppercase tracking-[0.4em] text-harvest-orange font-bold block mb-3">
                Follow Us
              </span>
              <div className="flex items-center gap-3">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${s.label} — ${s.handle}`}
                    className="w-11 h-11 rounded-full border border-soft-linen/15 flex items-center justify-center text-soft-linen/70 hover:bg-harvest-orange hover:text-midnight-teal hover:border-harvest-orange transition-all duration-300"
                  >
                    {SOCIAL_ICONS[s.label]}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ── RIGHT COLUMN — FORM / SUCCESS ───────────────────────── */}
          <div>
            <AnimatePresence mode="wait">
              {!isSubmitted ? (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-7"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="contact-first-name" className={labelClass}>First Name</label>
                      <input
                        id="contact-first-name"
                        type="text"
                        name="firstName"
                        required
                        value={form.firstName}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Jane"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-last-name" className={labelClass}>Last Name</label>
                      <input
                        id="contact-last-name"
                        type="text"
                        name="lastName"
                        required
                        value={form.lastName}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Doe"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-email" className={labelClass}>Email *</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="jane@example.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className={labelClass}>Message</label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      name="message"
                      required
                      value={form.message}
                      onChange={handleChange}
                      className={`${inputClass} resize-none`}
                      placeholder="How can we help you?"
                    />
                  </div>

                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm font-sans"
                    >
                      {error}
                    </motion.p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mt-2">
                    <p className="font-sans text-xs text-soft-linen/30 leading-relaxed max-w-xs">
                      We typically respond within 24 hours. Your words are valued and held in confidence.
                    </p>
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={isLoading ? {} : { scale: 1.05 }}
                      whileTap={isLoading ? {} : { scale: 0.95 }}
                      className="shrink-0 w-full sm:w-auto bg-harvest-orange text-soft-linen px-12 py-4 rounded-full font-bold uppercase tracking-[0.25em] text-[11px] shadow-2xl shadow-harvest-orange/20 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isLoading ? 'Sending…' : 'Send Message'}
                    </motion.button>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center justify-center text-center py-16"
                >
                  <div className="w-16 h-16 rounded-full bg-harvest-orange/10 border border-harvest-orange/30 flex items-center justify-center mb-6">
                    <svg
                      className="w-7 h-7 text-harvest-orange"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>

                  <p
                    className="text-soft-linen text-3xl tracking-tight mb-3"
                    style={{ fontFamily: 'Vogun, serif' }}
                  >
                    Message sent!
                  </p>
                  <p className="text-soft-linen/60 text-sm leading-relaxed max-w-xs mb-8">
                    Thanks, {form.firstName || 'friend'}! We'll get back to you within 24 hours.
                  </p>

                  <button
                    onClick={handleReset}
                    className="px-8 py-3 rounded-full border border-soft-linen/20 text-soft-linen font-sans text-[10px] uppercase tracking-[0.25em] font-bold hover:bg-harvest-orange hover:text-soft-linen hover:border-harvest-orange transition-all duration-300"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Contact;
