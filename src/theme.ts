// Same colours as the website: pageengine.in/business, /creators, /students
export type Niche = 'business' | 'creator' | 'student';

export const NICHES = {
  business: {
    label: 'Business',
    icon: 'briefcase',
    primary: '#1A2C8F',
    accent: '#FFC53D',
    soft: '#EEF1FF',
    headline: 'Take your business online',
    sub: 'AI website, products, courses and enquiries in one place.',
    signup: 'https://pageengine.in/register',
  },
  creator: {
    label: 'Creator',
    icon: 'video',
    primary: '#7B1E4E',
    accent: '#FFB199',
    soft: '#FDF0EC',
    headline: 'One link for all your content',
    sub: 'Link-in-bio, media kit and brand enquiries.',
    signup: 'https://pageengine.in/creator/register',
  },
  student: {
    label: 'Student',
    icon: 'book-open',
    primary: '#0D523F',
    accent: '#D9F26A',
    soft: '#EEF6DA',
    headline: 'Start your career here',
    sub: 'Resume, ATS score, portfolio and job openings.',
    signup: 'https://pageengine.in/student/register',
  },
} as const;

/** The one audience this app is for. */
export const APP_NICHE: Niche = 'creator';

export const COLORS = {
  ink: '#10173F',
  muted: '#4B5270',
  placeholder: '#6B7290',
  border: '#D9DCEA',
  background: '#FFFFFF',
  danger: '#B91C1C',
  dangerSoft: '#FEF2F2',
};

export const FONT = {
  regular: 'PlusJakartaSans_400Regular',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};
