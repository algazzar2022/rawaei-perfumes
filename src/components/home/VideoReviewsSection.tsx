'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Star,
  X,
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
    authorNameEn: 'Menna Ehab',
    authorHandle: '@mennaehab',
    quoteAr: 'ريحتك حلوة كل يوم فعلاً.. ثبات فظيع وتغليف ملكي يفوق الوصف!',
    quoteEn: 'Truly smelling amazing every day! Incredible longevity and royal packaging beyond words!',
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
    authorNameEn: 'Ahmed El Kholy',
    authorHandle: '@ahmedelkholy612',
    quoteAr: 'الفوحان في الصيف والمناسبات لا يضاهى، أكثر من 18 ساعة ثبات حقيقي.',
    quoteEn: 'Unrivaled sillage in summer and special events, over 18 hours of true longevity.',
    badgeText: 'REAL REVIEW',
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
    authorNameEn: 'Sarah Abdullah',
    authorHandle: '@sarah.fragrance',
    quoteAr: 'أجمل بوكس هدايا استلمته، الفخامة والزيوت العطرية واضحة من أول رشة.',
    quoteEn: 'The most exquisite gift box I have ever received. Luxury and pure essential oils shine from the first spray.',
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

  // In-place playing card index (null = no video is currently playing)
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showPlayIcon, setShowPlayIcon] = useState(false);

  const videoRefs = useRef<{ [key: number]: HTMLVideoElement | null }>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Sync when initialReviews changes from server
  useEffect(() => {
    if (initialReviews && initialReviews.length > 0) {
      setReviews(initialReviews);
    }
  }, [initialReviews]);

  // Always fetch latest reviews from database on mount so any newly added video appears immediately
  useEffect(() => {
    async function loadReviews() {
      try {
        const res = await fetch('/api/video-reviews', { cache: 'no-store' });
        const data = await res.json();
        if (data.reviews && Array.isArray(data.reviews) && data.reviews.length > 0) {
          setReviews(data.reviews);
        }
      } catch (err) {
        console.error('Failed to load video reviews:', err);
      }
    }
    loadReviews();
  }, []);

  // Stop video and reset to start point (currentTime = 0)
  const stopAndReset = useCallback(() => {
    setPlayingIndex((currentIdx) => {
      if (currentIdx !== null) {
        const vid = videoRefs.current[currentIdx];
        if (vid) {
          vid.pause();
          vid.currentTime = 0;
        }
      }
      return null;
    });
    setIsVideoPlaying(false);
  }, []);

  // When scrolling (vertically on page or horizontally in carousel), immediately close video and reset to 0:00
  useEffect(() => {
    if (playingIndex === null) return;

    const startScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const startScrollX = scrollContainerRef.current ? scrollContainerRef.current.scrollLeft : 0;

    const handleWindowScroll = () => {
      const diff = Math.abs(window.scrollY - startScrollY);
      if (diff > 25) {
        stopAndReset();
      }
    };

    const handleContainerScroll = () => {
      if (!scrollContainerRef.current) return;
      const diff = Math.abs(scrollContainerRef.current.scrollLeft - startScrollX);
      if (diff > 25) {
        stopAndReset();
      }
    };

    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleContainerScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', handleWindowScroll);
      if (container) {
        container.removeEventListener('scroll', handleContainerScroll);
      }
    };
  }, [playingIndex, stopAndReset]);

  // Also stop and reset if the section scrolls out of the viewport
  useEffect(() => {
    if (playingIndex === null || !sectionRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            stopAndReset();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [playingIndex, stopAndReset]);

  // Handle clicking on a video card
  const handleCardClick = (idx: number) => {
    // If clicking the currently playing card, toggle play / pause
    if (playingIndex === idx) {
      const vid = videoRefs.current[idx];
      if (vid) {
        if (vid.paused) {
          vid.play().then(() => setIsVideoPlaying(true)).catch(console.error);
        } else {
          vid.pause();
          setIsVideoPlaying(false);
        }
        setShowPlayIcon(true);
        setTimeout(() => setShowPlayIcon(false), 600);
      }
      return;
    }

    // If switching from another playing card, pause and reset the old one first
    if (playingIndex !== null && playingIndex !== idx) {
      const oldVid = videoRefs.current[playingIndex];
      if (oldVid) {
        oldVid.pause();
        oldVid.currentTime = 0;
      }
    }

    // Set new active playing card
    setPlayingIndex(idx);
    setIsVideoPlaying(true);

    // Start playing video in place
    setTimeout(() => {
      const newVid = videoRefs.current[idx];
      if (newVid) {
        newVid.currentTime = 0;
        newVid.muted = isMuted;
        const playPromise = newVid.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsVideoPlaying(true);
            })
            .catch((err) => {
              console.log('Unmuted playback blocked by browser, falling back to muted:', err);
              newVid.muted = true;
              setIsMuted(true);
              newVid.play().then(() => setIsVideoPlaying(true)).catch(console.error);
            });
        }
      }
    }, 50);
  };

  // Toggle audio mute / unmute
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playingIndex !== null) {
      const vid = videoRefs.current[playingIndex];
      if (vid) {
        vid.muted = !vid.muted;
        setIsMuted(vid.muted);
      }
    } else {
      setIsMuted(!isMuted);
    }
  };

  const isRtl = direction === 'rtl';

  // Scroll back towards the start of the list
  const scrollTowardsStart = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: isRtl ? 320 : -320,
        behavior: 'smooth',
      });
    }
  };

  // Scroll forward towards the end of the list
  const scrollTowardsEnd = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: isRtl ? -320 : 320,
        behavior: 'smooth',
      });
    }
  };

  if (!reviews || reviews.length === 0) {
    return null;
  }

  const isEn = language === 'en';

  return (
    <section
      ref={sectionRef}
      className="py-12 sm:py-24 bg-[#F8F5EF] relative overflow-hidden border-t border-[#C49A45]/20"
      dir={direction}
    >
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

          {/* Controls: Live Badge + Navigation Buttons */}
          <div className="flex items-center gap-3 sm:gap-4 self-start lg:self-end">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#C49A45]/30 text-[11px] sm:text-xs font-bold text-[#171717] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#C49A45] animate-pulse" />
              <span>{t('مراجعات فيديو مباشرة', 'Live video reviews')}</span>
            </div>

            {/* Carousel navigation buttons - respect language direction */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={scrollTowardsStart}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#C49A45] text-[#171717] hover:text-white border border-[#C49A45]/30 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                aria-label={isEn ? 'Previous reviews' : 'السابق'}
              >
                {isRtl ? (
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
              <button
                type="button"
                onClick={scrollTowardsEnd}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#C49A45] text-[#171717] hover:text-white border border-[#C49A45]/30 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                aria-label={isEn ? 'Next reviews' : 'التالي'}
              >
                {isRtl ? (
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Video Cards Grid / Carousel
            - On Start side (Right in RTL, Left in LTR): Has spacing from the mobile screen edge (ps-2 sm:ps-0)
            - On End side (Left in RTL, Right in LTR): Extends fully to 0px screen edge (-me-4 sm:me-0 pe-0) with NO trailing gap
        */}
        <div
          ref={scrollContainerRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 pt-2 scrollbar-none no-scrollbar snap-x snap-mandatory ps-2 sm:ps-0 pe-0 -me-4 sm:me-0"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {reviews.map((rev, idx) => {
            const isPlayingThis = playingIndex === idx;
            const parsed = parseVideoUrl(rev.videoUrl);
            const videoSrc = rev.id && rev.videoUrl?.startsWith('data:video/')
              ? `/api/video-reviews/${rev.id}/video`
              : parsed.src;

            // Localized Author Name and Quote
            const authorName = isEn
              ? rev.authorNameEn || (rev.authorHandle ? rev.authorHandle.replace(/^@/, '') : rev.authorName)
              : rev.authorName;

            const quote = isEn && rev.quoteEn ? rev.quoteEn : rev.quoteAr;

            const badgeText = rev.badgeText
              ? isEn
                ? rev.badgeText === 'تجربة موثقة'
                  ? 'VERIFIED'
                  : rev.badgeText
                : rev.badgeText
              : isEn
              ? 'REAL REVIEW'
              : 'تجربة موثقة';

            return (
              <div
                key={rev.id || idx}
                onClick={() => handleCardClick(idx)}
                className={`group relative flex-shrink-0 w-[240px] sm:w-[280px] lg:w-[300px] h-[420px] sm:h-[490px] lg:h-[530px] rounded-[24px] sm:rounded-[30px] overflow-hidden bg-black border-2 transition-all duration-300 shadow-xl cursor-pointer snap-start flex flex-col justify-between p-4 sm:p-5 select-none ${
                  isPlayingThis
                    ? 'border-[#C49A45] shadow-[0_0_25px_rgba(196,154,69,0.35)] ring-2 ring-[#C49A45]/40'
                    : 'border-[#1E1E1E] hover:border-[#C49A45]/70'
                }`}
              >
                {/* 1. Background Poster Image (always mounted behind video) */}
                <div className="absolute inset-0 z-0">
                  <Image
                    src={rev.posterImage}
                    alt={authorName}
                    fill
                    className={`object-cover object-center transition-transform duration-700 ${
                      !isPlayingThis ? 'group-hover:scale-105' : ''
                    }`}
                    sizes="320px"
                  />
                  {/* Subtle gradient overlays */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/60 transition-opacity duration-300 ${
                      isPlayingThis ? 'from-black/95 via-transparent to-black/70' : 'group-hover:from-black/95'
                    }`}
                  />
                </div>

                {/* 2. Inline Video Player Layer (active when user clicked this card) */}
                {isPlayingThis && (
                  <div className="absolute inset-0 z-10 bg-black">
                    {parsed.type === 'youtube' ? (
                      <iframe
                        src={parsed.src}
                        className="w-full h-full object-cover"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : parsed.type === 'instagram' ? (
                      <iframe src={parsed.src} className="w-full h-full" allowFullScreen />
                    ) : parsed.type === 'vimeo' ? (
                      <iframe
                        src={parsed.src}
                        className="w-full h-full"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                        }}
                        src={videoSrc}
                        autoPlay
                        playsInline
                        loop
                        muted={isMuted}
                        onPlay={() => setIsVideoPlaying(true)}
                        onPause={() => setIsVideoPlaying(false)}
                        className="w-full h-full object-cover bg-black"
                      />
                    )}
                  </div>
                )}

                {/* 3. Top Story Bar inside Card */}
                <div className="relative z-20 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-bold text-[#DFC27A]">
                      <span
                        className={`w-1.5 h-1.5 rounded-full bg-[#C49A45] ${
                          isPlayingThis ? 'animate-ping' : 'animate-pulse'
                        }`}
                      />
                      <span>
                        {isPlayingThis
                          ? t('جاري المشاهدة', 'PLAYING')
                          : badgeText}
                      </span>
                    </span>
                  </div>

                  {/* When playing: Sound Toggle & Stop/Reset Button */}
                  {isPlayingThis ? (
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="w-8 h-8 rounded-full bg-black/75 hover:bg-[#C49A45] text-white hover:text-black border border-white/20 flex items-center justify-center transition-all shadow-md cursor-pointer"
                        title={isMuted ? (isEn ? 'Unmute' : 'تشغيل الصوت') : (isEn ? 'Mute' : 'كتم الصوت')}
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5 text-amber-300" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-white" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stopAndReset();
                        }}
                        className="w-8 h-8 rounded-full bg-black/75 hover:bg-red-600 text-white border border-white/20 flex items-center justify-center transition-all shadow-md cursor-pointer"
                        title={isEn ? 'Close & Reset' : 'إيقاف الفيديو والرجوع للبداية'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    rev.authorHandle && (
                      <span className="text-[11px] font-semibold text-white/90 drop-shadow" dir="ltr">
                        {rev.authorHandle}
                      </span>
                    )
                  )}
                </div>

                {/* 4. Center Play Indicator Button (Shown when not playing, or flash on play/pause) */}
                {!isPlayingThis ? (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
                    <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-tr from-[#C49A45] via-[#DFC27A] to-[#C49A45] text-black flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300">
                      <Play className="w-7 h-7 fill-black ml-0.5 text-black" />
                    </div>
                  </div>
                ) : (
                  (!isVideoPlaying || showPlayIcon) && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none transition-all duration-200">
                      <div className="w-16 h-16 rounded-full bg-black/70 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-2xl">
                        {isVideoPlaying ? (
                          <Pause className="w-7 h-7 text-white" />
                        ) : (
                          <Play className="w-7 h-7 fill-white text-white ml-1" />
                        )}
                      </div>
                    </div>
                  )
                )}

                {/* 5. Floating Unmute Hint Banner when card is playing muted */}
                {isPlayingThis && isMuted && (
                  <div
                    className="absolute top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-auto"
                    onClick={toggleMute}
                  >
                    <button
                      type="button"
                      className="px-3 py-1 rounded-full bg-black/85 backdrop-blur-md border border-[#DFC27A]/70 text-white text-[10px] font-bold flex items-center gap-1.5 shadow-xl hover:bg-black transition-all cursor-pointer animate-pulse whitespace-nowrap"
                    >
                      <VolumeX className="w-3 h-3 text-[#DFC27A]" />
                      <span>{isEn ? 'Tap to unmute 🔊' : 'انقر لتشغيل الصوت 🔊'}</span>
                    </button>
                  </div>
                )}

                {/* 6. Bottom Row: Rating + Quote + Author Name + Platform */}
                <div className="relative z-20 space-y-1.5 pt-2">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-[10px] text-white/80 font-bold mx-1">5.0</span>
                  </div>

                  <p className="text-xs text-white/95 font-medium line-clamp-2 leading-relaxed drop-shadow">
                    &ldquo;{quote}&rdquo;
                  </p>

                  <div className="flex items-center justify-between pt-1 border-t border-white/10">
                    <h4 className="text-xs sm:text-sm font-black text-white drop-shadow-md">
                      {authorName}
                    </h4>
                    <span className="text-[10px] font-black tracking-wider text-[#DFC27A] uppercase bg-black/50 px-2 py-0.5 rounded-md border border-[#DFC27A]/30">
                      {rev.platform || 'REELS'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
