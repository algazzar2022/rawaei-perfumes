import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { DEFAULT_GENDER_SECTIONS, GenderSectionData } from '@/lib/genderSections';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const genders: Array<'HIM' | 'HER' | 'UNISEX'> = ['HIM', 'HER', 'UNISEX'];

    // Fetch counts and settings in parallel
    const [counts, settings] = await Promise.all([
      Promise.all(genders.map((g) => prisma.product.count({ where: { gender: g, isActive: true } }))),
      prisma.siteSetting.findMany({
        where: {
          key: {
            in: ['gender_section_him', 'gender_section_her', 'gender_section_unisex'],
          },
        },
      }),
    ]);

    const settingsMap = settings.reduce((acc: Record<string, any>, s) => {
      try {
        acc[s.key] = JSON.parse(s.value);
      } catch {
        acc[s.key] = {};
      }
      return acc;
    }, {});

    const sections: GenderSectionData[] = genders.map((gender, idx) => {
      const defaultData = DEFAULT_GENDER_SECTIONS[gender];
      const key = `gender_section_${gender.toLowerCase()}`;
      const savedData = settingsMap[key] || {};

      return {
        ...defaultData,
        ...savedData,
        gender,
        count: counts[idx],
        link: defaultData.link,
      };
    });

    return NextResponse.json({ sections });
  } catch (error: any) {
    console.error('Failed to fetch gender sections:', error);
    return NextResponse.json(
      { error: 'فشل جلب بيانات أقسام العطور', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'تعديل أقسام العطور مخصص للمسؤول العام (Super Admin) فقط' }, { status: 403 });
    }

    const body = await request.json();
    const { gender, titleAr, titleEn, descAr, descEn, badgeAr, badgeEn, image } = body;

    if (!gender || !['HIM', 'HER', 'UNISEX'].includes(gender)) {
      return NextResponse.json({ error: 'القسم المحدد غير صالح' }, { status: 400 });
    }

    if (!titleAr || !titleAr.trim()) {
      return NextResponse.json({ error: 'اسم القسم بالعربية مطلوب' }, { status: 400 });
    }

    const key = `gender_section_${gender.toLowerCase()}`;
    const valuePayload = {
      titleAr: titleAr.trim(),
      titleEn: (titleEn || titleAr).trim(),
      descAr: (descAr || '').trim(),
      descEn: (descEn || '').trim(),
      badgeAr: (badgeAr || '').trim(),
      badgeEn: (badgeEn || '').trim(),
      image: (image || '').trim(),
    };

    await prisma.siteSetting.upsert({
      where: { key },
      update: {
        value: JSON.stringify(valuePayload),
        group: 'gender_sections',
      },
      create: {
        key,
        value: JSON.stringify(valuePayload),
        group: 'gender_sections',
      },
    });

    try {
      revalidatePath('/');
      revalidatePath(`/perfumes/${gender.toLowerCase()}`);
    } catch (e) {
      // Ignore in non-edge contexts
    }

    return NextResponse.json({
      success: true,
      message: 'تم تحديث بيانات قسم العطور بنجاح',
      section: {
        gender,
        ...valuePayload,
        link: DEFAULT_GENDER_SECTIONS[gender as 'HIM' | 'HER' | 'UNISEX'].link,
      },
    });
  } catch (error: any) {
    console.error('Failed to update gender section:', error);
    return NextResponse.json(
      { error: error.message || 'فشل حفظ تعديلات القسم' },
      { status: 500 }
    );
  }
}
