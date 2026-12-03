import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { DEFAULT_BIO_PROFILE, BioProfileConfig } from '@/lib/bio-profile';

export const dynamic = 'force-dynamic';

const SETTING_KEY = 'bio_profile_config';

export async function GET() {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: SETTING_KEY },
    });

    if (!setting || !setting.value) {
      return NextResponse.json({ profile: DEFAULT_BIO_PROFILE });
    }

    try {
      const parsed = JSON.parse(setting.value) as Partial<BioProfileConfig>;
      const merged: BioProfileConfig = {
        ...DEFAULT_BIO_PROFILE,
        ...parsed,
        links: Array.isArray(parsed.links) ? parsed.links : DEFAULT_BIO_PROFILE.links,
      };
      return NextResponse.json({ profile: merged });
    } catch {
      return NextResponse.json({ profile: DEFAULT_BIO_PROFILE });
    }
  } catch (error) {
    console.error('Bio profile fetch error:', error);
    return NextResponse.json({ profile: DEFAULT_BIO_PROFILE });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) {
      return NextResponse.json(
        { error: 'غير مصرح لك بتعديل صفحة البروفايل' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const profile: BioProfileConfig = {
      coverImage: typeof body.coverImage === 'string' ? body.coverImage : DEFAULT_BIO_PROFILE.coverImage,
      avatarImage: typeof body.avatarImage === 'string' ? body.avatarImage : DEFAULT_BIO_PROFILE.avatarImage,
      nameAr: typeof body.nameAr === 'string' && body.nameAr.trim() ? body.nameAr.trim() : DEFAULT_BIO_PROFILE.nameAr,
      nameEn: typeof body.nameEn === 'string' && body.nameEn.trim() ? body.nameEn.trim() : DEFAULT_BIO_PROFILE.nameEn,
      handle: typeof body.handle === 'string' ? body.handle.trim() : DEFAULT_BIO_PROFILE.handle,
      bioAr: typeof body.bioAr === 'string' ? body.bioAr : '',
      bioEn: typeof body.bioEn === 'string' ? body.bioEn : '',
      isVerified: body.isVerified !== undefined ? Boolean(body.isVerified) : true,
      theme: body.theme === 'ivory-gold' ? 'ivory-gold' : 'obsidian-gold',
      links: Array.isArray(body.links)
        ? body.links.map((item: any, idx: number) => ({
            id: String(item.id || `link-${Date.now()}-${idx}`),
            platform: item.platform || 'website',
            customIcon: typeof item.customIcon === 'string' ? item.customIcon.trim() : '',
            url: String(item.url || '').trim(),
            username: String(item.username || '').trim(),
            titleAr: String(item.titleAr || '').trim(),
            titleEn: String(item.titleEn || '').trim(),
            isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
            isFeatured: Boolean(item.isFeatured),
            sortOrder: idx,
          }))
        : [],
    };

    await prisma.siteSetting.upsert({
      where: { key: SETTING_KEY },
      update: {
        value: JSON.stringify(profile),
        group: 'bio_profile',
      },
      create: {
        key: SETTING_KEY,
        value: JSON.stringify(profile),
        group: 'bio_profile',
      },
    });

    try {
      revalidatePath('/links');
    } catch {}

    return NextResponse.json({
      success: true,
      profile,
      message: 'تم حفظ ونشر صفحة البروفايل بنجاح!',
    });
  } catch (error: any) {
    console.error('Bio profile update error:', error);
    return NextResponse.json(
      { error: error.message || 'فشل حفظ صفحة البروفايل' },
      { status: 500 }
    );
  }
}
