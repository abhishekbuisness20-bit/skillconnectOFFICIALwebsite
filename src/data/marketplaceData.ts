import webDesignImg from '../assets/images/service_web_design_1796792353394.jpg';
import logoDesignImg from '../assets/images/service_logo_design_1796792355179.jpg';
import videoEditingImg from '../assets/images/service_video_editing_1796792355220.jpg';
import digitalMarketingImg from '../assets/images/service_digital_marketing_1796792356833.jpg';
import creativeStudioImg from '../assets/images/service_creative_studio_1796792356069.jpg';
import heroCreatorImg from '../assets/images/hero_indian_creator_1796792352106.jpg';

export { heroCreatorImg };

export type MarketplaceCategoryId =
  | 'web-development-design'
  | 'graphic-design'
  | 'video-animation'
  | 'digital-marketing'
  | 'writing-translation'
  | 'data-entry-admin'
  | 'programming-technology'
  | 'business-consulting'
  | 'architecture-interior'
  | 'book-cover-design'
  | 'image-editing'
  | 'other-creative';

export interface MarketplaceCategory {
  id: MarketplaceCategoryId;
  name: string;
  shortName: string;
  description: string;
  iconBg: string;
  iconColor: string;
  iconName:
    | 'Code2'
    | 'PenTool'
    | 'Film'
    | 'TrendingUp'
    | 'FileText'
    | 'Database'
    | 'Terminal'
    | 'Briefcase'
    | 'Compass'
    | 'BookOpen'
    | 'Image'
    | 'Sparkles';
  keywords: string[];
}

export interface ServicePackageTier {
  name: 'Basic' | 'Standard' | 'Premium';
  priceInr: number;
  deliveryDays: number;
  revisions: string;
  summary: string;
  deliverables: string[];
}

export interface SellerProfileInfo {
  id: string;
  username: string;
  displayName: string;
  title: string;
  avatarInitials: string;
  avatarBg: string;
  verified: boolean;
  city: string;
  state: string;
  memberSince: string;
  responseTime: string;
  completedProjects: number;
  languages: string[];
  bio: string;
  skills: string[];
}

export interface MarketplaceService {
  id: string;
  title: string;
  categoryId: MarketplaceCategoryId;
  categoryName: string;
  thumbnail: string;
  thumbnailLabel?: string;
  shortDescription: string;
  fullDescription: string;
  startingPriceInr: number;
  deliveryDays: number;
  rating: number;
  reviewCount: number;
  reviewCountLabel: string;
  isPopular: boolean;
  createdAtTimestamp: number;
  tags: string[];
  deliverables: string[];
  seller: SellerProfileInfo;
  packages: ServicePackageTier[];
  source?: 'curated' | 'firestore';
}

export type MarketplaceSortOption = 'popular' | 'newest' | 'price_asc';

export const POPULAR_SEARCH_TAGS = [
  'Website Design',
  'Logo Design',
  'Video Editing',
  'App Development',
] as const;

export const SERVICE_CATEGORIES: MarketplaceCategory[] = [
  {
    id: 'web-development-design',
    name: 'Web Development & Design',
    shortName: 'Web Dev & Design',
    description: 'Responsive websites, React & Next.js apps, landing pages, and e-commerce storefronts.',
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-600',
    iconName: 'Code2',
    keywords: ['website', 'web design', 'react', 'landing page', 'ecommerce', 'wordpress'],
  },
  {
    id: 'graphic-design',
    name: 'Graphic Design',
    shortName: 'Graphic Design',
    description: 'Original brand logos, visual identities, pitch decks, social creatives, and print assets.',
    iconBg: 'bg-pink-50',
    iconColor: 'text-pink-600',
    iconName: 'PenTool',
    keywords: ['logo', 'branding', 'graphic', 'poster', 'flyer', 'social media'],
  },
  {
    id: 'video-animation',
    name: 'Video & Animation',
    shortName: 'Video & Animation',
    description: 'YouTube video editing, Instagram reels, motion graphics, and commercial explainers.',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    iconName: 'Film',
    keywords: ['video', 'editing', 'reels', 'youtube', 'animation', 'motion'],
  },
  {
    id: 'digital-marketing',
    name: 'Digital Marketing',
    shortName: 'Digital Marketing',
    description: 'SEO audits, Google & Meta ads growth, social media strategy, and lead funnels.',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    iconName: 'TrendingUp',
    keywords: ['seo', 'marketing', 'social media', 'ads', 'growth', 'instagram'],
  },
  {
    id: 'writing-translation',
    name: 'Writing & Translation',
    shortName: 'Writing & Translation',
    description: 'SEO blogs, website copywriting, technical docs, and Hindi-English regional translation.',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    iconName: 'FileText',
    keywords: ['writing', 'copywriting', 'translation', 'hindi', 'blog', 'content'],
  },
  {
    id: 'data-entry-admin',
    name: 'Data Entry & Admin Support',
    shortName: 'Data Entry & Admin',
    description: 'Excel automation, CRM cleanup, web research, virtual assistance, and spreadsheets.',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    iconName: 'Database',
    keywords: ['data entry', 'excel', 'admin', 'virtual assistant', 'research', 'sheets'],
  },
  {
    id: 'programming-technology',
    name: 'Programming & Technology',
    shortName: 'Programming & Tech',
    description: 'Mobile app development, REST APIs, Python automation, Firebase & cloud engineering.',
    iconBg: 'bg-teal-50',
    iconColor: 'text-teal-600',
    iconName: 'Terminal',
    keywords: ['app development', 'mobile app', 'android', 'python', 'api', 'firebase', 'flutter'],
  },
  {
    id: 'business-consulting',
    name: 'Business & Consulting',
    shortName: 'Business & Consulting',
    description: 'Startup pitch decks, financial models, market research, and operations advisory.',
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    iconName: 'Briefcase',
    keywords: ['business', 'consulting', 'pitch deck', 'strategy', 'finance', 'startup'],
  },
  {
    id: 'architecture-interior',
    name: 'Architecture & Interior Design',
    shortName: 'Architecture & Interior',
    description: '2D floor plans, AutoCAD drafting, 3D interior renders, and residential space planning.',
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-600',
    iconName: 'Compass',
    keywords: ['architecture', 'interior', 'autocad', '3d render', 'floor plan', 'home'],
  },
  {
    id: 'book-cover-design',
    name: 'Book Cover Design',
    shortName: 'Book Cover Design',
    description: 'Print-ready book covers, Amazon KDP layouts, eBook covers, and 3D author mockups.',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    iconName: 'BookOpen',
    keywords: ['book cover', 'kdp', 'ebook', 'publishing', 'author', 'illustration'],
  },
  {
    id: 'image-editing',
    name: 'Image Editing',
    shortName: 'Image Editing',
    description: 'E-commerce product retouching, background removal, color grading, and portrait cleanup.',
    iconBg: 'bg-cyan-50',
    iconColor: 'text-cyan-600',
    iconName: 'Image',
    keywords: ['photo editing', 'retouching', 'photoshop', 'product photo', 'background removal'],
  },
  {
    id: 'other-creative',
    name: 'Other Creative Services',
    shortName: 'Other Creative',
    description: 'Custom illustrations, podcast editing, UI/UX prototypes, voiceovers, and bespoke arts.',
    iconBg: 'bg-lime-50',
    iconColor: 'text-lime-700',
    iconName: 'Sparkles',
    keywords: ['creative', 'illustration', 'voiceover', 'podcast', 'art', 'ui ux'],
  },
];

export const CATEGORY_THUMBNAIL_MAP: Record<MarketplaceCategoryId, string> = {
  'web-development-design': webDesignImg,
  'graphic-design': logoDesignImg,
  'video-animation': videoEditingImg,
  'digital-marketing': digitalMarketingImg,
  'writing-translation': '/assets/project-proof-card.jpg',
  'data-entry-admin': '/assets/indian-professionals-hero.jpg',
  'programming-technology': webDesignImg,
  'business-consulting': '/assets/verified-professionals-card.jpg',
  'architecture-interior': creativeStudioImg,
  'book-cover-design': creativeStudioImg,
  'image-editing': logoDesignImg,
  'other-creative': creativeStudioImg,
};

export const MARKETPLACE_SERVICES: MarketplaceService[] = [
  {
    id: 'svc-website-design-dev',
    title: 'Modern Responsive Website Design & Full-Stack Development',
    categoryId: 'web-development-design',
    categoryName: 'Web Development & Design',
    thumbnail: webDesignImg,
    thumbnailLabel: 'Modern Website',
    shortDescription: 'Fast, SEO-ready business websites and custom React web applications built for Indian startups and brands.',
    fullDescription:
      'Get a custom-designed, mobile-first website engineered with clean React, TypeScript, and Tailwind CSS. Includes on-page SEO structure, lightning-fast loading performance, contact form integration, and responsive testing across mobile, tablet, and desktop screens.',
    startingPriceInr: 2999,
    deliveryDays: 5,
    rating: 5.0,
    reviewCount: 1120,
    reviewCountLabel: '1k+',
    isPopular: true,
    createdAtTimestamp: 1765200000000,
    tags: ['Website Design', 'React', 'Landing Page', 'SEO Ready', 'Responsive'],
    deliverables: [
      'Custom responsive UI tailored to your brand',
      'Clean production code with mobile optimization',
      'Contact form & WhatsApp/email inquiry integration',
      'Core Web Vitals & on-page SEO setup',
    ],
    seller: {
      id: 'seller-abhishek',
      username: 'Abhishek_Singh',
      displayName: 'Abhishek Singh',
      title: 'Full-Stack Web Architect & SkillConnect Founder',
      avatarInitials: 'AS',
      avatarBg: 'bg-emerald-600',
      verified: true,
      city: 'Lucknow',
      state: 'Uttar Pradesh',
      memberSince: '2025',
      responseTime: 'Within 2 hours',
      completedProjects: 140,
      languages: ['English', 'Hindi'],
      bio: 'Full-stack web developer and software architect specializing in responsive React applications, scalable Firebase backends, and conversion-focused business websites.',
      skills: ['React & TypeScript', 'Tailwind CSS', 'Firebase', 'SEO Architecture', 'UI Systems'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 2999,
        deliveryDays: 4,
        revisions: '2 Revisions',
        summary: 'Single high-converting responsive landing page with lead form.',
        deliverables: ['1 Custom Responsive Page', 'Mobile & Tablet Ready', 'Basic SEO Meta Tags', 'Inquiry Form Setup'],
      },
      {
        name: 'Standard',
        priceInr: 6999,
        deliveryDays: 7,
        revisions: '4 Revisions',
        summary: 'Complete 5-page business website with clean CMS structure.',
        deliverables: ['Up to 5 Custom Pages', 'Performance Optimization', 'Google Analytics & SEO', 'Source Code Handover'],
      },
      {
        name: 'Premium',
        priceInr: 14999,
        deliveryDays: 12,
        revisions: 'Unlimited Revisions',
        summary: 'Full-stack custom web app with Firebase auth and database.',
        deliverables: ['Up to 10 Pages + Dashboard', 'Firebase Auth & Database', 'Custom Admin Controls', '30 Days Post-Delivery Support'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-professional-logo-design',
    title: 'Professional Minimalist Logo & Brand Identity Design',
    categoryId: 'graphic-design',
    categoryName: 'Graphic Design',
    thumbnail: logoDesignImg,
    thumbnailLabel: 'Logo Design',
    shortDescription: 'Memorable, vector-crafted logos with complete color palette and print-ready brand files.',
    fullDescription:
      'Stand out with an original geometric or typographic brand logo crafted from scratch—never templates. You receive scalable SVG/PDF vector files, transparent PNG exports, social media profile avatars, and clear brand usage guidelines.',
    startingPriceInr: 499,
    deliveryDays: 2,
    rating: 5.0,
    reviewCount: 840,
    reviewCountLabel: '800+',
    isPopular: true,
    createdAtTimestamp: 1765150000000,
    tags: ['Logo Design', 'Brand Identity', 'Minimalist', 'Vector Files'],
    deliverables: [
      'Original custom logo concepts (no stock clipart)',
      'High-resolution PNG, JPG & vector SVG/PDF files',
      'Color palette & typography pairing sheet',
      'Social media avatar & banner kit',
    ],
    seller: {
      id: 'seller-creativepro',
      username: 'CreativePro',
      displayName: 'Ananya Verma',
      title: 'Senior Brand Identity Designer',
      avatarInitials: 'AV',
      avatarBg: 'bg-pink-600',
      verified: true,
      city: 'Bengaluru',
      state: 'Karnataka',
      memberSince: '2025',
      responseTime: 'Within 1 hour',
      completedProjects: 215,
      languages: ['English', 'Hindi', 'Kannada'],
      bio: 'Brand identity designer with 6+ years crafting minimalist logos, packaging systems, and startup brand guidelines across India.',
      skills: ['Logo Design', 'Brand Guidelines', 'Illustrator', 'Figma', 'Packaging'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 499,
        deliveryDays: 2,
        revisions: '2 Revisions',
        summary: '2 initial logo concepts with high-res transparent PNG & JPG.',
        deliverables: ['2 Original Concepts', 'Transparent PNG + JPG', '3D Presentation Mockup'],
      },
      {
        name: 'Standard',
        priceInr: 1499,
        deliveryDays: 3,
        revisions: '5 Revisions',
        summary: '3 concepts + full vector source files and social media kit.',
        deliverables: ['3 Original Concepts', 'Vector SVG / EPS / PDF', 'Social Media Kit', 'Brand Color Codes'],
      },
      {
        name: 'Premium',
        priceInr: 3499,
        deliveryDays: 5,
        revisions: 'Unlimited Revisions',
        summary: 'Complete brand identity system with stationery and guidelines.',
        deliverables: ['4 Concepts + Brand Book', 'Business Card & Letterhead', 'All Vector & Print Files', 'Full Commercial Rights'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-video-editing-youtube',
    title: 'Video Editing for YouTube, Podcasts & Instagram Reels',
    categoryId: 'video-animation',
    categoryName: 'Video & Animation',
    thumbnail: videoEditingImg,
    thumbnailLabel: 'Video Editing',
    shortDescription: 'High-retention editing with crisp motion graphics, dynamic captions, color grading, and clean audio.',
    fullDescription:
      'Transform raw footage into engaging YouTube videos, Instagram Reels, or product explainers. Every edit includes tight pacing, clean transitions, custom kinetic captions, sound design, royalty-free background music, and balanced cinematic color grading.',
    startingPriceInr: 799,
    deliveryDays: 2,
    rating: 5.0,
    reviewCount: 815,
    reviewCountLabel: '800+',
    isPopular: true,
    createdAtTimestamp: 1765100000000,
    tags: ['Video Editing', 'YouTube', 'Reels', 'Motion Graphics', 'Color Grading'],
    deliverables: [
      'Dynamic cuts & retention-focused pacing',
      'Clean subtitles & animated callouts',
      'Color correction & audio noise reduction',
      '1080p or 4K export optimized for YouTube/Instagram',
    ],
    seller: {
      id: 'seller-editwithabhi',
      username: 'EditWithAbhi',
      displayName: 'Abhinav Kulkarni',
      title: 'Commercial Video Editor & Motion Designer',
      avatarInitials: 'AK',
      avatarBg: 'bg-violet-600',
      verified: true,
      city: 'Pune',
      state: 'Maharashtra',
      memberSince: '2025',
      responseTime: 'Within 2 hours',
      completedProjects: 190,
      languages: ['English', 'Hindi', 'Marathi'],
      bio: 'Video editor and colorist helping Indian creators, tech founders, and D2C brands scale audience watch-time on YouTube and short-form video.',
      skills: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Reels & Shorts', 'Sound Design'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 799,
        deliveryDays: 2,
        revisions: '2 Revisions',
        summary: 'Up to 60-second Reel/Short with captions, cuts, and music.',
        deliverables: ['1 Vertical Short/Reel', 'Animated Subtitles', 'Audio Cleanup & Music'],
      },
      {
        name: 'Standard',
        priceInr: 2199,
        deliveryDays: 3,
        revisions: '3 Revisions',
        summary: 'Up to 10-minute YouTube video with B-roll and motion titles.',
        deliverables: ['Up to 10 Min 1080p Edit', 'Motion Graphics & B-Roll', 'Color Grading', 'Thumbnail Frame'],
      },
      {
        name: 'Premium',
        priceInr: 4999,
        deliveryDays: 5,
        revisions: '5 Revisions',
        summary: 'Full 4K flagship YouTube video + 3 repurposed viral clips.',
        deliverables: ['Up to 20 Min 4K Edit', '3 Bonus Vertical Reels', 'Custom Sound Design', 'Project File Option'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-social-media-marketing',
    title: 'Social Media Marketing, SEO Audit & Organic Growth Strategy',
    categoryId: 'digital-marketing',
    categoryName: 'Digital Marketing',
    thumbnail: digitalMarketingImg,
    thumbnailLabel: 'Digital Marketing',
    shortDescription: 'Data-driven Instagram, LinkedIn, and Google Search growth campaigns tailored for Indian markets.',
    fullDescription:
      'Accelerate brand reach and qualified leads with a structured digital growth plan. Covers technical SEO health checks, competitor keyword mapping, content calendars, ad funnel setup, and transparent weekly KPI reporting.',
    startingPriceInr: 999,
    deliveryDays: 3,
    rating: 5.0,
    reviewCount: 730,
    reviewCountLabel: '700+',
    isPopular: true,
    createdAtTimestamp: 1765050000000,
    tags: ['Digital Marketing', 'SEO', 'Instagram Growth', 'Google Ads', 'Analytics'],
    deliverables: [
      'Complete website & social account performance audit',
      '30-day actionable content & keyword roadmap',
      'Ad targeting & conversion tracking review',
      'Clear KPI spreadsheet & executive walkthrough',
    ],
    seller: {
      id: 'seller-marketingpro',
      username: 'MarketingPro',
      displayName: 'Rohan Malhotra',
      title: 'Performance Marketer & SEO Strategist',
      avatarInitials: 'RM',
      avatarBg: 'bg-sky-600',
      verified: true,
      city: 'Gurugram',
      state: 'Haryana',
      memberSince: '2025',
      responseTime: 'Within 1 hour',
      completedProjects: 165,
      languages: ['English', 'Hindi'],
      bio: 'Digital growth consultant helping Indian D2C brands and SaaS startups optimize SEO, Meta campaigns, and organic social discovery.',
      skills: ['Technical SEO', 'Meta & Google Ads', 'Content Strategy', 'GA4 Analytics', 'Lead Gen'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 999,
        deliveryDays: 3,
        revisions: '1 Revision',
        summary: 'Actionable SEO & social media audit report with 15 quick wins.',
        deliverables: ['Full Channel Audit PDF', 'Keyword & Hashtag Sheet', 'Competitor Snapshot'],
      },
      {
        name: 'Standard',
        priceInr: 3499,
        deliveryDays: 5,
        revisions: '2 Revisions',
        summary: '30-day social media growth plan + ad campaign setup.',
        deliverables: ['30-Day Content Calendar', '15 Post Captions & Hooks', 'Ad Funnel Setup', 'Analytics Dashboard'],
      },
      {
        name: 'Premium',
        priceInr: 8999,
        deliveryDays: 10,
        revisions: 'Weekly Syncs',
        summary: 'Full monthly growth management across Search & Social.',
        deliverables: ['Complete SEO On-Page Fix', 'Ad Campaign Optimization', 'Monthly Performance Report', 'Direct Strategy Call'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-mobile-app-dev',
    title: 'Android & Cross-Platform Mobile App Development (Flutter / React Native)',
    categoryId: 'programming-technology',
    categoryName: 'Programming & Technology',
    thumbnail: webDesignImg,
    thumbnailLabel: 'App Development',
    shortDescription: 'Production-ready Android & iOS mobile apps connected with Firebase Auth, Firestore, and clean UI.',
    fullDescription:
      'Turn your product idea into a smooth, reliable mobile application. Built using Flutter or React Native with clean modular architecture, Firebase authentication, push notifications, and Google Play release readiness.',
    startingPriceInr: 7999,
    deliveryDays: 10,
    rating: 4.9,
    reviewCount: 420,
    reviewCountLabel: '420',
    isPopular: true,
    createdAtTimestamp: 1765250000000,
    tags: ['App Development', 'Flutter', 'React Native', 'Android', 'Firebase'],
    deliverables: [
      'Clean cross-platform source code repository',
      'Firebase Auth & Firestore database integration',
      'Signed Android APK / AAB release build',
      'Responsive UI across Android screen sizes',
    ],
    seller: {
      id: 'seller-devkarthik',
      username: 'Karthik_MobileDev',
      displayName: 'Karthik Nair',
      title: 'Lead Mobile App Engineer',
      avatarInitials: 'KN',
      avatarBg: 'bg-teal-600',
      verified: true,
      city: 'Kochi',
      state: 'Kerala',
      memberSince: '2025',
      responseTime: 'Within 3 hours',
      completedProjects: 78,
      languages: ['English', 'Malayalam', 'Hindi'],
      bio: 'Mobile systems engineer with 7 years building fast Android and Flutter apps for fintech, edtech, and marketplace startups.',
      skills: ['Flutter', 'React Native', 'Firebase', 'REST APIs', 'Play Store Deployment'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 7999,
        deliveryDays: 7,
        revisions: '2 Revisions',
        summary: 'Interactive 5-screen MVP app with Firebase authentication.',
        deliverables: ['Up to 5 App Screens', 'Firebase Login', 'Signed Android APK'],
      },
      {
        name: 'Standard',
        priceInr: 18999,
        deliveryDays: 14,
        revisions: '4 Revisions',
        summary: 'Full 10-screen production app with live database & API sync.',
        deliverables: ['Up to 10 Screens', 'Firestore Real-Time Sync', 'Push Notifications', 'Full Source Code'],
      },
      {
        name: 'Premium',
        priceInr: 34999,
        deliveryDays: 21,
        revisions: 'Unlimited Revisions',
        summary: 'End-to-end commercial mobile app + admin web panel.',
        deliverables: ['Full Custom App + Admin Panel', 'Play Store Submission Prep', 'Automated Testing', '30 Days Bug Support'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-seo-copywriting-translation',
    title: 'SEO Blog Writing, Website Copy & English–Hindi Translation',
    categoryId: 'writing-translation',
    categoryName: 'Writing & Translation',
    thumbnail: '/assets/project-proof-card.jpg',
    shortDescription: 'Original, human-written website copy, researched articles, and accurate bilingual Hindi-English translation.',
    fullDescription:
      'Communicate clearly with Indian and global audiences through crisp, plagiarism-free editorial content. Ideal for landing pages, SaaS documentation, educational blogs, and culturally fluent English-Hindi brand localization.',
    startingPriceInr: 599,
    deliveryDays: 2,
    rating: 4.9,
    reviewCount: 310,
    reviewCountLabel: '310',
    isPopular: false,
    createdAtTimestamp: 1765000000000,
    tags: ['Copywriting', 'SEO Content', 'Hindi Translation', 'Website Copy'],
    deliverables: [
      '100% original human-researched copy',
      'Keyword-structured headings & meta descriptions',
      'Grammarly & readability polished drafts',
      'Editable Google Doc & Word delivery',
    ],
    seller: {
      id: 'seller-meera',
      username: 'MeeraWrites',
      displayName: 'Meera Joshi',
      title: 'Bilingual Copywriter & Editorial Strategist',
      avatarInitials: 'MJ',
      avatarBg: 'bg-amber-600',
      verified: true,
      city: 'Jaipur',
      state: 'Rajasthan',
      memberSince: '2025',
      responseTime: 'Within 2 hours',
      completedProjects: 134,
      languages: ['English', 'Hindi'],
      bio: 'Content strategist and bilingual translator writing clear, persuasive copy for technology brands, educators, and founders.',
      skills: ['Website Copywriting', 'SEO Blogging', 'Hindi Translation', 'Technical Writing'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 599,
        deliveryDays: 2,
        revisions: '2 Revisions',
        summary: '1,000-word SEO article or landing page copy draft.',
        deliverables: ['1,000 Words Original Copy', 'SEO Headings & Meta', '2 Editing Rounds'],
      },
      {
        name: 'Standard',
        priceInr: 1699,
        deliveryDays: 4,
        revisions: '3 Revisions',
        summary: 'Complete 4-page website copywriting or 3,000-word translation.',
        deliverables: ['Up to 3,000 Words', 'Tone-of-Voice Alignment', 'Competitor Keyword Research'],
      },
      {
        name: 'Premium',
        priceInr: 3999,
        deliveryDays: 6,
        revisions: 'Unlimited Revisions',
        summary: 'Full bilingual brand copy suite (English + Hindi).',
        deliverables: ['Website Copy + 4 SEO Blogs', 'Hindi Localization Included', 'Brand Messaging Guide'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-data-entry-excel-admin',
    title: 'Accurate Data Entry, Excel Automation & Virtual Admin Support',
    categoryId: 'data-entry-admin',
    categoryName: 'Data Entry & Admin Support',
    thumbnail: '/assets/indian-professionals-hero.jpg',
    shortDescription: 'Clean spreadsheet formatting, CRM lead research, PDF-to-Excel conversion, and dashboard formulas.',
    fullDescription:
      'Save hours of repetitive back-office operations with accurate data entry, structured web research, Google Sheets formulas, pivot dashboards, and confidential administrative support.',
    startingPriceInr: 450,
    deliveryDays: 2,
    rating: 4.8,
    reviewCount: 285,
    reviewCountLabel: '285',
    isPopular: false,
    createdAtTimestamp: 1764950000000,
    tags: ['Data Entry', 'Excel', 'Google Sheets', 'Web Research', 'Admin Support'],
    deliverables: [
      'Double-checked, error-free spreadsheet datasets',
      'Clean Excel / Google Sheets formatting & formulas',
      'Duplicate removal & structured categorization',
      'Strict confidentiality for all business records',
    ],
    seller: {
      id: 'seller-vikramdata',
      username: 'VikramOps',
      displayName: 'Vikram Chauhan',
      title: 'Operations & Excel Automation Specialist',
      avatarInitials: 'VC',
      avatarBg: 'bg-blue-600',
      verified: true,
      city: 'Noida',
      state: 'Uttar Pradesh',
      memberSince: '2025',
      responseTime: 'Within 1 hour',
      completedProjects: 112,
      languages: ['English', 'Hindi'],
      bio: 'Detail-oriented operations specialist helping founders and SMEs organize spreadsheets, CRM records, and reporting dashboards.',
      skills: ['Microsoft Excel', 'Google Sheets', 'CRM Cleanup', 'Data Research', 'PDF Conversion'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 450,
        deliveryDays: 1,
        revisions: '2 Revisions',
        summary: 'Up to 3 hours of clean data entry or PDF-to-Excel conversion.',
        deliverables: ['Up to 250 Rows Cleaned', 'Excel / CSV / Sheets Format', 'Quality Verification'],
      },
      {
        name: 'Standard',
        priceInr: 1299,
        deliveryDays: 3,
        revisions: '3 Revisions',
        summary: '1,000+ records + custom Excel formulas & pivot summary.',
        deliverables: ['Up to 1,200 Structured Rows', 'Dynamic Formulas & Charts', 'Deduplication Audit'],
      },
      {
        name: 'Premium',
        priceInr: 2999,
        deliveryDays: 5,
        revisions: '5 Revisions',
        summary: 'Weekly virtual admin support + automated Google Sheets KPI tracker.',
        deliverables: ['20 Hours Dedicated Admin', 'Automated KPI Dashboard', 'Priority Daily Updates'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-business-pitch-consulting',
    title: 'Startup Pitch Deck, Business Plan & Financial Model Consulting',
    categoryId: 'business-consulting',
    categoryName: 'Business & Consulting',
    thumbnail: '/assets/verified-professionals-card.jpg',
    shortDescription: 'Investor-ready pitch decks, unit economics models, and go-to-market strategy for Indian founders.',
    fullDescription:
      'Prepare confidently for angel investors, incubators, or bank applications. Includes narrative structuring, 15-slide visual pitch deck design, 3-year financial projections in INR, and practical market sizing research.',
    startingPriceInr: 2499,
    deliveryDays: 4,
    rating: 4.9,
    reviewCount: 195,
    reviewCountLabel: '195',
    isPopular: false,
    createdAtTimestamp: 1765220000000,
    tags: ['Pitch Deck', 'Business Plan', 'Startup Consulting', 'Financial Model'],
    deliverables: [
      'Investor-grade narrative & visual slide deck',
      'Editable PowerPoint / Figma / PDF files',
      '3-year revenue & unit economics Excel model',
      'Indian market & competitor positioning brief',
    ],
    seller: {
      id: 'seller-siddharthbiz',
      username: 'SiddharthAdvisory',
      displayName: 'Siddharth Deshmukh',
      title: 'Startup Strategy & Financial Consultant',
      avatarInitials: 'SD',
      avatarBg: 'bg-indigo-600',
      verified: true,
      city: 'Mumbai',
      state: 'Maharashtra',
      memberSince: '2025',
      responseTime: 'Within 2 hours',
      completedProjects: 64,
      languages: ['English', 'Hindi', 'Marathi'],
      bio: 'Former strategy analyst helping early-stage Indian startups craft clear investor pitch decks, financial projections, and growth plans.',
      skills: ['Pitch Decks', 'Financial Modeling', 'Market Sizing', 'Business Strategy'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 2499,
        deliveryDays: 3,
        revisions: '2 Revisions',
        summary: '10-slide clean pitch deck redesign & story critique.',
        deliverables: ['10 Visual Slides', 'Editable PPTX + PDF', 'Messaging Review'],
      },
      {
        name: 'Standard',
        priceInr: 5999,
        deliveryDays: 5,
        revisions: '4 Revisions',
        summary: '15-slide investor pitch deck + market research brief.',
        deliverables: ['15 Custom Slides', 'TAM/SAM/SOM Market Research', 'Competitor Matrix'],
      },
      {
        name: 'Premium',
        priceInr: 11999,
        deliveryDays: 8,
        revisions: 'Unlimited Revisions',
        summary: 'Complete investor readiness pack with 3-year Excel financial model.',
        deliverables: ['18-Slide Pitch Deck', '3-Year INR Financial Model', '1-on-1 Pitch Rehearsal'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-architecture-interior-3d',
    title: '2D AutoCAD Floor Plans & Photorealistic 3D Interior Design',
    categoryId: 'architecture-interior',
    categoryName: 'Architecture & Interior Design',
    thumbnail: creativeStudioImg,
    shortDescription: 'Vastu-aligned residential floor plans, AutoCAD layouts, and warm 3D interior room visualizations.',
    fullDescription:
      'Visualize your home, office, or studio before construction begins. Deliverables include accurately scaled 2D AutoCAD drawings, furniture placement plans, material boards, and photorealistic 3D interior renders.',
    startingPriceInr: 1999,
    deliveryDays: 4,
    rating: 4.9,
    reviewCount: 245,
    reviewCountLabel: '245',
    isPopular: false,
    createdAtTimestamp: 1765180000000,
    tags: ['Architecture', 'Interior Design', 'AutoCAD', '3D Render', 'Floor Plan'],
    deliverables: [
      'Scaled 2D AutoCAD & PDF architectural floor plans',
      'High-resolution 3D interior renders',
      'Lighting, color & material palette suggestions',
      'Furniture layout with practical dimensions',
    ],
    seller: {
      id: 'seller-arjunarch',
      username: 'StudioAakar',
      displayName: 'Arjun Patel',
      title: 'Licensed Architect & Interior Visualizer',
      avatarInitials: 'AP',
      avatarBg: 'bg-orange-600',
      verified: true,
      city: 'Ahmedabad',
      state: 'Gujarat',
      memberSince: '2025',
      responseTime: 'Within 3 hours',
      completedProjects: 89,
      languages: ['English', 'Hindi', 'Gujarati'],
      bio: 'Residential and commercial architect blending functional space planning with clean contemporary Indian interior aesthetics.',
      skills: ['AutoCAD', 'SketchUp', '3ds Max & V-Ray', 'Interior Styling', 'Vastu Planning'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 1999,
        deliveryDays: 3,
        revisions: '2 Revisions',
        summary: '2D AutoCAD floor plan & furniture layout for 1 unit (up to 1,200 sq ft).',
        deliverables: ['Scaled 2D DWG + PDF', 'Furniture Layout Plan', 'Dimension Markings'],
      },
      {
        name: 'Standard',
        priceInr: 4999,
        deliveryDays: 5,
        revisions: '3 Revisions',
        summary: 'Complete 3D interior design + 3 realistic renders for 1 room.',
        deliverables: ['3D Room Modeling', '3 HD Photorealistic Renders', 'Material & Paint Guide'],
      },
      {
        name: 'Premium',
        priceInr: 12999,
        deliveryDays: 10,
        revisions: '5 Revisions',
        summary: 'Full 2BHK/3BHK interior layout + 8 HD renders + working drawings.',
        deliverables: ['Full Home 2D + 3D Pack', '8 Photorealistic Renders', 'Electrical & Ceiling Layout'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-book-cover-design',
    title: 'Bestselling Book Cover Design for Amazon KDP, Print & eBook',
    categoryId: 'book-cover-design',
    categoryName: 'Book Cover Design',
    thumbnail: creativeStudioImg,
    shortDescription: 'Eye-catching fiction, non-fiction, and academic book covers formatted for print and digital stores.',
    fullDescription:
      'Give your book a bookstore-quality first impression. Custom typography, balanced visual composition, spine and back-cover sizing for Amazon KDP or Notion Press, plus 3D promotional book mockups for social launch.',
    startingPriceInr: 899,
    deliveryDays: 3,
    rating: 4.9,
    reviewCount: 175,
    reviewCountLabel: '175',
    isPopular: false,
    createdAtTimestamp: 1765120000000,
    tags: ['Book Cover Design', 'Amazon KDP', 'eBook Cover', 'Publishing'],
    deliverables: [
      'Front cover for Kindle / eBook in HD resolution',
      'Print-ready CMYK wraparound cover (Front, Spine & Back)',
      '3D book promotional mockups',
      'Licensed commercial typography & imagery',
    ],
    seller: {
      id: 'seller-kavyacovers',
      username: 'KavyaBookArt',
      displayName: 'Kavya Iyer',
      title: 'Editorial Book Cover Designer',
      avatarInitials: 'KI',
      avatarBg: 'bg-rose-600',
      verified: true,
      city: 'Chennai',
      state: 'Tamil Nadu',
      memberSince: '2025',
      responseTime: 'Within 2 hours',
      completedProjects: 105,
      languages: ['English', 'Tamil', 'Hindi'],
      bio: 'Publishing designer who has designed over 100 print and KDP book covers for Indian independent authors and educators.',
      skills: ['Book Cover Design', 'Typography', 'InDesign', 'Photoshop', 'KDP Formatting'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 899,
        deliveryDays: 2,
        revisions: '2 Revisions',
        summary: 'High-resolution eBook front cover + 1 3D mockup.',
        deliverables: ['Kindle / eBook Cover', '1 3D Launch Mockup', 'Commercial License'],
      },
      {
        name: 'Standard',
        priceInr: 1899,
        deliveryDays: 4,
        revisions: '4 Revisions',
        summary: 'Complete Paperback (Front, Back & Spine) + eBook cover.',
        deliverables: ['Print-Ready CMYK PDF', 'eBook Front Cover', '3 Promo 3D Mockups'],
      },
      {
        name: 'Premium',
        priceInr: 3499,
        deliveryDays: 6,
        revisions: 'Unlimited Revisions',
        summary: 'Hardcover + Paperback + eBook + Social Launch Banner Kit.',
        deliverables: ['All Print & Digital Formats', 'Editable Source Files', 'Author Social Media Banners'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-image-editing-retouching',
    title: 'E-Commerce Product Photo Editing, Retouching & Background Cleanup',
    categoryId: 'image-editing',
    categoryName: 'Image Editing',
    thumbnail: logoDesignImg,
    shortDescription: 'Crisp Amazon/Flipkart product image retouching, shadow realism, color matching, and portrait cleanup.',
    fullDescription:
      'Elevate your catalog and brand photography with studio-grade Photoshop retouching. Perfect for Amazon, Flipkart, Myntra sellers, D2C websites, and corporate portraits needing clean backgrounds and natural lighting balance.',
    startingPriceInr: 399,
    deliveryDays: 1,
    rating: 4.8,
    reviewCount: 460,
    reviewCountLabel: '460',
    isPopular: false,
    createdAtTimestamp: 1765080000000,
    tags: ['Image Editing', 'Photoshop', 'Product Retouching', 'Background Removal'],
    deliverables: [
      'Clean pen-tool cutouts & pure white/custom backgrounds',
      'Natural drop shadows & color correction',
      'Dust, wrinkle & blemish removal',
      'Marketplace-ready dimensions & web compression',
    ],
    seller: {
      id: 'seller-pixelcraft',
      username: 'PixelCraftIN',
      displayName: 'Harshvardhan Sen',
      title: 'Commercial Photo Retoucher',
      avatarInitials: 'HS',
      avatarBg: 'bg-cyan-600',
      verified: true,
      city: 'Kolkata',
      state: 'West Bengal',
      memberSince: '2025',
      responseTime: 'Within 1 hour',
      completedProjects: 230,
      languages: ['English', 'Bengali', 'Hindi'],
      bio: 'High-precision Photoshop retoucher serving e-commerce brands, jewelry studios, and portrait photographers across India.',
      skills: ['Adobe Photoshop', 'Lightroom', 'Product Retouching', 'Color Grading'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 399,
        deliveryDays: 1,
        revisions: '2 Revisions',
        summary: '10 images background removal, cropping & basic color balance.',
        deliverables: ['10 Retouched Images', 'PNG + JPG Exports', '24-Hour Delivery'],
      },
      {
        name: 'Standard',
        priceInr: 1199,
        deliveryDays: 2,
        revisions: '3 Revisions',
        summary: '25 e-commerce product photos with shadows & blemish retouching.',
        deliverables: ['25 High-End Product Edits', 'Natural Shadows & Reflections', 'Amazon/Flipkart Sizing'],
      },
      {
        name: 'Premium',
        priceInr: 2499,
        deliveryDays: 4,
        revisions: 'Unlimited Revisions',
        summary: '50 catalog images + 5 infographic feature graphics.',
        deliverables: ['50 Catalog Photos Edited', '5 Product Infographics', 'Layered PSD Source Files'],
      },
    ],
    source: 'curated',
  },
  {
    id: 'svc-other-creative-illustration',
    title: 'Custom Digital Illustrations, UI/UX Prototypes & Creative Visuals',
    categoryId: 'other-creative',
    categoryName: 'Other Creative Services',
    thumbnail: creativeStudioImg,
    shortDescription: 'Hand-crafted vector artwork, editorial character illustrations, and Figma interactive prototypes.',
    fullDescription:
      'Bring original human artistry to your app, website, merchandise, or storytelling campaign. From custom Indian-inspired editorial illustrations to interactive Figma wireframes and podcast cover art.',
    startingPriceInr: 1199,
    deliveryDays: 3,
    rating: 4.9,
    reviewCount: 205,
    reviewCountLabel: '205',
    isPopular: false,
    createdAtTimestamp: 1765240000000,
    tags: ['Illustration', 'Creative Services', 'UI/UX Prototype', 'Digital Art'],
    deliverables: [
      'Original custom-drawn digital artwork or UI prototype',
      'Editable vector/Figma/Procreate source files',
      'High-resolution print & web formats',
      'Full commercial usage rights',
    ],
    seller: {
      id: 'seller-nidhiart',
      username: 'NidhiCreates',
      displayName: 'Nidhi Kapoor',
      title: 'Digital Illustrator & Product Designer',
      avatarInitials: 'NK',
      avatarBg: 'bg-lime-600',
      verified: true,
      city: 'Chandigarh',
      state: 'Punjab',
      memberSince: '2025',
      responseTime: 'Within 2 hours',
      completedProjects: 94,
      languages: ['English', 'Hindi', 'Punjabi'],
      bio: 'Multidisciplinary illustrator and UI designer crafting vibrant visuals, app onboarding art, and bespoke creative projects.',
      skills: ['Digital Illustration', 'Figma Prototypes', 'Character Art', 'Procreate'],
    },
    packages: [
      {
        name: 'Basic',
        priceInr: 1199,
        deliveryDays: 3,
        revisions: '2 Revisions',
        summary: '1 custom high-resolution illustration or icon set (5 icons).',
        deliverables: ['1 Custom Artwork', 'High-Res PNG & SVG', 'Commercial Use'],
      },
      {
        name: 'Standard',
        priceInr: 2999,
        deliveryDays: 5,
        revisions: '3 Revisions',
        summary: '3 cohesive illustrations or 5-screen Figma UI prototype.',
        deliverables: ['3 Custom Visuals / 5 Screens', 'Editable Source Files', 'Color Palette Match'],
      },
      {
        name: 'Premium',
        priceInr: 6499,
        deliveryDays: 8,
        revisions: 'Unlimited Revisions',
        summary: 'Complete brand illustration library or 12-screen product UI kit.',
        deliverables: ['Full Visual System', 'Interactive Prototype', 'Dedicated Design Review'],
      },
    ],
    source: 'curated',
  },
];

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
