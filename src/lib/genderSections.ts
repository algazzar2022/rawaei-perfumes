import prisma from '@/lib/prisma';

export interface GenderSectionData {
  gender: 'HIM' | 'HER' | 'UNISEX';
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  badgeAr: string;
  badgeEn: string;
  image: string;
  link: string;
  count?: number;
}

export const DEFAULT_GENDER_SECTIONS: Record<'HIM' | 'HER' | 'UNISEX', Omit<GenderSectionData, 'count'>> = {
  HIM: {
    gender: 'HIM',
    titleAr: 'عطور رجالية فاخرة – For Him',
    titleEn: "Men's Royal Fragrances – For Him",
    descAr: 'تشكيلة نادرة تجمع بين هيبة أخشاب العود المعتق، الجلود الفاخرة، والتوابل الملكية الدافئة.',
    descEn: 'Commanding masculine notes of aged agarwood, Tuscan leather, and warming spices.',
    badgeAr: 'مجموعة الرجال',
    badgeEn: "Gentlemen's Edition",
    image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=800',
    link: '/perfumes/for-him',
  },
  HER: {
    gender: 'HER',
    titleAr: 'عطور نسائية ساحرة – For Her',
    titleEn: "Women's Fine Fragrances – For Her",
    descAr: 'باقة تفوح بأنوثة طاغية مستوحاة من الورد الدمشقي النادر، الفانيليا، والمسك الأبيض المخملي.',
    descEn: 'Sublime feminine grace woven with rare Damask rose, Bourbon vanilla, and velvet musk.',
    badgeAr: 'مجموعة النساء',
    badgeEn: "Ladies' Edition",
    image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?q=80&w=800',
    link: '/perfumes/for-her',
  },
  UNISEX: {
    gender: 'UNISEX',
    titleAr: 'عطور للجنسين – Unisex Collection',
    titleEn: 'Unisex Signature Fragrances',
    descAr: 'تناغم ملكي استثنائي يلائم كلا الجنسين، يفيض بالعنبر والعود الكمبودي والزعفران الأصيل.',
    descEn: 'Flawless harmony uniting amber, Cambodian oud, and golden saffron for all discerning tastes.',
    badgeAr: 'مجموعة متوازنة',
    badgeEn: 'Signature Unisex',
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800',
    link: '/perfumes/unisex',
  },
};

export function parseGenderSections(settingsMap: Record<string, string>): GenderSectionData[] {
  const genders: Array<'HIM' | 'HER' | 'UNISEX'> = ['HIM', 'HER', 'UNISEX'];
  return genders.map((gender) => {
    const defaultData = DEFAULT_GENDER_SECTIONS[gender];
    const key = `gender_section_${gender.toLowerCase()}`;
    const rawVal = settingsMap[key];
    if (rawVal) {
      try {
        const parsed = JSON.parse(rawVal);
        return {
          ...defaultData,
          ...parsed,
          gender,
          link: defaultData.link,
        };
      } catch (err) {
        console.error('Error parsing gender section setting:', err);
      }
    }
    return defaultData;
  });
}

export async function getGenderSection(gender: 'HIM' | 'HER' | 'UNISEX'): Promise<GenderSectionData> {
  const defaultData = DEFAULT_GENDER_SECTIONS[gender];
  try {
    const key = `gender_section_${gender.toLowerCase()}`;
    const setting = await prisma.siteSetting.findUnique({
      where: { key },
    });

    if (setting && setting.value) {
      const parsed = JSON.parse(setting.value);
      return {
        ...defaultData,
        ...parsed,
        gender,
        link: defaultData.link,
      };
    }
  } catch (error) {
    console.error(`Error loading gender section for ${gender}:`, error);
  }
  return defaultData;
}
