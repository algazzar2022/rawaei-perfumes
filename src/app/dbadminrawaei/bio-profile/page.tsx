'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Check,
  Copy,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Star,
  Eye,
  EyeOff,
  Wand2,
  BadgeCheck,
  Link2,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import MediaUploader from '@/components/admin/MediaUploader';
import PlatformIcon from '@/components/bio/PlatformIcon';
import {
  BioProfileConfig,
  BioSocialLink,
  DEFAULT_BIO_PROFILE,
  PLATFORM_META,
  SocialPlatformKey,
  detectPlatformFromInput,
} from '@/lib/bio-profile';
import { autoTranslateBatch } from '@/lib/translate';

const QUICK_PLATFORMS: SocialPlatformKey[] = [
  'facebook',
  'whatsapp',
  'instagram',
  'tiktok',
  'x',
  'website',
  'phone',
  'snapchat',
  'youtube',
  'telegram',
  'location',
];

export default function AdminBioProfilePage() {
  const [profile, setProfile] = useState<BioProfileConfig>(DEFAULT_BIO_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [origin, setOrigin] = useState('');

  // Quick Add Link state
  const [selectedQuickPlatform, setSelectedQuickPlatform] = useState<SocialPlatformKey | 'auto'>('auto');
  const [newLinkInput, setNewLinkInput] = useState('');
  const [openIconEditorId, setOpenIconEditorId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/bio-profile', { cache: 'no-store' });
        const data = await res.json();
        if (data.profile) {
          setProfile(data.profile);
        }
      } catch (err) {
        console.error('Failed to load bio profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Live auto-detection preview while typing/pasting URL
  const detectedPreview = useMemo(() => {
    if (!newLinkInput.trim()) return null;
    return detectPlatformFromInput(
      newLinkInput,
      selectedQuickPlatform === 'auto' ? undefined : selectedQuickPlatform
    );
  }, [newLinkInput, selectedQuickPlatform]);

  const handleAddLink = () => {
    if (!newLinkInput.trim()) {
      showToast('error', 'يرجى لصق الرابط أو كتابة رقم الهاتف أولاً');
      return;
    }

    const detected = detectPlatformFromInput(
      newLinkInput,
      selectedQuickPlatform === 'auto' ? undefined : selectedQuickPlatform
    );

    const newEntry: BioSocialLink = {
      id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      platform: detected.platform,
      url: detected.url,
      username: detected.username,
      titleAr: detected.titleAr,
      titleEn: detected.titleEn,
      isActive: true,
      isFeatured: false,
      sortOrder: profile.links.length,
    };

    setProfile((prev) => ({
      ...prev,
      links: [...prev.links, newEntry],
    }));
    setNewLinkInput('');
    setSelectedQuickPlatform('auto');
    showToast('success', `تمت إضافة (${PLATFORM_META[detected.platform].labelAr}) تلقائياً!`);
  };

  const handleAddManualLink = () => {
    const platform: SocialPlatformKey =
      selectedQuickPlatform === 'auto' ? 'website' : selectedQuickPlatform;
    const meta = PLATFORM_META[platform];
    const id = `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const newEntry: BioSocialLink = {
      id,
      platform,
      customIcon: '',
      url: newLinkInput.trim() || 'https://',
      username: '',
      titleAr: meta.defaultTitleAr,
      titleEn: meta.defaultTitleEn,
      isActive: true,
      isFeatured: false,
      sortOrder: profile.links.length,
    };

    setProfile((prev) => ({
      ...prev,
      links: [...prev.links, newEntry],
    }));
    setNewLinkInput('');
    setOpenIconEditorId(id);
    showToast('success', 'تم إضافة زر جديد — يمكنك الآن اختيار أو رفع الأيقونة وتعديل النص والرابط.');
  };

  const handleUpdateLink = (id: string, patch: Partial<BioSocialLink>) => {
    setProfile((prev) => ({
      ...prev,
      links: prev.links.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...patch };
        // If URL changed directly, auto-update platform/username if user pasted a new platform link
        if (patch.url !== undefined && patch.url.trim()) {
          const detected = detectPlatformFromInput(patch.url);
          if (detected.platform !== item.platform && patch.platform === undefined) {
            updated.platform = detected.platform;
            updated.username = detected.username;
            updated.titleAr = detected.titleAr;
            updated.titleEn = detected.titleEn;
          }
        }
        return updated;
      }),
    }));
  };

  const handleDeleteLink = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id).map((l, idx) => ({ ...l, sortOrder: idx })),
    }));
  };

  const handleMoveLink = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= profile.links.length) return;
    const copy = [...profile.links];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setProfile((prev) => ({
      ...prev,
      links: copy.map((l, idx) => ({ ...l, sortOrder: idx })),
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Auto-translate Arabic name/bio/titles to English if missing
      const toTranslate: Record<string, string> = {};
      if (profile.nameAr.trim() && !profile.nameEn.trim()) toTranslate.nameEn = profile.nameAr.trim();
      if (profile.bioAr.trim() && !profile.bioEn.trim()) toTranslate.bioEn = profile.bioAr.trim();

      profile.links.forEach((l, idx) => {
        if (l.titleAr.trim() && !l.titleEn.trim()) {
          toTranslate[`link_${idx}`] = l.titleAr.trim();
        }
      });

      let payloadToSave: BioProfileConfig = { ...profile };
      if (Object.keys(toTranslate).length > 0) {
        try {
          const translated = await autoTranslateBatch(toTranslate);
          if (translated.nameEn) payloadToSave.nameEn = translated.nameEn;
          if (translated.bioEn) payloadToSave.bioEn = translated.bioEn;
          payloadToSave.links = payloadToSave.links.map((l, idx) => ({
            ...l,
            titleEn: translated[`link_${idx}`] || l.titleEn || l.titleAr,
          }));
        } catch (e) {
          console.warn('Auto translation skipped:', e);
        }
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('rawaei_admin_token');
        if (token) headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/bio-profile', {
        method: 'PUT',
        headers,
        body: JSON.stringify(payloadToSave),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل الحفظ');
      }

      if (data.profile) setProfile(data.profile);
      showToast('success', 'تم حفظ ونشر صفحة البروفايل والروابط بنجاح!');
    } catch (err: any) {
      showToast('error', err.message || 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const publicUrl = origin ? `${origin}/links` : '/links';

  const handleCopyPublicUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {}
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-neutral-500 font-bold text-sm">
        جاري تحميل إعدادات صفحة البروفايل والروابط...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl border text-xs font-black flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-4 ${
            toast.type === 'success'
              ? 'bg-emerald-950 text-emerald-100 border-emerald-500/40'
              : 'bg-rose-950 text-rose-100 border-rose-500/40'
          }`}
        >
          {toast.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-400" />
          ) : (
            <Sparkles className="w-4 h-4 text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header & Direct Link Card */}
      <div className="bg-white rounded-3xl border border-[#DFC27A]/40 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-[#DFC27A]/50 text-[#98702B] text-[11px] font-black mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#C49A45]" />
              <span>صفحة مستقلة بدون هيدر أو فوتر</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-black">
              صفحة البروفايل والروابط (Bio Profile)
            </h1>
            <p className="text-xs text-neutral-600 font-bold mt-1">
              صفحة احترافية منفصلة لا تُفتح إلا بالرابط المباشر، تعرض غلافك وبروفايلك وكافة منصات السوشيال ميديا والمبيعات تلقائياً.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="gold-button px-6 py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-md disabled:opacity-60 shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'جاري الحفظ والنشر...' : 'حفظ ونشر التعديلات'}</span>
          </button>
        </div>

        {/* Shareable Direct URL Bar */}
        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFC27A]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#C49A45]/15 border border-[#C49A45]/30 flex items-center justify-center text-[#98702B] shrink-0">
              <Link2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-black text-neutral-500 block">
                الرابط المباشر لصفحة البروفايل (شاركه في البايو والواتساب والكروت):
              </span>
              <span className="text-xs sm:text-sm font-black text-[#98702B] truncate block" dir="ltr">
                {publicUrl}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyPublicUrl}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#DFC27A]/60 hover:border-[#C49A45] text-xs font-black text-black flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">تم النسخ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#98702B]" />
                  <span>نسخ الرابط</span>
                </>
              )}
            </button>

            <a
              href="/links"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-[#171717] hover:bg-black text-white text-xs font-black flex items-center gap-1.5 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#DFC27A]" />
              <span>فتح الصفحة</span>
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 1: COVER, AVATAR & IDENTITY */}
      <div className="bg-white rounded-3xl border border-[#DFC27A]/40 p-5 sm:p-6 shadow-sm space-y-5">
        <h2 className="text-base font-black text-black flex items-center gap-2 pb-3 border-b border-[#DFC27A]/25">
          <span>🖼️</span>
          <span>1. صورة الغلاف، البروفايل، والهوية</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <MediaUploader
            label="صورة الغلاف (Cover Photo)"
            value={profile.coverImage}
            onChange={(url) => setProfile({ ...profile, coverImage: url })}
            acceptType="image"
            folder="bio-profile"
            placeholder="ارفع صورة غلاف فاخرة..."
          />

          <MediaUploader
            label="صورة البروفايل / اللوجو (Profile Avatar)"
            value={profile.avatarImage}
            onChange={(url) => setProfile({ ...profile, avatarImage: url })}
            acceptType="image"
            folder="bio-profile"
            placeholder="ارفع صورة البروفايل أو اللوجو..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black text-black block">اسم البراند بالعربية *</label>
            <input
              type="text"
              value={profile.nameAr}
              onChange={(e) => setProfile({ ...profile, nameAr: e.target.value })}
              placeholder="روائع للعطور الملكية"
              className="w-full bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-xl px-3.5 py-2.5 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-black block">الاسم بالإنجليزية (تلقائي إذا تُرك فارغاً)</label>
            <input
              type="text"
              dir="ltr"
              value={profile.nameEn}
              onChange={(e) => setProfile({ ...profile, nameEn: e.target.value })}
              placeholder="RAWAEI PERFUMES"
              className="w-full bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-xl px-3.5 py-2.5 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-black block">اسم المستخدم العام (@Handle)</label>
            <input
              type="text"
              dir="ltr"
              value={profile.handle}
              onChange={(e) => setProfile({ ...profile, handle: e.target.value })}
              placeholder="@rawaeiperfumes"
              className="w-full bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-xl px-3.5 py-2.5 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45] focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black text-black block">النبذة التعريفية (Bio بالعربية)</label>
            <textarea
              rows={2}
              value={profile.bioAr}
              onChange={(e) => setProfile({ ...profile, bioAr: e.target.value })}
              placeholder="الفخامة في كل قطرة عطر..."
              className="w-full bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-xl p-3 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-black block">النبذة بالإنجليزية (Bio EN)</label>
            <textarea
              rows={2}
              dir="ltr"
              value={profile.bioEn}
              onChange={(e) => setProfile({ ...profile, bioEn: e.target.value })}
              placeholder="Luxury in every drop..."
              className="w-full bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-xl p-3 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45] focus:bg-white"
            />
          </div>
        </div>

        {/* Theme & Verified Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#DFC27A]/20">
          <div className="space-y-1.5">
            <span className="text-xs font-black text-black block">ثيم وتصميم الصفحة:</span>
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => setProfile({ ...profile, theme: 'obsidian-gold' })}
                className={`px-4 py-2 rounded-xl border text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                  profile.theme === 'obsidian-gold'
                    ? 'bg-[#12100E] text-[#DFC27A] border-[#C49A45] shadow-md'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-[#C49A45]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-[#0A0908] to-[#C49A45] border border-[#DFC27A]" />
                <span>الأسود الملكي والذهب الفاخر (مُوصى به)</span>
              </button>

              <button
                type="button"
                onClick={() => setProfile({ ...profile, theme: 'ivory-gold' })}
                className={`px-4 py-2 rounded-xl border text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                  profile.theme === 'ivory-gold'
                    ? 'bg-[#F8F5EF] text-[#98702B] border-[#C49A45] shadow-md'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-[#C49A45]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-[#F8F5EF] to-[#C49A45] border border-[#C49A45]" />
                <span>العاجي الذهبي المشرق</span>
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#DFC27A]/40 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={profile.isVerified}
              onChange={(e) => setProfile({ ...profile, isVerified: e.target.checked })}
              className="w-4 h-4 accent-[#C49A45]"
            />
            <BadgeCheck className="w-4 h-4 text-[#C49A45]" />
            <span className="text-xs font-black text-black">إظهار علامة التوثيق الذهبية</span>
          </label>
        </div>
      </div>

      {/* SECTION 2: SMART AUTO-DETECT LINK ADDER */}
      <div className="bg-gradient-to-br from-[#FAF6EE] to-white rounded-3xl border-2 border-[#C49A45]/40 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#C49A45] text-white flex items-center justify-center shadow-sm">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-black">
              2. إضافة منصة أو زر تواصل ذكي (تعرّف تلقائي على اللوجو واسم المستخدم)
            </h2>
            <p className="text-[11px] font-bold text-neutral-600">
              فقط الصق رابط فيسبوك أو تيك توك أو إكس أو واتساب أو رقم المبيعات، وسيظهر اللوجو واسم المستخدم وجملة "تابعنا على..." تلقائياً!
            </p>
          </div>
        </div>

        {/* Quick Platform Selector Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedQuickPlatform('auto')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
              selectedQuickPlatform === 'auto'
                ? 'bg-[#C49A45] text-white border-[#C49A45] shadow-xs'
                : 'bg-white text-neutral-700 border-[#DFC27A]/40 hover:border-[#C49A45]'
            }`}
          >
            ✨ تعرّف تلقائي
          </button>

          {QUICK_PLATFORMS.map((pKey) => {
            const meta = PLATFORM_META[pKey];
            const active = selectedQuickPlatform === pKey;
            return (
              <button
                key={pKey}
                type="button"
                onClick={() => setSelectedQuickPlatform(pKey)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-[#DFC27A] border-[#171717]'
                    : 'bg-white text-neutral-700 border-[#DFC27A]/35 hover:border-[#C49A45]'
                }`}
              >
                <PlatformIcon platform={pKey} className="w-3.5 h-3.5" />
                <span>{meta.labelAr}</span>
              </button>
            );
          })}
        </div>

        {/* Input Row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            dir="ltr"
            value={newLinkInput}
            onChange={(e) => setNewLinkInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddLink();
              }
            }}
            placeholder={
              selectedQuickPlatform === 'auto'
                ? 'https://www.facebook.com/rawaeiperfumes أو 01000000000'
                : PLATFORM_META[selectedQuickPlatform].placeholder
            }
            className="flex-1 bg-white border border-[#C49A45]/45 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold text-black placeholder-neutral-400 focus:outline-none focus:border-[#C49A45] focus:ring-2 focus:ring-[#C49A45]/20"
          />
          <button
            type="button"
            onClick={handleAddLink}
            className="gold-button px-5 py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة للقائمة</span>
          </button>
          <button
            type="button"
            onClick={handleAddManualLink}
            className="px-4 py-3 rounded-xl bg-white border border-[#C49A45]/60 hover:bg-[#FAF6EE] text-[#98702B] text-xs font-black flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-all"
          >
            <ImageIcon className="w-4 h-4" />
            <span>إضافة زر يدوي</span>
          </button>
        </div>

        {/* Instant Live Detection Preview */}
        {detectedPreview && (
          <div className="p-3.5 rounded-2xl bg-white border border-[#C49A45]/40 flex items-center gap-3 shadow-xs">
            <div
              className={`w-11 h-11 rounded-xl bg-gradient-to-br ${
                PLATFORM_META[detectedPreview.platform].gradientClass
              } flex items-center justify-center shrink-0 ${
                detectedPreview.platform === 'snapchat' ? 'text-black' : 'text-white'
              }`}
            >
              <PlatformIcon platform={detectedPreview.platform} className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black text-black">{detectedPreview.titleAr}</div>
              <div className="text-[11px] font-bold text-[#98702B] truncate" dir="ltr">
                {detectedPreview.username}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
              تم التعرف تلقائياً ✓
            </span>
          </div>
        )}
      </div>

      {/* SECTION 3: MANAGED LINKS LIST */}
      <div className="bg-white rounded-3xl border border-[#DFC27A]/40 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#DFC27A]/25">
          <h2 className="text-base font-black text-black flex items-center gap-2">
            <span>🔗</span>
            <span>3. الروابط والمنصات المعروضة ({profile.links.length})</span>
          </h2>
          <span className="text-[11px] font-bold text-neutral-500">
            يمكنك تعديل الجملة أو اسم المستخدم أو الترتيب بكل حرية
          </span>
        </div>

        {profile.links.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-[#FAF8F5] border border-dashed border-[#DFC27A] text-xs font-bold text-neutral-500">
            لا توجد روابط بعد — الصق أول رابط في الأعلى ليظهر تلقائياً!
          </div>
        ) : (
          <div className="space-y-3.5">
            {profile.links.map((link, idx) => {
              const meta = PLATFORM_META[link.platform] || PLATFORM_META.website;
              return (
                <div
                  key={link.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    link.isActive
                      ? 'bg-[#FAF8F5]/70 border-[#DFC27A]/45'
                      : 'bg-neutral-50 border-neutral-200 opacity-65'
                  }`}
                >
                  {/* Top Bar of Link Row */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setOpenIconEditorId(openIconEditorId === link.id ? null : link.id)}
                        title="اضغط لتغيير أو رفع أيقونة مخصصة"
                        className="relative group cursor-pointer shrink-0"
                      >
                        {link.customIcon ? (
                          <div className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl overflow-hidden shadow-xs">
                            <img src={link.customIcon} alt={link.titleAr} className="w-full h-full object-cover object-center block" />
                          </div>
                        ) : (
                          <div
                            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${meta.gradientClass} flex items-center justify-center shadow-xs ${
                              link.platform === 'snapchat' ? 'text-black' : 'text-white'
                            }`}
                          >
                            <PlatformIcon platform={link.platform} className="w-5 h-5" />
                          </div>
                        )}
                      </button>

                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={link.platform}
                          onChange={(e) => {
                            const nextPlatform = e.target.value as SocialPlatformKey;
                            handleUpdateLink(link.id, {
                              platform: nextPlatform,
                              customIcon: '',
                            });
                          }}
                          className="bg-white border border-[#DFC27A]/50 rounded-lg px-2.5 py-1.5 text-xs font-black text-black focus:outline-none focus:border-[#C49A45]"
                        >
                          {Object.values(PLATFORM_META).map((m) => (
                            <option key={m.key} value={m.key}>
                              {m.labelAr} ({m.labelEn})
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setOpenIconEditorId(openIconEditorId === link.id ? null : link.id)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-black border flex items-center gap-1.5 transition-all cursor-pointer ${
                            openIconEditorId === link.id
                              ? 'bg-[#171717] text-[#DFC27A] border-[#171717]'
                              : 'bg-white text-[#98702B] border-[#C49A45]/50 hover:bg-amber-50'
                          }`}
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>{openIconEditorId === link.id ? 'إغلاق محرر الأيقونة' : 'تعديل / رفع الأيقونة'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Row Controls: Featured, Visibility, Reorder, Delete */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateLink(link.id, { isFeatured: !link.isFeatured })}
                        title="تمييز هذا الزر بإطار ذهبي بارز"
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black border flex items-center gap-1 transition-all cursor-pointer ${
                          link.isFeatured
                            ? 'bg-amber-100 text-[#98702B] border-[#C49A45]'
                            : 'bg-white text-neutral-500 border-neutral-200 hover:border-[#C49A45]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${link.isFeatured ? 'fill-[#C49A45] text-[#C49A45]' : ''}`} />
                        <span>مميز</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateLink(link.id, { isActive: !link.isActive })}
                        title={link.isActive ? 'إخفاء الرابط' : 'إظهار الرابط'}
                        className="p-1.5 rounded-lg bg-white border border-neutral-200 hover:border-[#C49A45] text-neutral-700 cursor-pointer"
                      >
                        {link.isActive ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4 text-neutral-400" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveLink(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg bg-white border border-neutral-200 hover:border-[#C49A45] text-neutral-700 disabled:opacity-30 cursor-pointer"
                        title="نقل للأعلى"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveLink(idx, 'down')}
                        disabled={idx === profile.links.length - 1}
                        className="p-1.5 rounded-lg bg-white border border-neutral-200 hover:border-[#C49A45] text-neutral-700 disabled:opacity-30 cursor-pointer"
                        title="نقل للأسفل"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteLink(link.id)}
                        className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        title="حذف الرابط"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Manual Icon Editor (Upload Custom Icon OR Pick Built-in Icon) */}
                  {openIconEditorId === link.id && (
                    <div className="p-4 rounded-2xl bg-white border border-[#C49A45]/45 space-y-4">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-black text-black flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4 text-[#C49A45]" />
                          <span>تخصيص أيقونة هذا الزر (رفع صورة مخصصة أو اختيار أيقونة جاهزة):</span>
                        </span>
                        {link.customIcon && (
                          <button
                            type="button"
                            onClick={() => handleUpdateLink(link.id, { customIcon: '' })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-black hover:bg-rose-100 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>إزالة الصورة والعودة للأيقونة الافتراضية</span>
                          </button>
                        )}
                      </div>

                      {/* Custom Image Uploader */}
                      <MediaUploader
                        label="رفع أيقونة مخصصة من جهازك (PNG / SVG / JPG) أو لصق رابط صورة"
                        value={link.customIcon || ''}
                        onChange={(url) => handleUpdateLink(link.id, { customIcon: url })}
                        acceptType="image"
                        folder="bio-icons"
                        placeholder="https://... أو اضغط رفع صورة"
                      />

                      {/* Built-in Icons Visual Picker */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-black text-neutral-600 block">
                          أو اختر أيقونة جاهزة بضغطة واحدة (بدون تغيير النص):
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {Object.values(PLATFORM_META).map((m) => {
                            const isSelected = !link.customIcon && link.platform === m.key;
                            return (
                              <button
                                key={m.key}
                                type="button"
                                onClick={() =>
                                  handleUpdateLink(link.id, {
                                    platform: m.key,
                                    customIcon: '',
                                  })
                                }
                                title={m.labelAr}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#171717] text-[#DFC27A] border-[#C49A45] shadow-sm'
                                    : 'bg-[#FAF8F5] text-neutral-700 border-[#DFC27A]/35 hover:border-[#C49A45]'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-lg bg-gradient-to-br ${m.gradientClass} flex items-center justify-center ${
                                    m.key === 'snapchat' ? 'text-black' : 'text-white'
                                  }`}
                                >
                                  <PlatformIcon platform={m.key} className="w-3.5 h-3.5" />
                                </span>
                                <span>{m.labelAr}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Editable Fields Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-neutral-500 block">الرابط / الرقم</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={link.url}
                        onChange={(e) => handleUpdateLink(link.id, { url: e.target.value })}
                        className="w-full bg-white border border-[#DFC27A]/40 rounded-xl px-3 py-2 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-neutral-500 block">الجملة بالعربية (الظاهرة في الزر)</label>
                      <input
                        type="text"
                        value={link.titleAr}
                        onChange={(e) => handleUpdateLink(link.id, { titleAr: e.target.value })}
                        className="w-full bg-white border border-[#DFC27A]/40 rounded-xl px-3 py-2 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-neutral-500 block">الجملة بالإنجليزية</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={link.titleEn}
                        onChange={(e) => handleUpdateLink(link.id, { titleEn: e.target.value })}
                        className="w-full bg-white border border-[#DFC27A]/40 rounded-xl px-3 py-2 text-xs font-bold text-black focus:outline-none focus:border-[#C49A45]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="gold-button px-8 py-3.5 rounded-2xl text-sm font-black flex items-center gap-2 shadow-lg disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'جاري الحفظ والنشر...' : 'حفظ ونشر صفحة البروفايل'}</span>
        </button>
      </div>
    </div>
  );
}
