import React from 'react';
import type { Metadata } from 'next';
import prisma from '@/lib/prisma';
import { DEFAULT_BIO_PROFILE, BioProfileConfig } from '@/lib/bio-profile';
import BioProfileView from '@/components/bio/BioProfileView';

export const dynamic = 'force-dynamic';

async function getBioProfile(): Promise<BioProfileConfig> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: 'bio_profile_config' },
    });

    if (!setting || !setting.value) {
      return DEFAULT_BIO_PROFILE;
    }

    const parsed = JSON.parse(setting.value) as Partial<BioProfileConfig>;
    return {
      ...DEFAULT_BIO_PROFILE,
      ...parsed,
      links: Array.isArray(parsed.links) ? parsed.links : DEFAULT_BIO_PROFILE.links,
    };
  } catch {
    return DEFAULT_BIO_PROFILE;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getBioProfile();
  return {
    title: `${profile.nameAr} | ${profile.nameEn}`,
    description: profile.bioAr || profile.bioEn,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title: `${profile.nameAr} – ${profile.nameEn}`,
      description: profile.bioAr || profile.bioEn,
      images: profile.coverImage ? [{ url: profile.coverImage }] : undefined,
      type: 'profile',
    },
  };
}

export default async function BioLinksPage() {
  const profile = await getBioProfile();
  return <BioProfileView profile={profile} />;
}
