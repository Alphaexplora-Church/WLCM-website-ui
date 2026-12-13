import { motion } from 'framer-motion';

interface FooterProps {
  id?: string;
}

const EMAIL_DIRECTORY = [
  { label: 'Management', email: 'management@wordsoflife.ph' },
  { label: 'Membership', email: 'membership@wordsoflife.ph' },
  { label: 'Ministries', email: 'ministries@wordsoflife.ph' },
];

const SOCIAL_LINKS = [
  {
    label: 'Facebook',
    url: 'https://www.facebook.com/WLCMMain',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    url: 'https://www.instagram.com/wordsoflife.ph/',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    url: 'https://www.youtube.com/@wordsoflifeph',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <polygon points="9.75,15.02 15.5,12 9.75,8.98 9.75,15.02" fill="white" />
      </svg>
    ),
  },
];

export default function Footer({ id }: FooterProps) {
  return (
    <footer id={id} className="relative z-10 bg-midnight-teal text-soft-linen border-t border-soft-linen/10 overflow-hidden pb-20 lg:pb-0">

      {/* Main footer body */}
      <div className="max-w-[90rem] mx-auto px-6 md:px-12 pt-10 md:pt-12 pb-8 md:pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:flex xl:flex-row xl:items-start xl:justify-between gap-8 xl:gap-6">

          {/* 1 — Branding: words of life + body text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="order-1 xl:shrink-0 flex flex-col items-start text-left gap-2.5"
          >
            <h2
              className="font-serif text-3xl sm:text-4xl text-soft-linen lowercase tracking-tighter leading-none"
              style={{ fontFamily: 'Vogun, serif' }}
            >
              words of life.
            </h2>
            <p className="font-sans text-soft-linen/40 text-xs leading-relaxed">
              Christian Ministries Inc. · Estd. 2002<br />
              Greenhills, San Juan, Metro Manila
            </p>
          </motion.div>

          {/* 2 — Email Directory (sits between Branding and Connect With Us on xl desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 }}
            className="order-3 sm:col-span-2 xl:order-2 xl:flex-1 xl:min-w-0"
          >
            <span className="font-sans text-xs uppercase tracking-[0.4em] text-soft-linen/40 font-bold block mb-3">
              Email Directory
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {EMAIL_DIRECTORY.map((c, i) => (
                <motion.a
                  key={c.email}
                  href={`mailto:${c.email}`}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.08 }}
                  className={`group flex items-center gap-2 sm:gap-2.5 px-3 xl:px-2.5 2xl:px-3 py-2.5 rounded-xl border border-soft-linen/10 hover:border-harvest-orange/40 hover:bg-harvest-orange/10 transition-all duration-300 ${
                    i === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <div className="shrink-0 w-6 h-6 rounded-md bg-soft-linen/5 flex items-center justify-center group-hover:bg-harvest-orange/15 transition-colors duration-300">
                    <svg className="w-3.5 h-3.5 text-soft-linen/40 group-hover:text-harvest-orange transition-colors duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="3" />
                      <polyline points="2,4 12,13 22,4" />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-sans text-[9px] uppercase tracking-[0.22em] text-soft-linen/35 font-bold">{c.label}</span>
                    <span className="font-sans text-sm md:text-base xl:text-sm min-[1400px]:text-base text-soft-linen/90 group-hover:text-harvest-orange transition-colors duration-300 truncate">{c.email}</span>
                  </div>
                  <svg className="w-3.5 h-3.5 text-soft-linen/20 group-hover:text-harvest-orange group-hover:translate-x-1 transition-all duration-300 ml-auto shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* 3 — Connect With Us + Social icons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="order-2 xl:order-3 xl:shrink-0 flex flex-col items-start sm:items-end sm:text-right gap-3"
          >
            <span className="font-sans text-xs uppercase tracking-[0.4em] text-harvest-orange font-bold block">
              Connect With Us
            </span>

            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-10 h-10 rounded-full border border-soft-linen/15 flex items-center justify-center text-soft-linen/50 hover:border-harvest-orange hover:text-harvest-orange hover:bg-harvest-orange/10 transition-all duration-300"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </motion.div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-[90rem] mx-auto px-6 md:px-12">
        <div className="border-t border-soft-linen/10 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
          <p className="font-sans text-[10px] text-soft-linen/30 tracking-wide">
            © {new Date().getFullYear()} Words of Life Christian Ministries Inc. All rights reserved.
          </p>
          <a
            href="https://www.alphaexplora.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-[10px] text-soft-linen/25 hover:text-harvest-orange transition-colors duration-300 tracking-wide"
          >
            Powered by Alphaexplora Information Technology Services
          </a>
        </div>
      </div>

    </footer>
  );
}
