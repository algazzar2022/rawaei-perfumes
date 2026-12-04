import React from 'react';
import prisma from '@/lib/prisma';
import ProductCatalogView from '@/components/products/ProductCatalogView';
import { getGenderSection } from '@/lib/genderSections';

export const revalidate = 300;

export default async function UnisexPage() {
  const [products, section] = await Promise.all([
    prisma.product.findMany({
      where: {
        gender: 'UNISEX',
        isActive: true,
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        sizes: { orderBy: { sizeMl: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    getGenderSection('UNISEX'),
  ]);

  return (
    <ProductCatalogView
      titleAr={section.titleAr}
      titleEn={section.titleEn}
      subtitleAr={section.descAr}
      subtitleEn={section.descEn}
      badgeAr={section.badgeAr}
      badgeEn={section.badgeEn}
      image={section.image}
      initialProducts={products as any}
      fixedGender="UNISEX"
    />
  );
}
