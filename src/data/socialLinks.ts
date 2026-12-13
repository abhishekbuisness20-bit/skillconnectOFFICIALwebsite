export interface OfficialSocialLink {
  id: 'whatsapp' | 'instagram' | 'telegram' | 'linkedin' | 'youtube' | 'gmail';
  name: string;
  handle: string;
  shortLabel: string;
  description: string;
  href: string;
  isExternal: boolean;
  ariaLabel: string;
  ctaLabel: string;
  iconBg: string;
  iconColor: string;
  hoverBorder: string;
}

export const OFFICIAL_URLS = {
  whatsappCommunity:
    'https://chat.whatsapp.com/LyQB8gBiq1YLRaaUvAdr0j?s=cl&p=a&mlu=4&ilr=4&iam=2',
  instagram:
    'https://www.instagram.com/skillconnectofficial?cnvx=MXRieG5tenk2bDZpMg==',
  telegram: 'https://t.me/skillconnectofficial',
  linkedin:
    'https://www.linkedin.com/in/abhishek-singh-0b25b2448?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  youtube: 'https://youtube.com/@skillconnectofficial?si=BeizCmLg2vYMxumY',
  gmailAddress: 'skillconnectofficiall@gmail.com',
  gmailMailto: 'mailto:skillconnectofficiall@gmail.com',
} as const;

export const CONNECT_SOCIAL_CARDS: OfficialSocialLink[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@skillconnectofficial',
    shortLabel: 'Follow on Instagram',
    description: 'Platform announcements, creator spotlights, and visual updates.',
    href: OFFICIAL_URLS.instagram,
    isExternal: true,
    ariaLabel: 'Follow SkillConnect Official on Instagram (opens in a new tab)',
    ctaLabel: 'Follow',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    hoverBorder: 'hover:border-rose-300',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'Abhishek Singh · Founder',
    shortLabel: 'Connect on LinkedIn',
    description: 'Professional updates, startup milestones, and partnership opportunities.',
    href: OFFICIAL_URLS.linkedin,
    isExternal: true,
    ariaLabel: 'Connect with SkillConnect Founder Abhishek Singh on LinkedIn (opens in a new tab)',
    ctaLabel: 'Connect',
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-700',
    hoverBorder: 'hover:border-sky-300',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@skillconnectofficial',
    shortLabel: 'Subscribe on YouTube',
    description: 'Platform walkthroughs, seller guides, and community stories.',
    href: OFFICIAL_URLS.youtube,
    isExternal: true,
    ariaLabel: 'Subscribe to SkillConnect Official on YouTube (opens in a new tab)',
    ctaLabel: 'Subscribe',
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
    hoverBorder: 'hover:border-red-300',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    handle: OFFICIAL_URLS.gmailAddress,
    shortLabel: 'Email SkillConnect Official',
    description: 'Official enquiries, creator onboarding support, and collaborations.',
    href: OFFICIAL_URLS.gmailMailto,
    isExternal: false,
    ariaLabel: `Send an email to SkillConnect Official at ${OFFICIAL_URLS.gmailAddress}`,
    ctaLabel: 'Send Email',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-[#00A859]',
    hoverBorder: 'hover:border-emerald-300',
  },
];

export const COMMUNITY_LINKS: OfficialSocialLink[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp Community',
    handle: 'Official WhatsApp Group',
    shortLabel: 'Join WhatsApp Community',
    description: 'Instant updates, gig alerts, and direct discussions with SkillConnect members.',
    href: OFFICIAL_URLS.whatsappCommunity,
    isExternal: true,
    ariaLabel: 'Join the official SkillConnect WhatsApp Community (opens in a new tab)',
    ctaLabel: 'Join WhatsApp Community',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-[#00A859]',
    hoverBorder: 'hover:border-emerald-300',
  },
  {
    id: 'telegram',
    name: 'Telegram Community',
    handle: '@skillconnectofficial',
    shortLabel: 'Join Telegram Community',
    description: 'Broadcast channel for platform news, resources, and skill opportunities.',
    href: OFFICIAL_URLS.telegram,
    isExternal: true,
    ariaLabel: 'Join the official SkillConnect Telegram Community (opens in a new tab)',
    ctaLabel: 'Join Telegram Community',
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-600',
    hoverBorder: 'hover:border-sky-300',
  },
];

export const ALL_OFFICIAL_SOCIAL_LINKS: OfficialSocialLink[] = [
  ...COMMUNITY_LINKS,
  ...CONNECT_SOCIAL_CARDS,
];
