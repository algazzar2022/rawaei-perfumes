'use client';

import React, { useState } from 'react';
import {
  Share2,
  Check,
  ArrowUpLeft,
  ArrowUpRight,
  Sparkles,
  BadgeCheck,
  Globe,
  PhoneCall,
} from 'lucide-react';
import {
  BioProfileConfig,
  BioSocialLink,
  PLATFORM_META,
  normalizeHref,
} from '@/lib/bio-profile';
import PlatformIcon from './PlatformIcon';

interface BioProfileViewProps {
  profile: BioProfileConfig;
}

export default function BioProfileView({ profile }: BioProfileViewProps) {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [copied, setCopied] = useState(false);

  const isAr = lang === 'ar';
  const isDark = profile.theme !== 'ivory-gold';
  const activeLinks = (profile.links || [])
    .filter((l) => l.isActive && l.url.trim().length > 0)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const displayName = isAr ? profile.nameAr : profile.nameEn || profile.nameAr;
  const displayBio = isAr ? profile.bioAr : profile.bioEn || profile.bioAr;

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({
          title: displayName,
          text: displayBio,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // Fall back to clipboard
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  // Quick action buttons (if phone or whatsapp exist)
  const phoneLink = activeLinks.find((l) => l.platform === 'phone');
  const whatsappLink = activeLinks.find((l) => l.platform === 'whatsapp');

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`min-h-screen w-full relative overflow-x-hidden transition-colors duration-500 ${
        isDark
          ? 'bg-[#090807] text-[#F8F5EF]'
          : 'bg-[#F6F1E7] text-[#171717]'
      }`}
    >
      {/* Ambient Luxury Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {isDark ? (
          <>
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[620px] h-[420px] rounded-full bg-[#C49A45]/15 blur-[130px]" />
            <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-[#98702B]/10 blur-[120px]" />
            <div className="absolute top-1/2 -left-24 w-[320px] h-[320px] rounded-full bg-[#DFC27A]/8 blur-[110px]" />
          </>
        ) : (
          <>
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[620px] h-[420px] rounded-full bg-[#DFC27A]/35 blur-[130px]" />
            <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-[#C49A45]/15 blur-[120px]" />
          </>
        )}
      </div>

      {/* Main Centered Luxury Profile Container */}
      <main className="relative z-10 w-full max-w-[540px] mx-auto px-3 sm:px-5 pt-4 sm:pt-8 pb-12">
        {/* Main Profile Shell Card */}
        <div
          className={`rounded-[32px] overflow-hidden border shadow-2xl backdrop-blur-xl transition-all ${
            isDark
              ? 'bg-[#12100E]/90 border-[#C49A45]/25 shadow-black/70'
              : 'bg-white/90 border-[#DFC27A]/60 shadow-[#98702B]/10'
          }`}
        >
          {/* 1. COVER PHOTO SECTION */}
          <div className="relative h-44 sm:h-52 w-full overflow-hidden">
            {profile.coverImage ? (
              <img
                src={profile.coverImage}
                alt={displayName}
                className="w-full h-full object-cover scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#2B2112] via-[#17130D] to-[#0B0A09]" />
            )}

            {/* Atmospheric Cover Gradient Overlay */}
            <div
              className={`absolute inset-0 ${
                isDark
                  ? 'bg-gradient-to-b from-black/35 via-black/15 to-[#12100E]'
                  : 'bg-gradient-to-b from-black/25 via-transparent to-white'
              }`}
            />

            {/* Floating Top Bar inside Cover: Language + Share */}
            <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-20">
              <button
                type="button"
                onClick={() => setLang(isAr ? 'en' : 'ar')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/65 text-white border border-white/20 backdrop-blur-md text-[11px] font-bold transition-all cursor-pointer"
                title={isAr ? 'Switch to English' : 'التبديل للعربية'}
              >
                <Globe className="w-3.5 h-3.5 text-[#DFC27A]" />
                <span>{isAr ? 'EN' : 'عربي'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/65 text-white border border-white/20 backdrop-blur-md text-[11px] font-bold transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">
                      {isAr ? 'تم النسخ!' : 'Copied!'}
                    </span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-[#DFC27A]" />
                    <span>{isAr ? 'مشاركة' : 'Share'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 2. AVATAR & IDENTITY HEADER */}
          <div className="relative px-5 sm:px-7 pb-6 -mt-14 sm:-mt-16 text-center">
            {/* Avatar with Luxury Gold Ring */}
            <div className="relative inline-block">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-[3px] bg-gradient-to-tr from-[#98702B] via-[#F7E7B4] to-[#C49A45] shadow-[0_10px_35px_rgba(196,154,69,0.45)] mx-auto">
                <div
                  className={`w-full h-full rounded-full overflow-hidden p-1 ${
                    isDark ? 'bg-[#12100E]' : 'bg-white'
                  }`}
                >
                  {profile.avatarImage ? (
                    <img
                      src={profile.avatarImage}
                      alt={displayName}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-[#C49A45] to-[#7D5B1C] flex items-center justify-center text-white font-black text-2xl">
                      {displayName.slice(0, 1)}
                    </div>
                  )}
                </div>
              </div>

              {/* Verified Gold Badge */}
              {profile.isVerified && (
                <div
                  className={`absolute bottom-1 ${
                    isAr ? 'left-1' : 'right-1'
                  } w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 ${
                    isDark
                      ? 'bg-[#C49A45] border-[#12100E] text-black'
                      : 'bg-[#C49A45] border-white text-white'
                  }`}
                  title={isAr ? 'حساب رسمي موثّق' : 'Verified Official Account'}
                >
                  <BadgeCheck className="w-5 h-5" />
                </div>
              )}
            </div>

            {/* Brand Name & Handle */}
            <div className="mt-4 space-y-1.5">
              <h1
                className={`text-2xl sm:text-[26px] font-black tracking-tight ${
                  isDark
                    ? 'bg-gradient-to-r from-[#FFF8E7] via-[#DFC27A] to-[#FFF8E7] bg-clip-text text-transparent'
                    : 'text-[#171717]'
                }`}
              >
                {displayName}
              </h1>

              {profile.handle && (
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border text-xs font-bold tracking-wide bg-[#C49A45]/10 border-[#C49A45]/30 text-[#C49A45]" dir="ltr">
                  <span>{profile.handle}</span>
                </div>
              )}
            </div>

            {/* Bio Description */}
            {displayBio && (
              <p
                className={`mt-3 text-xs sm:text-sm leading-relaxed max-w-md mx-auto font-medium ${
                  isDark ? 'text-neutral-300' : 'text-neutral-600'
                }`}
              >
                {displayBio}
              </p>
            )}

            {/* Quick Action Pill Row (WhatsApp + Direct Sales Call if configured) */}
            {(phoneLink || whatsappLink) && (
              <div className="mt-5 flex items-center justify-center gap-2.5 flex-wrap">
                {whatsappLink && (
                  <a
                    href={normalizeHref(whatsappLink)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white text-xs font-black shadow-lg shadow-[#25D366]/20 hover:scale-[1.03] active:scale-[0.98] transition-transform"
                  >
                    <PlatformIcon platform="whatsapp" className="w-4 h-4" />
                    <span>{isAr ? 'واتساب سريع' : 'Quick WhatsApp'}</span>
                  </a>
                )}
                {phoneLink && (
                  <a
                    href={normalizeHref(phoneLink)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#DFC27A] via-[#C49A45] to-[#98702B] text-black text-xs font-black shadow-lg shadow-[#C49A45]/25 hover:scale-[1.03] active:scale-[0.98] transition-transform"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>{isAr ? 'اتصال بالمبيعات' : 'Call Sales'}</span>
                  </a>
                )}
              </div>
            )}

            {/* Luxury Ornamental Divider */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C49A45]/40 to-transparent" />
              <Sparkles className="w-3.5 h-3.5 text-[#C49A45]" />
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C49A45]/40 to-transparent" />
            </div>

            {/* 3. SOCIAL & ACTION LINKS STACK */}
            <div className="mt-5 space-y-3 text-start">
              {activeLinks.map((link: BioSocialLink) => {
                const meta = PLATFORM_META[link.platform] || PLATFORM_META.website;
                const href = normalizeHref(link);
                const isExternal = !href.startsWith('tel:') && !href.startsWith('mailto:');
                const title = isAr
                  ? link.titleAr || meta.defaultTitleAr
                  : link.titleEn || meta.defaultTitleEn;
                const isSnapchat = link.platform === 'snapchat';

                return (
                  <a
                    key={link.id}
                    href={href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className={`group relative flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border overflow-hidden transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.99] ${
                      link.isFeatured
                        ? isDark
                          ? 'bg-gradient-to-r from-[#C49A45]/20 via-[#1C1812] to-[#171410] border-[#DFC27A]/60 shadow-[0_8px_28px_rgba(196,154,69,0.22)] hover:border-[#F5DF9D]'
                          : 'bg-gradient-to-r from-[#FAF3E0] via-white to-[#FDF9F0] border-[#C49A45] shadow-[0_8px_24px_rgba(196,154,69,0.18)]'
                        : isDark
                        ? 'bg-[#191613]/90 hover:bg-[#201C17] border-white/10 hover:border-[#C49A45]/50 shadow-md shadow-black/30'
                        : 'bg-white hover:bg-[#FDFBF7] border-[#E7DCC4] hover:border-[#C49A45]/70 shadow-sm'
                    }`}
                  >
                    {/* Metallic Light Sweep on Hover */}
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-[#DFC27A]/12 to-transparent" />

                    {/* Official Platform Logo Medallion */}
                    <div
                      className={`relative shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br ${meta.gradientClass} flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 ${
                        isSnapchat ? 'text-black' : 'text-white'
                      }`}
                    >
                      <PlatformIcon platform={link.platform} className="w-6 h-6" />
                    </div>

                    {/* Text Content: CTA Title + Extracted Username */}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h2
                          className={`text-sm sm:text-[15px] font-black leading-snug truncate ${
                            isDark ? 'text-[#FAF6EE]' : 'text-[#171717]'
                          }`}
                        >
                          {title}
                        </h2>
                        {link.isFeatured && (
                          <span className="shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-black bg-[#C49A45] text-black">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>{isAr ? 'مميز' : 'Featured'}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={`font-bold truncate ${
                            isDark ? 'text-[#DFC27A]/90' : 'text-[#98702B]'
                          }`}
                          dir="ltr"
                        >
                          {link.username || meta.labelEn}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-md ${
                            isDark
                              ? 'bg-white/5 text-neutral-400'
                              : 'bg-neutral-100 text-neutral-500'
                          }`}
                        >
                          {isAr ? meta.labelAr : meta.labelEn}
                        </span>
                      </div>
                    </div>

                    {/* Interactive Arrow Indicator */}
                    <div
                      className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-300 ${
                        isDark
                          ? 'bg-white/5 border-white/10 text-[#DFC27A] group-hover:bg-[#C49A45] group-hover:text-black group-hover:border-[#C49A45]'
                          : 'bg-[#FAF6EE] border-[#E7DCC4] text-[#98702B] group-hover:bg-[#C49A45] group-hover:text-white group-hover:border-[#C49A45]'
                      }`}
                    >
                      {isAr ? (
                        <ArrowUpLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      )}
                    </div>
                  </a>
                );
              })}

              {activeLinks.length === 0 && (
                <div
                  className={`p-8 rounded-2xl border text-center text-xs font-bold ${
                    isDark
                      ? 'bg-white/5 border-white/10 text-neutral-400'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-500'
                  }`}
                >
                  {isAr
                    ? 'لم يتم إضافة روابط تواصل بعد.'
                    : 'No social links have been added yet.'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Subtle Standalone Brand Emblem (NOT the site footer) */}
        <div className="mt-6 text-center">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase ${
              isDark ? 'text-[#DFC27A]/55' : 'text-[#98702B]/70'
            }`}
          >
            <Sparkles className="w-3 h-3 text-[#C49A45]" />
            <span>{profile.nameEn || 'RAWAEI PERFUMES'}</span>
          </span>
        </div>
      </main>
    </div>
  );
}
