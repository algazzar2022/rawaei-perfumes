'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowLeft, ArrowRight, Home } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface CMSPageViewProps {
  page: {
    slug: string;
    titleAr: string;
    titleEn?: string | null;
    contentAr: string;
    contentEn?: string | null;
  };
}

export default function CMSPageView({ page }: CMSPageViewProps) {
  const { language, direction, t } = useLanguage();
  const isEn = language === 'en';

  const title = isEn && page.titleEn ? page.titleEn : page.titleAr;
  const content = isEn && page.contentEn ? page.contentEn : page.contentAr;
  const brandBadge = isEn ? 'RAWAEI LUXURY PERFUMES' : 'روائع للعطور الملكية';

  return (
    <div className="min-h-screen py-10 sm:py-16 bg-[#FAF7F2]" dir={direction}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Breadcrumb Navigation */}
        <nav className="mb-6 flex items-center gap-2 text-xs font-bold text-neutral-500">
          <Link
            href="/"
            className="hover:text-[#98702B] transition-colors flex items-center gap-1"
          >
            <Home className="w-3.5 h-3.5 text-[#C49A45]" />
            <span>{t('الرئيسية', 'Home')}</span>
          </Link>
          <span className="text-neutral-300">/</span>
          <span className="text-black font-black truncate">{title}</span>
        </nav>

        {/* Page Header */}
        <div className="text-center mb-10 sm:mb-14 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C49A45]/15 border border-[#C49A45]/30 text-xs font-bold text-[#98702B] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#C49A45]" />
            <span>{brandBadge}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#171717] leading-tight">
            {title}
          </h1>
        </div>

        {/* Main Content Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-12 border border-[#C49A45]/30 shadow-md">
          <article
            dangerouslySetInnerHTML={{ __html: content }}
            className="text-neutral-800 text-sm sm:text-base leading-relaxed space-y-4 max-w-none font-cairo [&_h1]:text-2xl sm:[&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-black [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-black [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg sm:[&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-black [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:text-neutral-800 [&_p]:font-normal [&_p]:leading-relaxed [&_p]:my-2.5 [&_h1_p]:text-neutral-800 [&_h1_p]:font-normal [&_h1_p]:text-sm sm:[&_h1_p]:text-base [&_h2_p]:text-neutral-800 [&_h2_p]:font-normal [&_h2_p]:text-sm sm:[&_h2_p]:text-base [&_h3_p]:text-neutral-800 [&_h3_p]:font-normal [&_h3_p]:text-sm sm:[&_h3_p]:text-base [&_strong]:font-bold [&_strong]:text-black [&_b]:font-bold [&_b]:text-black [&_ul]:list-disc [&_ul]:pr-6 [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pr-6 [&_ol]:pl-6 [&_li]:my-1.5 [&_blockquote]:border-r-4 [&_blockquote]:border-[#C49A45] [&_blockquote]:pr-4 [&_blockquote]:my-4 [&_blockquote]:italic [&_blockquote]:bg-amber-50/50 [&_blockquote]:p-3.5 [&_blockquote]:rounded-l-xl [&_hr]:border-[#DFC27A]/40 [&_hr]:my-6"
          />
        </div>
      </div>
    </div>
  );
}
