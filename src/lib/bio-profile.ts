export type SocialPlatformKey =
  | 'facebook'
  | 'instagram'
  | 'whatsapp'
  | 'x'
  | 'tiktok'
  | 'snapchat'
  | 'youtube'
  | 'telegram'
  | 'threads'
  | 'linkedin'
  | 'website'
  | 'phone'
  | 'email'
  | 'location';

export type BioThemeKey = 'obsidian-gold' | 'ivory-gold';

export interface BioSocialLink {
  id: string;
  platform: SocialPlatformKey;
  customIcon?: string;
  url: string;
  username: string;
  titleAr: string;
  titleEn: string;
  isActive: boolean;
  isFeatured?: boolean;
  sortOrder: number;
}

export interface BioProfileConfig {
  coverImage: string;
  avatarImage: string;
  nameAr: string;
  nameEn: string;
  handle: string;
  bioAr: string;
  bioEn: string;
  isVerified: boolean;
  theme: BioThemeKey;
  links: BioSocialLink[];
}

export interface PlatformMeta {
  key: SocialPlatformKey;
  labelAr: string;
  labelEn: string;
  defaultTitleAr: string;
  defaultTitleEn: string;
  accentHex: string;
  gradientClass: string;
  placeholder: string;
}

export const PLATFORM_META: Record<SocialPlatformKey, PlatformMeta> = {
  facebook: {
    key: 'facebook',
    labelAr: 'فيسبوك',
    labelEn: 'Facebook',
    defaultTitleAr: 'تابعنا على صفحتنا على فيسبوك',
    defaultTitleEn: 'Follow us on Facebook',
    accentHex: '#1877F2',
    gradientClass: 'from-[#1877F2] to-[#0C5DC7]',
    placeholder: 'https://www.facebook.com/rawaeiperfumes',
  },
  instagram: {
    key: 'instagram',
    labelAr: 'إنستغرام',
    labelEn: 'Instagram',
    defaultTitleAr: 'تابعنا على إنستغرام',
    defaultTitleEn: 'Follow us on Instagram',
    accentHex: '#E1306C',
    gradientClass: 'from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
    placeholder: 'https://www.instagram.com/rawaeiperfumes',
  },
  whatsapp: {
    key: 'whatsapp',
    labelAr: 'واتساب',
    labelEn: 'WhatsApp',
    defaultTitleAr: 'تواصل معنا عبر واتساب',
    defaultTitleEn: 'Chat with us on WhatsApp',
    accentHex: '#25D366',
    gradientClass: 'from-[#25D366] to-[#128C7E]',
    placeholder: 'https://wa.me/201000000000 أو رقم الواتساب',
  },
  tiktok: {
    key: 'tiktok',
    labelAr: 'تيك توك',
    labelEn: 'TikTok',
    defaultTitleAr: 'تابعنا على تيك توك',
    defaultTitleEn: 'Follow us on TikTok',
    accentHex: '#00F2EA',
    gradientClass: 'from-[#111111] via-[#25F4EE]/30 to-[#FE2C55]',
    placeholder: 'https://www.tiktok.com/@rawaeiperfumes',
  },
  x: {
    key: 'x',
    labelAr: 'منصة إكس (X)',
    labelEn: 'X (Twitter)',
    defaultTitleAr: 'تابعنا على منصة إكس',
    defaultTitleEn: 'Follow us on X',
    accentHex: '#FFFFFF',
    gradientClass: 'from-[#262626] to-[#000000]',
    placeholder: 'https://x.com/rawaeiperfumes',
  },
  snapchat: {
    key: 'snapchat',
    labelAr: 'سناب شات',
    labelEn: 'Snapchat',
    defaultTitleAr: 'تابعنا على سناب شات',
    defaultTitleEn: 'Follow us on Snapchat',
    accentHex: '#FFFC00',
    gradientClass: 'from-[#FFFC00] to-[#F7D000]',
    placeholder: 'https://www.snapchat.com/add/rawaeiperfumes',
  },
  youtube: {
    key: 'youtube',
    labelAr: 'يوتيوب',
    labelEn: 'YouTube',
    defaultTitleAr: 'شاهد قناتنا على يوتيوب',
    defaultTitleEn: 'Watch our YouTube Channel',
    accentHex: '#FF0000',
    gradientClass: 'from-[#FF0000] to-[#B90000]',
    placeholder: 'https://www.youtube.com/@rawaeiperfumes',
  },
  telegram: {
    key: 'telegram',
    labelAr: 'تيليجرام',
    labelEn: 'Telegram',
    defaultTitleAr: 'انضم لقناتنا على تيليجرام',
    defaultTitleEn: 'Join our Telegram',
    accentHex: '#26A5E4',
    gradientClass: 'from-[#2AABEE] to-[#229ED9]',
    placeholder: 'https://t.me/rawaeiperfumes',
  },
  threads: {
    key: 'threads',
    labelAr: 'ثريدز',
    labelEn: 'Threads',
    defaultTitleAr: 'تابعنا على ثريدز',
    defaultTitleEn: 'Follow us on Threads',
    accentHex: '#FFFFFF',
    gradientClass: 'from-[#272727] to-[#0A0A0A]',
    placeholder: 'https://www.threads.net/@rawaeiperfumes',
  },
  linkedin: {
    key: 'linkedin',
    labelAr: 'لينكدإن',
    labelEn: 'LinkedIn',
    defaultTitleAr: 'تواصل معنا على لينكدإن',
    defaultTitleEn: 'Connect on LinkedIn',
    accentHex: '#0A66C2',
    gradientClass: 'from-[#0A66C2] to-[#004182]',
    placeholder: 'https://www.linkedin.com/company/rawaeiperfumes',
  },
  website: {
    key: 'website',
    labelAr: 'الموقع الإلكتروني',
    labelEn: 'Official Website',
    defaultTitleAr: 'تسوّق عبر موقعنا الإلكتروني',
    defaultTitleEn: 'Shop our Official Website',
    accentHex: '#C49A45',
    gradientClass: 'from-[#DFC27A] via-[#C49A45] to-[#98702B]',
    placeholder: 'https://rawaei-perfumes.vercel.app',
  },
  phone: {
    key: 'phone',
    labelAr: 'الاتصال بالمبيعات',
    labelEn: 'Call Sales',
    defaultTitleAr: 'اتصل بفريق المبيعات مباشرة',
    defaultTitleEn: 'Call Sales Directly',
    accentHex: '#D4AF37',
    gradientClass: 'from-[#D4AF37] to-[#98702B]',
    placeholder: '+201000000000 أو 01000000000',
  },
  email: {
    key: 'email',
    labelAr: 'البريد الإلكتروني',
    labelEn: 'Email',
    defaultTitleAr: 'راسلنا عبر البريد الإلكتروني',
    defaultTitleEn: 'Email Us Directly',
    accentHex: '#C49A45',
    gradientClass: 'from-[#C49A45] to-[#7A591F]',
    placeholder: 'info@rawaeiperfumes.com',
  },
  location: {
    key: 'location',
    labelAr: 'موقعنا على الخريطة',
    labelEn: 'Our Location',
    defaultTitleAr: 'زوروا فرعنا على خرائط جوجل',
    defaultTitleEn: 'Visit Us on Google Maps',
    accentHex: '#EA4335',
    gradientClass: 'from-[#EA4335] to-[#B31412]',
    placeholder: 'https://maps.google.com/?q=...',
  },
};

export const DEFAULT_BIO_PROFILE: BioProfileConfig = {
  coverImage: '/hero-perfume.jpg',
  avatarImage: '/logo.png',
  nameAr: 'روائع للعطور الملكية',
  nameEn: 'RAWAEI PERFUMES',
  handle: '@rawaeiperfumes',
  bioAr: 'الفخامة في كل قطرة عطر ✨ أفخم العطور الشرقية والفرنسية ودهن العود المعتّق — توصيل سريع لكافة المحافظات.',
  bioEn: 'Luxury in every drop ✨ Fine Oriental & French Perfumes and Aged Oud — Fast nationwide delivery.',
  isVerified: true,
  theme: 'obsidian-gold',
  links: [
    {
      id: 'default-website',
      platform: 'website',
      url: 'https://rawaei-perfumes.vercel.app',
      username: 'rawaei-perfumes.vercel.app',
      titleAr: 'تسوّق عبر موقعنا الإلكتروني',
      titleEn: 'Shop our Official Website',
      isActive: true,
      isFeatured: true,
      sortOrder: 0,
    },
    {
      id: 'default-whatsapp',
      platform: 'whatsapp',
      url: 'https://wa.me/201000000000',
      username: '+20 100 000 0000',
      titleAr: 'تواصل معنا عبر واتساب للطلبات والاستفسار',
      titleEn: 'Order & Chat with us on WhatsApp',
      isActive: true,
      isFeatured: false,
      sortOrder: 1,
    },
    {
      id: 'default-phone',
      platform: 'phone',
      url: 'tel:+201000000000',
      username: '01000000000',
      titleAr: 'اتصل بفريق المبيعات مباشرة',
      titleEn: 'Call Sales Directly',
      isActive: true,
      isFeatured: false,
      sortOrder: 2,
    },
  ],
};

function cleanPathSegments(urlObj: URL): string[] {
  return urlObj.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Automatically detects the social platform, extracts username/handle,
 * normalizes href, and returns default Arabic & English CTA titles.
 */
export function detectPlatformFromInput(
  rawInput: string,
  forcedPlatform?: SocialPlatformKey
): {
  platform: SocialPlatformKey;
  url: string;
  username: string;
  titleAr: string;
  titleEn: string;
} {
  const input = rawInput.trim();

  // Handle pure phone numbers
  const digitsOnly = input.replace(/[\s\-().]/g, '');
  const looksLikePhone = /^\+?\d{7,15}$/.test(digitsOnly);

  if (forcedPlatform === 'phone' || (!forcedPlatform && (input.toLowerCase().startsWith('tel:') || looksLikePhone))) {
    const cleanNum = input.replace(/^tel:/i, '').trim();
    const meta = PLATFORM_META.phone;
    return {
      platform: 'phone',
      url: `tel:${cleanNum.replace(/\s+/g, '')}`,
      username: cleanNum,
      titleAr: meta.defaultTitleAr,
      titleEn: meta.defaultTitleEn,
    };
  }

  if (forcedPlatform === 'whatsapp' && looksLikePhone) {
    let waDigits = digitsOnly.replace(/^\+/, '');
    if (waDigits.startsWith('01') && waDigits.length === 11) {
      waDigits = '20' + waDigits.slice(1);
    }
    const meta = PLATFORM_META.whatsapp;
    return {
      platform: 'whatsapp',
      url: `https://wa.me/${waDigits}`,
      username: `+${waDigits}`,
      titleAr: meta.defaultTitleAr,
      titleEn: meta.defaultTitleEn,
    };
  }

  if (forcedPlatform === 'email' || (!forcedPlatform && (input.toLowerCase().startsWith('mailto:') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input)))) {
    const email = input.replace(/^mailto:/i, '').trim();
    const meta = PLATFORM_META.email;
    return {
      platform: 'email',
      url: `mailto:${email}`,
      username: email,
      titleAr: meta.defaultTitleAr,
      titleEn: meta.defaultTitleEn,
    };
  }

  // Ensure URL has protocol for parsing
  let normalizedUrl = input;
  if (normalizedUrl && !/^https?:\/\//i.test(normalizedUrl) && !normalizedUrl.startsWith('tel:') && !normalizedUrl.startsWith('mailto:')) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  let platform: SocialPlatformKey = forcedPlatform || 'website';
  let username = '';

  try {
    const parsed = new URL(normalizedUrl);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const segments = cleanPathSegments(parsed);

    if (!forcedPlatform) {
      if (host.includes('facebook.com') || host.includes('fb.com') || host.includes('fb.me')) {
        platform = 'facebook';
      } else if (host.includes('instagram.com') || host.includes('instagr.am')) {
        platform = 'instagram';
      } else if (host.includes('wa.me') || host.includes('whatsapp.com')) {
        platform = 'whatsapp';
      } else if (host.includes('tiktok.com')) {
        platform = 'tiktok';
      } else if (host === 'x.com' || host.endsWith('.x.com') || host.includes('twitter.com')) {
        platform = 'x';
      } else if (host.includes('snapchat.com')) {
        platform = 'snapchat';
      } else if (host.includes('youtube.com') || host.includes('youtu.be')) {
        platform = 'youtube';
      } else if (host === 't.me' || host.includes('telegram.me') || host.includes('telegram.org')) {
        platform = 'telegram';
      } else if (host.includes('threads.net')) {
        platform = 'threads';
      } else if (host.includes('linkedin.com')) {
        platform = 'linkedin';
      } else if (host.includes('maps.google') || host.includes('goo.gl/maps') || host.includes('maps.app.goo.gl')) {
        platform = 'location';
      } else {
        platform = 'website';
      }
    }

    // Extract clean username/handle per platform
    if (platform === 'facebook') {
      const first = segments[0];
      if (first === 'profile.php') {
        const idParam = parsed.searchParams.get('id');
        username = idParam ? `ID: ${idParam}` : 'Facebook Page';
      } else if (first === 'share' || first === 'p' || first === 'pages') {
        username = segments[1] ? `@${decodeURIComponent(segments[1])}` : 'Facebook Page';
      } else if (first) {
        username = `@${decodeURIComponent(first)}`;
      }
    } else if (platform === 'instagram' || platform === 'x' || platform === 'tiktok' || platform === 'threads' || platform === 'telegram') {
      const first = segments[0];
      if (first) {
        const decoded = decodeURIComponent(first).replace(/^@/, '');
        username = `@${decoded}`;
      }
    } else if (platform === 'snapchat') {
      const handle = segments[0] === 'add' ? segments[1] : segments[0];
      if (handle) username = `@${decodeURIComponent(handle).replace(/^@/, '')}`;
    } else if (platform === 'youtube') {
      const handle = segments[0] === 'c' || segments[0] === 'channel' || segments[0] === 'user' ? segments[1] : segments[0];
      if (handle) {
        const decoded = decodeURIComponent(handle);
        username = decoded.startsWith('@') ? decoded : `@${decoded}`;
      }
    } else if (platform === 'linkedin') {
      const handle = segments[0] === 'in' || segments[0] === 'company' ? segments[1] : segments[0];
      if (handle) username = `@${decodeURIComponent(handle)}`;
    } else if (platform === 'whatsapp') {
      const phoneParam = parsed.searchParams.get('phone') || segments[0] || '';
      const cleanWa = phoneParam.replace(/[^\d]/g, '');
      username = cleanWa ? `+${cleanWa}` : 'WhatsApp';
    } else if (platform === 'location') {
      username = 'Google Maps';
    } else {
      username = host;
    }
  } catch {
    username = input;
  }

  const meta = PLATFORM_META[platform];
  return {
    platform,
    url: normalizedUrl,
    username: username || meta.labelEn,
    titleAr: meta.defaultTitleAr,
    titleEn: meta.defaultTitleEn,
  };
}

export function normalizeHref(link: BioSocialLink): string {
  const raw = (link.url || '').trim();
  if (!raw) return '#';
  if (link.platform === 'phone') {
    return raw.startsWith('tel:') ? raw : `tel:${raw.replace(/\s+/g, '')}`;
  }
  if (link.platform === 'email') {
    return raw.startsWith('mailto:') ? raw : `mailto:${raw}`;
  }
  if (/^https?:\/\//i.test(raw)) return raw;
  if (link.platform === 'whatsapp' && /^\+?\d{7,15}$/.test(raw.replace(/[\s\-().]/g, ''))) {
    let digits = raw.replace(/[^\d]/g, '');
    if (digits.startsWith('01') && digits.length === 11) digits = '20' + digits.slice(1);
    return `https://wa.me/${digits}`;
  }
  return `https://${raw}`;
}
