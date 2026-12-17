import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { SOCIAL_LINKS } from '../features/Engage/Contact/types/contact.constants';

interface FooterProps {
  id?: string;
}

const SOCIAL_ICONS: Record<(typeof SOCIAL_LINKS)[number]['label'], ReactNode> = {
  Facebook: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  Instagram: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  YouTube: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon points="9.75,15.02 15.5,12 9.75,8.98 9.75,15.02" fill="white" />
    </svg>
  ),
};

const FOOTER_LINK_GROUPS = [
  {
    heading: 'About',
    links: [
      { label: 'Who We Are', to: '/about#manifesto' },
      { label: 'Leadership', to: '/about#leaders' },
      { label: 'Churches', to: '/about#churches' },
      { label: 'Schedule', to: '/about#schedule' },
    ],
  },
  {
    heading: 'Connect',
    links: [
      { label: 'Events', to: '/experience#events' },
      { label: 'Ministries', to: '/experience#ministries' },
      { label: 'Find Freedom', to: '/find-freedom' },
      { label: 'Discover Purpose', to: '/discover-purpose' },
    ],
  },
  {
    heading: 'Explore',
    links: [
      { label: 'Give', to: '/give' },
      { label: 'Sermons', to: '/sermons' },
      { label: 'Contact', to: '/engage#contact' },
    ],
  },
];

const SUNDAY_SERVICES = [
  { time: '10:00 AM', label: 'First Service' },
  { time: '2:00 PM', label: 'Second Service' },
  { time: '4:00 PM', label: 'Third Service' },
];

export default function Footer({ id }: FooterProps) {
  return (
    <footer id={id} className="relative z-10 bg-midnight-teal text-soft-linen border-t border-soft-linen/10 overflow-hidden pb-20 lg:pb-0">

      {/* Main footer body */}
      <div className="max-w-[90rem] mx-auto px-6 md:px-12 pt-10 md:pt-12 pb-8 md:pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1.15fr_repeat(3,minmax(0,1fr))] items-start gap-x-8 gap-y-10 lg:gap-x-6">

          {/* 1 — Branding: logo mark + location */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex h-full flex-col items-start text-left"
          >
            <img
              src="/logo_transparent.png"
              alt="Words of Life tree mark"
              className="h-20 w-20 object-contain"
            />
            <p className="mt-3 font-sans text-soft-linen/40 text-xs leading-relaxed">
              Greenhills, San Juan, Metro Manila
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-9 h-9 rounded-full border border-soft-linen/15 flex items-center justify-center text-soft-linen/50 hover:border-harvest-orange hover:text-harvest-orange hover:bg-harvest-orange/10 transition-all duration-300"
                >
                  {SOCIAL_ICONS[social.label]}
                </a>
              ))}
            </div>
          </motion.div>

          {/* 2 — Sunday service schedule */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 }}
            className="min-w-0"
          >
            <h2 className="font-sans text-xs uppercase tracking-[0.3em] text-harvest-orange font-bold mb-5">
              Sundays
            </h2>
            <div className="space-y-4">
              {SUNDAY_SERVICES.map((service) => (
                <div key={service.time} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-serif text-lg text-soft-linen whitespace-nowrap">{service.time}</span>
                  <span className="font-sans text-xs text-soft-linen/45">{service.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {FOOTER_LINK_GROUPS.map((group, index) => (
            <motion.nav
              key={group.heading}
              aria-label={`${group.heading} footer links`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="min-w-0"
            >
              <h2 className="font-sans text-xs uppercase tracking-[0.3em] text-harvest-orange font-bold mb-5">
                {group.heading}
              </h2>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="font-sans text-sm text-soft-linen/60 hover:text-harvest-orange transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>
          ))}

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
            className="font-sans text-sm text-soft-linen/30 hover:text-harvest-orange transition-colors duration-300 tracking-wide"
          >
            Powered by ALPHAEXPLORA INC.
          </a>
        </div>
      </div>

    </footer>
  );
}
