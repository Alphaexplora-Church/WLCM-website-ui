// ─── Contact (Discipleship): Constants ────────────────────────────────────────
import type { ContactFormData } from './contact.types';

export const INITIAL_CONTACT_FORM_STATE: ContactFormData = {
  firstName: '',
  lastName: '',
  email: '',
  message: '',
};

export const EMAIL_DIRECTORY = [
  { label: 'Management', email: 'management@wordsoflife.ph' },
  { label: 'Membership', email: 'membership@wordsoflife.ph' },
  { label: 'Ministries', email: 'ministries@wordsoflife.ph' },
] as const;

export const SOCIAL_LINKS = [
  {
    label: 'Facebook',
    handle: '@WLCMMain',
    url: 'https://www.facebook.com/WLCMMain',
  },
  {
    label: 'Instagram',
    handle: '@wordsoflife.ph',
    url: 'https://www.instagram.com/wordsoflife.ph/',
  },
  {
    label: 'YouTube',
    handle: '@wordsoflifeph',
    url: 'https://www.youtube.com/@wordsoflifeph',
  },
] as const;
