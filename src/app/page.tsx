import React from 'react';
import prisma from '@/lib/prisma';
import HeroBanner from '@/components/home/HeroBanner';
import CategoriesSection from '@/components/home/CategoriesSection';
import GenderSections from '@/components/home/GenderSections';
import FeaturedProductsSection from '@/components/home/FeaturedProductsSection';
import PromotionalBanners from '@/components/home/PromotionalBanners';
import VideoReviewsSection from '@/components/home/VideoReviewsSection';
import { parseGenderSections } from '@/lib/genderSections';

// Dynamic rendering to ensure all newly added videos, banners and products appear instantly
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  // Execute ALL homepage queries concurrently in a single parallel roundtrip
  const [
    heroBanner,
    categories,
    featuredEntries,
    promoBanners,
    videoReviews,
    settingsList,
  ] = await Promise.all([
    // 1. Hero Banner with slides
    prisma.banner.findFirst({
      where: { type: 'HERO', isActive: true },
      include: {
        slides: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    }),

    // 2. 4 Core Categories
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),

    // 3. Featured Products Section
    prisma.featuredProduct.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        product: {
          include: {
            category: true,
            images: { orderBy: { sortOrder: 'asc' } },
            sizes: { orderBy: { sizeMl: 'asc' } },
          },
        },
      },
    }),

    // 4. Promotional Banners
    prisma.banner.findMany({
      where: {
        type: { in: ['PROMO_WIDE', 'PROMO_SMALL_1', 'PROMO_SMALL_2'] },
        isActive: true,
      },
      orderBy: { sortOrder: 'asc' },
    }),

    // 5. Influencer Video Reviews
    prisma.videoReview.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),

    // 6. All Settings (Featured & Gender Sections in ONE query)
    prisma.siteSetting.findMany({
      where: {
        key: {
          in: [
            'featured_section_title_ar',
            'featured_section_title_en',
            'featured_section_subtitle_ar',
            'featured_section_subtitle_en',
            'featured_section_active',
            'featured_products_limit',
            'gender_section_him',
            'gender_section_her',
            'gender_section_unisex',
          ],
        },
      },
    }),
  ]);

  const featuredProducts = featuredEntries
    .map((e) => e.product)
    .filter((p) => p && p.isActive);

  // Settings map
  const settingsMap = settingsList.reduce((acc: Record<string, string>, s) => {
    acc[s.key] = s.value;
    return acc;
  }, {});

  const [himSection, herSection, unisexSection] = parseGenderSections(settingsMap);

  return (
    <div className="w-full">
      {/* 1. Hero Banner (Clean, No Text Clutter, Reduced Height) */}
      <HeroBanner initialBanner={heroBanner as any} />

      {/* 2. 4 Core Luxury Categories */}
      <CategoriesSection categories={categories as any} />

      {/* 3. Curated Fragrance Worlds: For Him, For Her, Unisex */}
      <GenderSections initialSections={[himSection, herSection, unisexSection]} />

      {/* 4. Featured Royal Products */}
      <FeaturedProductsSection
        initialProducts={featuredProducts as any}
        initialSettings={{
          titleAr: settingsMap['featured_section_title_ar'] || 'المختارات الملكية الأكثر تميزاً',
          titleEn: settingsMap['featured_section_title_en'] || 'Featured Royal Masterpieces',
          subtitleAr: settingsMap['featured_section_subtitle_ar'] || 'نخبة من أروع المنتجات المصممة لأصحاب الذوق الرفيع والباحثين عن التفرد',
          subtitleEn: settingsMap['featured_section_subtitle_en'] || 'Handpicked luxury fragrances for discerning connoisseurs',
          isActive: settingsMap['featured_section_active'] !== 'false',
          limit: settingsMap['featured_products_limit'] ? parseInt(settingsMap['featured_products_limit']) : 8,
        }}
      />

      {/* 5. Promotional Banners (1 Wide + 2 Smaller Banners) */}
      <PromotionalBanners initialBanners={promoBanners as any} />

      {/* 6. Influencers & Real Video Reviews Section (Matching Image 1) - Right before footer */}
      <VideoReviewsSection initialReviews={videoReviews as any} />
    </div>
  );
}
