'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { GenderSectionData } from '@/lib/genderSections';

interface GenderSectionsProps {
  initialSections?: GenderSectionData[];
}

export default function GenderSections({ initialSections }: GenderSectionsProps) {
  const { direction, t } = useLanguage();
  const isRtl = direction === 'rtl';

  const [sections, setSections] = useState<GenderSectionData[]>(initialSections || []);

  useEffect(() => {
    if (!initialSections || initialSections.length === 0) {
      fetch('/api/admin/gender-sections')
        .then((res) => res.json())
        .then((data) => {
          if (data.sections && data.sections.length > 0) {
            setSections(data.sections);
          }
        })
        .catch(console.error);
    } else {
      setSections(initialSections);
    }
  }, [initialSections]);

  const him = sections.find((s) => s.gender === 'HIM');
  const her = sections.find((s) => s.gender === 'HER');
  const unisex = sections.find((s) => s.gender === 'UNISEX');

  // The 3 curated fragrance worlds
  const collections = [
    {
      id: 'for-him',
      num: '01',
      titleAr: him?.titleAr || 'For Him',
      titleEn: him?.titleEn || 'For Him',
      tagAr: him?.badgeAr || 'تشكيلة رجالية',
      tagEn: him?.badgeEn || 'MEN COLLECTION',
      scentsAr: him?.descAr || 'عطور رجالية فاخرة',
      scentsEn: him?.descEn || 'MEN COLLECTION',
      link: '/perfumes/for-him',
      image:
        him?.image || 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=800',
    },
    {
      id: 'for-her',
      num: '02',
      titleAr: her?.titleAr || 'For Her',
      titleEn: her?.titleEn || 'For Her',
      tagAr: her?.badgeAr || 'تشكيلة نسائية',
      tagEn: her?.badgeEn || 'WOMEN COLLECTION',
      scentsAr: her?.descAr || 'عطور نسائية فاخرة',
      scentsEn: her?.descEn || 'WOMEN COLLECTION',
      link: '/perfumes/for-her',
      image:
        her?.image || 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?q=80&w=800',
    },
    {
      id: 'unisex',
      num: '03',
      titleAr: unisex?.titleAr || 'Unisex',
      titleEn: unisex?.titleEn || 'Unisex',
      tagAr: unisex?.badgeAr || 'تشكيلة للجنسين',
      tagEn: unisex?.badgeEn || 'UNISEX COLLECTION',
      scentsAr: unisex?.descAr || 'عطور للجنسين فاخرة',
      scentsEn: unisex?.descEn || 'UNISEX COLLECTION',
      link: '/perfumes/unisex',
      image:
        unisex?.image || 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800',
    },
  ];

  return (
    <section className="py-12 sm:py-20 bg-[#FAF7F2] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-14 space-y-2.5 sm:space-y-3">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#98702B] uppercase tracking-[0.2em] sm:tracking-[0.25em]">
            <span className="w-5 sm:w-6 h-[1.5px] bg-[#C49A45]" />
            <span>{t('عوالم عطرية متفردة', 'CURATED FRAGRANCE WORLDS')}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-[#171717] tracking-tight">
            {t('استكشف تشكيلاتنا', 'Explore our collections')}
          </h2>

          <p className="text-xs sm:text-base text-neutral-600 font-normal max-w-xl mx-auto leading-relaxed">
            {t(
              'حكايات عطرية متفردة، صُممت لتجعل اختيار بصمتك العطرية تجربة استثنائية.',
              'Distinct scent stories, designed to make finding your signature feel effortless.'
            )}
          </p>

          <div className="pt-0.5 sm:pt-1 flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-[#98702B] uppercase tracking-widest">
            <span className="font-mono text-xs sm:text-sm font-black text-[#171717]">03</span>
            <span>{t('تشكيلات', 'COLLECTIONS')}</span>
          </div>
        </div>

        {/* 3 Luxury Cards */}
        <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 overflow-x-auto md:overflow-visible pb-4 md:pb-0 snap-x snap-mandatory scrollbar-none no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {collections.map((item) => (
            <Link
              key={item.id}
              href={item.link}
              className="group relative w-[80vw] max-w-[320px] flex-shrink-0 md:w-auto md:flex-shrink md:max-w-none snap-center h-[420px] sm:h-[480px] lg:h-[560px] rounded-[24px] sm:rounded-[32px] overflow-hidden bg-[#EFECE6] border border-[#C49A45]/30 hover:border-[#C49A45] transition-all duration-500 shadow-md hover:shadow-2xl flex flex-col justify-between p-5 sm:p-7"
            >
              {/* Background Photo */}
              <div className="absolute inset-0">
                <Image
                  src={item.image}
                  alt={item.titleAr}
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 768px) 80vw, 33vw"
                  unoptimized={Boolean(item.image?.startsWith('data:'))}
                />

                {/* Layered Gradient for Contrast and High Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent" />
              </div>

              {/* Top Badge: Number Indicator (01, 02, 03) */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center text-[11px] sm:text-xs font-black shadow-sm">
                  {item.num}
                </div>
              </div>

              {/* Bottom Overlay Content */}
              <div className="relative z-10 space-y-2 sm:space-y-3">
                {/* Collection subtitle */}
                <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-[#DFC27A] uppercase tracking-wider">
                  <span className="w-2.5 sm:w-3 h-[1px] bg-[#DFC27A]" />
                  <span>{t(item.tagAr, item.tagEn)}</span>
                </div>

                {/* Big bold Title */}
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white group-hover:text-[#DFC27A] transition-colors drop-shadow-md">
                  {item.titleAr}
                </h3>

                {/* Bottom Row: Scents / Desc + Pill Button */}
                <div className="pt-2 flex items-center justify-between gap-2 sm:gap-3 border-t border-white/15">
                  <span className="text-[10px] sm:text-xs font-bold text-[#DFC27A] uppercase tracking-wider line-clamp-1 max-w-[150px]">
                    {t(item.scentsAr, item.scentsEn)}
                  </span>

                  <span className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/15 hover:bg-[#C49A45] text-white hover:text-black backdrop-blur-md border border-white/25 hover:border-[#C49A45] text-[11px] sm:text-xs font-bold transition-all shadow-md group-hover:scale-105">
                    <span>{t('استكشف التشكيلة', 'Explore collection')}</span>
                    {isRtl ? (
                      <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:-translate-x-1 transition-transform" />
                    ) : (
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-1 transition-transform" />
                    )}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
