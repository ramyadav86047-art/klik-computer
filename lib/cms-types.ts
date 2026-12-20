export type CourseCategory =
  | 'Basic Courses'
  | 'Design & Manufacturing'
  | 'Advanced Programming'
  | 'Other Courses';

export type AnimationIntensity = 'low' | 'medium' | 'high';
export type TransitionSpeed = 'fast' | 'normal' | 'smooth';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  order: number;
  hasDropdown?: boolean;
}

export interface HeroContent {
  visible: boolean;
  brandHighlight: string;
  brandRest: string;
  headlineStart: string;
  headlineHighlight1: string;
  headlineMiddle: string;
  headlineHighlight2: string;
  subtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  introVideoUrl: string;
  heroImageUrl: string;
  highlights: string[];
}

export interface HeroServiceItem {
  id: string;
  name: string;
  description: string;
  iconKey: string;
  imageUrl?: string;
  visible: boolean;
  order: number;
}

export interface TrustBarItem {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  visible: boolean;
  order: number;
}

export interface HeroBannerDesign {
  textColor: string;
  accentColor: string;
  bgColorStart: string;
  bgColorEnd: string;
  gradientPreset: 'cyber-blue' | 'navy-purple' | 'electric-cyan' | 'deep-indigo';
  frameStyle: 'neon-glow' | 'sharp-border' | 'clean-flat';
  borderColor: string;
  fontSizeScale: 'compact' | 'normal' | 'large';
  textAlign: 'left' | 'center';
  sectionSpacing: 'compact' | 'normal' | 'spacious';
  headerStyle: 'solid-white' | 'glass-white' | 'elevated-white';
}

export interface HeroBannerConfig {
  training: {
    visible: boolean;
    brandHighlight: string;
    brandRest: string;
    subtitle: string;
    highlightPill: string;
    description: string;
    imageUrl: string;
    imageOpacity?: number;
    overlayOpacity?: number;
    highlights: string[];
    primaryCtaLabel: string;
    primaryCtaLink: string;
    secondaryCtaLabel: string;
    introVideoUrl: string;
  };
  repair: {
    visible: boolean;
    headingStart: string;
    headingHighlight: string;
    subtitle: string;
    description: string;
    imageUrl: string;
    imageOpacity?: number;
    overlayOpacity?: number;
    ctaLabel: string;
    ctaLink: string;
    whatsappMessage: string;
    items: HeroServiceItem[];
  };
  trustBar: {
    visible: boolean;
    items: TrustBarItem[];
    whatsappLabel: string;
    showWhatsapp: boolean;
    callLabel: string;
    showCall: boolean;
  };
  design: HeroBannerDesign;
}

export interface ContentVersionRecord {
  version: number;
  publishedAt: string;
  summary: string;
  snapshot: SiteContent;
}

export interface CourseItem {
  id: string;
  name: string;
  shortLabel: string;
  subLabel?: string;
  category: CourseCategory;
  description: string;
  syllabus: string[];
  duration: string;
  imageUrl?: string;
  iconKey: string;
  gradientFrom: string;
  gradientTo: string;
  enabled: boolean;
  order: number;
  featuredOnHome: boolean;
}

export interface AboutContent {
  visible: boolean;
  title: string;
  paragraphs: string[];
  highlights: string[];
  imageUrl: string;
  ctaLabel: string;
}

export interface OfferContent {
  enabled: boolean;
  deleted: boolean;
  sectionTitle: string;
  offerHeading: string;
  hindiTagline: string;
  ribbonText: string;
  description: string;
  buttonLabel: string;
  whatsappMessage: string;
  bannerImageUrl?: string;
  gradientFrom: string;
  gradientTo: string;
}

export interface MovingOfferBannerConfig {
  enabled: boolean;
  heading: string;
  description: string;
  emoji: string;
  imageUrl: string;
  bgColorStart: string;
  bgColorEnd: string;
  textColor: string;
  accentColor: string;
  borderColor: string;
  gradientPreset: 'royal-purple-gold' | 'cyber-blue' | 'crimson-gold' | 'emerald-navy' | 'custom';
  fontSize: 'compact' | 'normal' | 'large';
  speedSeconds: number;
  direction: 'rtl' | 'ltr';
  heightPx: number;
  showWhatsappButton: boolean;
  buttonLabel: string;
  whatsappMessage: string;
  enableExpiry: boolean;
  startDate: string;
  expiryDate: string;
}

export interface AdmissionPopupConfig {
  enabled: boolean;
  heading: string;
  mainOffer: string;
  description: string;
  badgeText: string;
  countdownText: string;
  buttonLabel: string;
  closeButtonLabel: string;
  whatsappMessage: string;
  imageUrl: string;
  showImage: boolean;
  bgColor: string;
  bgColorEnd: string;
  gradientEnabled: boolean;
  headingColor: string;
  offerTextColor: string;
  textColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  borderColor: string;
  frameStyle: 'neon-glow' | 'gold-premium' | 'sharp-border' | 'clean-flat';
  shadowStyle: 'soft' | 'strong' | 'none';
  glowEnabled: boolean;
  fontSizeScale: 'compact' | 'normal' | 'large';
  imageSize: 'small' | 'medium' | 'large';
  imagePosition: 'left' | 'right' | 'top';
  popupWidth: 'compact' | 'normal' | 'wide';
  popupHeight: 'auto' | 'tall';
  borderRadius: 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl';
  delaySeconds: number;
  autoCloseSeconds: number;
  frequency: 'every_visit' | 'once_per_session' | 'once_per_day' | 'custom_minutes';
  cooldownMinutes: number;
  deviceTarget: 'all' | 'desktop' | 'mobile';
  enableExpiry: boolean;
  startDate: string;
  expiryDate: string;
  showCloseButton: boolean;
  showWhatsappButton: boolean;
}

export interface PromoOfferItem {
  id: string;
  title: string;
  badgeText: string;
  heading: string;
  mainOffer: string;
  description: string;
  emoji: string;
  imageUrl: string;
  buttonLabel: string;
  whatsappMessage: string;
  target: 'both' | 'banner' | 'popup' | 'none';
  priority: number;
  active: boolean;
  enableExpiry: boolean;
  startDate: string;
  expiryDate: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  enabled: boolean;
  order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  visible: boolean;
  order: number;
}

export interface TestimonialItem {
  id: string;
  studentName: string;
  courseName: string;
  quote: string;
  rating: number;
  photoUrl?: string;
  visible: boolean;
  order: number;
}

export type SocialPlatformKey =
  | 'youtube'
  | 'instagram'
  | 'google_maps'
  | 'facebook'
  | 'whatsapp'
  | 'twitter'
  | 'linkedin'
  | 'telegram'
  | 'website'
  | 'custom';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatformKey;
  label: string;
  url: string;
  logoUrl?: string;
  bgColor?: string;
  visible: boolean;
  order: number;
}

export interface ContactContent {
  instituteName: string;
  subtitle: string;
  phone: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  address: string;
  addressShort: string;
  timings: string;
  email: string;
  googleMapsUrl: string;
  enquiryTitle: string;
  enquirySubtitle: string;
  logoUrl: string;
  socials: {
    youtube: string;
    instagram?: string;
    facebook: string;
    whatsapp: string;
    google: string;
  };
  socialLinks: SocialLinkItem[];
}

export interface FooterContent {
  tagline: string;
  copyrightText: string;
  showQuickLinks: boolean;
  showSocialLinks: boolean;
  showAdminLink: boolean;
}

export type LogoAnimationType =
  | 'none'
  | 'pulse'
  | 'float'
  | 'glow-ring'
  | 'spin-slow'
  | 'bounce-soft';

export interface LogoAnimationConfig {
  enabled: boolean;
  shineEnabled: boolean;
  animationType: LogoAnimationType;
  speed: 'slow' | 'normal' | 'fast';
  glowColor: string;
  borderColor: string;
  borderWidth: number;
  sizeScale: 'compact' | 'normal' | 'large';
  shape: 'circle' | 'rounded-xl' | 'square';
}

export interface ThemeAnimationSettings {
  primaryNavy: string;
  royalBlue: string;
  electricBlue: string;
  accentPurple: string;
  accentGold: string;
  animationsEnabled: boolean;
  shineEffectsEnabled: boolean;
  backgroundEffectsEnabled: boolean;
  hoverEffectsEnabled: boolean;
  animationIntensity: AnimationIntensity;
  transitionSpeed: TransitionSpeed;
  logoAnimation: LogoAnimationConfig;
}

export interface SeoSettings {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
}

export interface HomeServiceCard {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  items: string[];
  iconKey: string;
  imageUrl?: string;
  accentFrom: string;
  accentTo: string;
  viewButtonLabel: string;
  targetCategoryId: string;
  whatsappButtonLabel: string;
  whatsappMessage: string;
  enabled: boolean;
  order: number;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  kind: 'service' | 'product';
  availabilityNote?: string;
  iconKey: string;
  imageUrl?: string;
  buttonLabel: string;
  whatsappMessage: string;
  enabled: boolean;
  order: number;
}

export interface ServiceCategoryItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  iconKey: string;
  accentColor: string;
  imageUrl?: string;
  enabled: boolean;
  order: number;
  items: ServiceItem[];
}

export interface ServiceGalleryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  visible: boolean;
  order: number;
}

export interface ServiceWhyItem {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  enabled: boolean;
}

export interface ServicesContent {
  homeSectionVisible: boolean;
  homeSectionEyebrow: string;
  homeSectionTitle: string;
  homeSectionSubtitle: string;
  homeCards: HomeServiceCard[];
  pageHeroTitle: string;
  pageHeroSubtitle: string;
  pageHeroDescription: string;
  pageHeroBannerImage: string;
  pageHeroBadgeText: string;
  categoriesSectionTitle: string;
  categoriesSectionSubtitle: string;
  categories: ServiceCategoryItem[];
  galleryTitle: string;
  gallerySubtitle: string;
  gallery: ServiceGalleryItem[];
  whyTitle: string;
  whySubtitle: string;
  whyItems: ServiceWhyItem[];
  enquiryTitle: string;
  enquirySubtitle: string;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  publishedAt: string | null;
  navigation: {
    items: NavItem[];
    ctaLabel: string;
  };
  hero: HeroContent;
  heroBanner: HeroBannerConfig;
  coursesSection: {
    title: string;
    subtitle: string;
    visible: boolean;
  };
  courses: CourseItem[];
  services: ServicesContent;
  about: AboutContent;
  offer: OfferContent;
  offerBanner: MovingOfferBannerConfig;
  admissionPopup: AdmissionPopupConfig;
  promoOffers: PromoOfferItem[];
  featuresSection: {
    title: string;
    subtitle?: string;
    visible: boolean;
  };
  features: FeatureItem[];
  gallerySection: {
    title: string;
    subtitle: string;
    buttonLabel: string;
    visible: boolean;
  };
  gallery: GalleryItem[];
  testimonialsSection: {
    title: string;
    subtitle: string;
    visible: boolean;
    autoRotate: boolean;
  };
  testimonials: TestimonialItem[];
  contact: ContactContent;
  footer: FooterContent;
  theme: ThemeAnimationSettings;
  seo: SeoSettings;
}

export interface AdmissionEnquiry {
  id: string;
  studentName: string;
  mobileNumber: string;
  courseName: string;
  message: string;
  status: 'new' | 'contacted' | 'enrolled' | 'closed';
  createdAt: string;
}

export interface MediaAsset {
  filename: string;
  url: string;
  sizeBytes: number;
  source: 'builtin' | 'upload' | 'reference';
  createdAt: string;
}

export interface CmsStoreState {
  draft: SiteContent;
  published: SiteContent;
  enquiries: AdmissionEnquiry[];
  history?: ContentVersionRecord[];
}
