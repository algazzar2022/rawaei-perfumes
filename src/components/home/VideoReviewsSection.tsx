'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  Star,
  X,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { VideoReviewDto } from '@/lib/types';
import { useLanguage } from '@/context/LanguageContext';
import { parseVideoUrl } from '@/lib/videoEmbed';

interface VideoReviewsSectionProps {
  initialReviews?: VideoReviewDto[];
}

const DEFAULT_VIDEO_REVIEWS: VideoReviewDto[] = [
  {
    id: 'sample-1',
    authorName: 'منة إيهاب',
    authorHandle: '@mennaehab',
    quoteAr: 'ريحتك حلوة كل يوم فعلاً.. ثبات فظيع وتغليف ملكي يفوق الوصف!',
    quoteEn: 'Unbelievable longevity and royal packaging beyond words!',
    badgeText: 'REAL REVIEW',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/elephants.mp4',
    posterImage: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?q=80&w=600&auto=format&fit=crop',
    platform: 'REELS',
    productTag: 'عطر رويال بلاك الملكي',
    rating: 5,
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'sample-2',
    authorName: 'أحمد الخولي',
    authorHandle: '@ahmedelkholy612',
    quoteAr: 'الفوحان في الصيف والمناسبات لا يضاهى، أكثر من 18 ساعة ثبات حقيقي.',
    quoteEn: 'Incredible projection, more than 18 hours of true performance.',
    badgeText: 'تجربة موثقة',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/sea_turtle.mp4',
    posterImage: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=600&auto=format&fit=crop',
    platform: 'SHORTS',
    productTag: 'عطر بيور عنبر',
    rating: 5,
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'sample-3',
    authorName: 'سارة عبد الله',
    authorHandle: '@sarah.fragrance',
    quoteAr: 'أجمل بوكس هدايا استلمته، الفخامة والزيوت العطرية واضحة من أول رشة.',
    quoteEn: 'Most luxurious gift box I have ever received, pure quality from first spray.',
    badgeText: 'REAL REVIEW',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/dog.mp4',
    posterImage: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=600&auto=format&fit=crop',
    platform: 'TIKTOK',
    productTag: 'بوكس التميز الملكي',
    rating: 5,
    sortOrder: 3,
    isActive: true,
  },
];

export default function VideoReviewsSection({ initialReviews = [] }: VideoReviewsSectionProps) {
  const { language, direction, t } = useLanguage();
  const [reviews, setReviews] = useState<VideoReviewDto[]>(
    initialReviews && initialReviews.length > 0 ? initialReviews : DEFAULT_VIDEO_REVIEWS
  );
  const [activeReviewIndex, setActiveReviewIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showPlayIcon, setShowPlayIcon] = useState(false);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadReviews() {
      try {
        const res = await fetch('/api/video-reviews');
        const data = await res.json();
        if (data.reviews && data.reviews.length > 0) {
          setReviews(data.reviews);
        }
      } catch (err) {
        console.error('Failed to load video reviews:', err);
      }
    }
    if (!initialReviews.length) {
      loadReviews();
    }
  }, [initialReviews]);

  // Autoplay video immediately when modal opens or active review changes
  useEffect(() => {
    if (activeReviewIndex !== null) {
      setIsPlaying(true);
      const timer = setTimeout(() => {
        const vid = modalVideoRef.current;
        if (vid) {
          vid.currentTime = 0;
          vid.muted = isMuted;
          const playPromise = vid.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                setIsPlaying(true);
              })
              .catch((err) => {
                console.log('Autoplay unmuted blocked by browser policy, falling back to muted:', err);
                // Modern browsers require muted autoplay on dynamic element mount
                vid.muted = true;
                setIsMuted(true);
                vid.play().then(() => setIsPlaying(true)).catch((e) => {
                  console.error('Muted autoplay failed:', e);
                  setIsPlaying(false);
                });
              });
          }
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeReviewIndex]);

  const togglePlayPause = () => {
    const vid = modalVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
    setShowPlayIcon(true);
    setTimeout(() => setShowPlayIcon(false), 700);
  };

  const toggleMute = () => {
    const vid = modalVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  useEffect(() => {
    async function loadReviews() {
      try {
        const res = await fetch('/api/video-reviews');
        const data = await res.json();
        if (data.reviews && data.reviews.length > 0) {
          setReviews(data.reviews);
        }
      } catch (err) {
        console.error('Failed to load video reviews:', err);
      }
    }
    if (!initialReviews.length) {
      loadReviews();
    }
  }, [initialReviews]);

  // Keyboard navigation for modal (Esc to close, Arrow keys to navigate)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeReviewIndex === null) return;
      if (e.key === 'Escape') setActiveReviewIndex(null);
      if (e.key === 'ArrowRight') handlePrev();
      if (e.key === 'ArrowLeft') handleNext();
    };

    if (activeReviewIndex !== null) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeReviewIndex, reviews.length]);

  const scrollTowardsLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollTowardsRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  const activeReview = activeReviewIndex !== null ? reviews[activeReviewIndex] : null;

  const handleNext = () => {
    if (activeReviewIndex === null) return;
    setActiveReviewIndex((prev) => (prev! + 1) % reviews.length);
  };

  const handlePrev = () => {
    if (activeReviewIndex === null) return;
    setActiveReviewIndex((prev) => (prev! - 1 + reviews.length) % reviews.length);
  };

  if (!reviews || reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-12 sm:py-24 bg-[#F8F5EF] relative overflow-hidden border-t border-[#C49A45]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 sm:mb-12 gap-4 sm:gap-6">
          <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#98702B] uppercase tracking-[0.2em]">
              <span className="w-5 sm:w-6 h-[1.5px] bg-[#C49A45]" />
              <span>{t('تجارب حقيقية · آراء موثقة', 'REAL PEOPLE · REAL IMPRESSIONS')}</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#171717] tracking-tight leading-tight">
              {t('عطورنا.. كما يرويها عشاقها', 'The scent, told by the people who wear it.')}
            </h2>

            <p className="text-xs sm:text-base text-neutral-600 font-normal leading-relaxed">
              {t(
                'تجارب غير مصطنعة، واختبارات ثبات حقيقية، ولحظات صنعت لكل عطر ذكرى لا تُنسى في مختلف المناسبات.',
                'Unfiltered reactions, honest wear tests, and moments that made each fragrance memorable.'
              )}
            </p>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3 sm:gap-4 self-start lg:self-end">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#C49A45]/30 text-[11px] sm:text-xs font-bold text-[#171717] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#C49A45] animate-pulse" />
              <span>{t('مراجعات فيديو مباشرة', 'Live video reviews')}</span>
            </div>

            {/* Carousel navigation buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={scrollTowardsRight}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#C49A45] text-[#171717] hover:text-white border border-[#C49A45]/30 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                onClick={scrollTowardsLeft}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#C49A45] text-[#171717] hover:text-white border border-[#C49A45]/30 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Video Cards Grid / Carousel */}
        <div
          ref={scrollContainerRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-2 scrollbar-none no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {reviews.map((rev, idx) => (
            <div
              key={rev.id || idx}
              onClick={() => setActiveReviewIndex(idx)}
              className="group relative flex-shrink-0 w-[230px] sm:w-[270px] lg:w-[290px] h-[410px] sm:h-[480px] lg:h-[520px] rounded-[24px] sm:rounded-[30px] overflow-hidden bg-black border-2 border-[#1E1E1E] hover:border-[#C49A45] transition-all duration-300 shadow-xl cursor-pointer snap-start flex flex-col justify-between p-4 sm:p-5 select-none"
            >
              {/* Background Poster Image */}
              <div className="absolute inset-0">
                <Image
                  src={rev.posterImage}
                  alt={rev.authorName}
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  sizes="300px"
                />

                {/* Glassmorphic Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/50 transition-opacity duration-300 group-hover:from-black/95" />
              </div>

              {/* 1. Top Story Bar inside Card */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-bold text-[#DFC27A]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C49A45] animate-pulse" />
                    <span>{rev.badgeText || 'REAL REVIEW'}</span>
                  </span>
                </div>

                {rev.authorHandle && (
                  <span className="text-[11px] font-semibold text-white/90 drop-shadow" dir="ltr">
                    {rev.authorHandle}
                  </span>
                )}
              </div>

              {/* Center Play Indicator Button */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-tr from-[#C49A45] via-[#DFC27A] to-[#C49A45] text-black flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300">
                  <Play className="w-7 h-7 fill-black ml-0.5 text-black" />
                </div>
              </div>

              {/* Bottom Row: Author Name + Quote Preview + Platform */}
              <div className="relative z-10 space-y-1.5 pt-2">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="text-[10px] text-white/80 font-bold mr-1">5.0</span>
                </div>

                <p className="text-xs text-white/90 font-medium line-clamp-2 leading-relaxed drop-shadow">
                  &ldquo;{rev.quoteAr}&rdquo;
                </p>

                <div className="flex items-center justify-between pt-1 border-t border-white/10">
                  <h4 className="text-xs sm:text-sm font-black text-white drop-shadow-md">
                    {rev.authorName}
                  </h4>
                  <span className="text-[10px] font-black tracking-wider text-[#DFC27A] uppercase bg-black/40 px-2 py-0.5 rounded-md border border-[#DFC27A]/30">
                    {rev.platform || 'REELS'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. FULLSCREEN REEL LIGHTBOX MODAL (OPENS ON CLICK)             */}
      {/* ============================================================== */}
      {activeReview && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setActiveReviewIndex(null)}
          dir="rtl"
        >
          {/* Previous / Next Desktop Navigation Arrows */}
          {reviews.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-[#C49A45] hover:text-black text-white border border-white/20 items-center justify-center transition-all shadow-xl cursor-pointer"
                title="السابق"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-[#C49A45] hover:text-black text-white border border-white/20 items-center justify-center transition-all shadow-xl cursor-pointer"
                title="التالي"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Reel Frame Container (9:16 Vertical Phone Aspect Ratio) */}
          <div
            className="relative w-full max-w-[390px] sm:max-w-[420px] h-[88vh] max-h-[760px] rounded-3xl overflow-hidden bg-black border-2 border-[#C49A45]/50 shadow-2xl flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar Header inside Modal */}
            <div className="absolute top-0 inset-x-0 z-30 p-4 bg-gradient-to-b from-black/90 via-black/50 to-transparent flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#DFC27A] to-[#C49A45] p-0.5 flex-shrink-0">
                  <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center text-xs font-black text-[#DFC27A]">
                    {activeReview.authorName.charAt(0)}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-black text-white drop-shadow">
                      {activeReview.authorName}
                    </h3>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#DFC27A] fill-[#DFC27A]" />
                  </div>
                  {activeReview.authorHandle && (
                    <span className="text-[11px] text-white/80 font-mono" dir="ltr">
                      {activeReview.authorHandle}
                    </span>
                  )}
                </div>
              </div>

              {/* Top Controls: Mute/Unmute & Close */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMute();
                  }}
                  className="w-9 h-9 rounded-full bg-black/60 hover:bg-[#C49A45] hover:text-black text-white border border-white/20 flex items-center justify-center transition-all shadow-lg cursor-pointer"
                  title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 text-amber-300" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-white" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveReviewIndex(null)}
                  className="w-9 h-9 rounded-full bg-black/60 hover:bg-red-600 text-white border border-white/20 flex items-center justify-center transition-all shadow-lg cursor-pointer"
                  title="إغلاق الفيديو"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Video Player Area */}
            <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
              {/* Floating Unmute Hint Banner when audio is muted */}
              {isMuted && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMute();
                  }}
                  className="absolute top-20 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-[#DFC27A]/60 text-white text-[11px] font-bold flex items-center gap-2 shadow-2xl hover:bg-black transition-all cursor-pointer animate-pulse"
                >
                  <VolumeX className="w-3.5 h-3.5 text-[#DFC27A]" />
                  <span>انقر لتشغيل الصوت 🔊</span>
                </button>
              )}

              {(() => {
                const parsed = parseVideoUrl(activeReview.videoUrl);

                if (parsed.type === 'youtube') {
                  return (
                    <iframe
                      src={parsed.src}
                      className="w-full h-full object-cover"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  );
                }

                if (parsed.type === 'instagram') {
                  return (
                    <iframe
                      src={parsed.src}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  );
                }

                if (parsed.type === 'vimeo') {
                  return (
                    <iframe
                      src={parsed.src}
                      className="w-full h-full"
                      allow="autoplay; fullscreen"
                      allowFullScreen
                    />
                  );
                }

                if (parsed.src) {
                  return (
                    <div
                      className="relative w-full h-full cursor-pointer flex items-center justify-center select-none"
                      onClick={togglePlayPause}
                    >
                      <video
                        ref={modalVideoRef}
                        key={activeReview.id}
                        src={parsed.src}
                        autoPlay
                        playsInline
                        loop
                        muted={isMuted}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        className="w-full h-full object-cover bg-black"
                      />

                      {/* Center Play/Pause Flash Overlay Indicator */}
                      {(!isPlaying || showPlayIcon) && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none transition-all duration-200">
                          <div className="w-16 h-16 rounded-full bg-black/70 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl">
                            {isPlaying ? (
                              <Pause className="w-7 h-7 text-white" />
                            ) : (
                              <Play className="w-7 h-7 fill-white text-white ml-1" />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                // Fallback: poster image with play hint
                return (
                  <div className="relative w-full h-full">
                    <Image
                      src={activeReview.posterImage}
                      alt={activeReview.authorName}
                      fill
                      className="object-cover"
                    />
                  </div>
                );
              })()}
            </div>

            {/* Bottom Overlay Info & Shoppable Perfume Link */}
            <div className="absolute bottom-0 inset-x-0 z-30 p-5 bg-gradient-to-t from-black via-black/85 to-transparent space-y-3 pointer-events-auto">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-xs text-white font-bold mr-1.5">5.0 / 5.0</span>
              </div>

              <blockquote className="text-xs sm:text-sm text-white font-medium leading-relaxed drop-shadow">
                &ldquo;{activeReview.quoteAr}&rdquo;
              </blockquote>

              {/* Shoppable Product Link Button */}
              {activeReview.productTag && (
                <Link
                  href={`/perfumes`}
                  onClick={() => setActiveReviewIndex(null)}
                  className="gold-button w-full py-2.5 px-4 rounded-xl text-xs font-black text-black flex items-center justify-between shadow-lg hover:brightness-105 transition-all"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ShoppingBag className="w-4 h-4 text-black flex-shrink-0" />
                    <span className="truncate">تسوق: {activeReview.productTag}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-black rtl:rotate-180 flex-shrink-0" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
