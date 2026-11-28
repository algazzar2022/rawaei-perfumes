import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const pages = await prisma.page.findMany({
      orderBy: { slug: 'asc' },
    });
    return NextResponse.json({ pages });
  } catch (error) {
    return NextResponse.json({ error: 'حدث خطأ أثناء جلب الصفحات' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) {
      return NextResponse.json(
        { error: 'غير مصرح لك بتعديل صفحات الموقع (يتطلب صلاحية مسؤول)' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { slug, titleAr, titleEn, contentAr, contentEn, metaTitle, metaDesc, isActive } = body;

    if (!slug) {
      return NextResponse.json({ error: 'معرف الصفحة (slug) مطلوب' }, { status: 400 });
    }

    const page = await prisma.page.upsert({
      where: { slug },
      update: {
        titleAr: typeof titleAr === 'string' ? titleAr : '',
        titleEn: typeof titleEn === 'string' ? titleEn : (typeof titleAr === 'string' ? titleAr : ''),
        contentAr: typeof contentAr === 'string' ? contentAr : '',
        contentEn: typeof contentEn === 'string' ? contentEn : (typeof contentAr === 'string' ? contentAr : ''),
        metaTitle: metaTitle || null,
        metaDesc: metaDesc || null,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
      create: {
        slug,
        titleAr: typeof titleAr === 'string' ? titleAr : '',
        titleEn: typeof titleEn === 'string' ? titleEn : (typeof titleAr === 'string' ? titleAr : ''),
        contentAr: typeof contentAr === 'string' ? contentAr : '',
        contentEn: typeof contentEn === 'string' ? contentEn : (typeof contentAr === 'string' ? contentAr : ''),
        metaTitle: metaTitle || null,
        metaDesc: metaDesc || null,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    try {
      revalidatePath(`/page/${slug}`);
      revalidatePath('/');
    } catch {
      // Revalidation warning ignored in test environments
    }

    return NextResponse.json({ success: true, page });
  } catch (error: any) {
    console.error('Error updating page in CMS:', error);
    return NextResponse.json(
      { error: error?.message || 'فشل تحديث الصفحة وحفظ التعديلات' },
      { status: 500 }
    );
  }
}
