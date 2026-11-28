'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Compass,
  Sparkles,
  Edit2,
  ArrowRight,
  ExternalLink,
  Save,
  Languages,
  CheckCircle,
  AlertCircle,
  Eye,
  Loader2,
  Package,
} from 'lucide-react';
import MediaUploader from '@/components/admin/MediaUploader';
import { autoTranslateBatch } from '@/lib/translate';
import { GenderSectionData } from '@/lib/genderSections';

export default function AdminGenderSectionsPage() {
  const [sections, setSections] = useState<GenderSectionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSection, setEditingSection] = useState<GenderSectionData | null>(null);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [formData, setFormData] = useState({
    titleAr: '',
    titleEn: '',
    descAr: '',
    descEn: '',
    badgeAr: '',
    badgeEn: '',
    image: '',
  });

  const fetchSections = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/gender-sections');
      const data = await res.json();
      if (data.sections) {
        setSections(data.sections);
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'فشل في تحميل بيانات الأقسام');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleStartEdit = (sec: GenderSectionData) => {
    setEditingSection(sec);
    setFormData({
      titleAr: sec.titleAr || '',
      titleEn: sec.titleEn || '',
      descAr: sec.descAr || '',
      descEn: sec.descEn || '',
      badgeAr: sec.badgeAr || '',
      badgeEn: sec.badgeEn || '',
      image: sec.image || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingSection(null);
  };

  const handleSave = async (translateFirst = false) => {
    if (!editingSection) return;

    if (!formData.titleAr.trim()) {
      showToast('error', 'يرجى كتابة اسم القسم بالعربية');
      return;
    }

    let finalData = { ...formData };

    if (translateFirst) {
      setTranslating(true);
      try {
        const toTranslate: Record<string, string> = {};
        if (finalData.titleAr) toTranslate.titleEn = finalData.titleAr;
        if (finalData.descAr) toTranslate.descEn = finalData.descAr;
        if (finalData.badgeAr) toTranslate.badgeEn = finalData.badgeAr;

        const translated = await autoTranslateBatch(toTranslate);
        finalData = {
          ...finalData,
          titleEn: translated.titleEn || finalData.titleEn || finalData.titleAr,
          descEn: translated.descEn || finalData.descEn || finalData.descAr,
          badgeEn: translated.badgeEn || finalData.badgeEn || finalData.badgeAr,
        };
        setFormData(finalData);
      } catch (err) {
        console.warn('Auto translate error:', err);
      } finally {
        setTranslating(false);
      }
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/gender-sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gender: editingSection.gender,
          ...finalData,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل في حفظ التعديلات');
      }

      showToast('success', 'تم حفظ وتحديث بيانات القسم بنجاح');
      setEditingSection(null);
      await fetchSections();
    } catch (err: any) {
      showToast('error', err.message || 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl border text-sm font-bold transition-all animate-bounce ${
            toast.type === 'success'
              ? 'bg-[#171717] text-[#DFC27A] border-[#DFC27A]/40'
              : 'bg-red-950 text-red-200 border-red-500/40'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-[#DFC27A]" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#DFC27A]/20">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DFC27A]/15 border border-[#DFC27A]/30 text-xs font-bold text-[#98702B] mb-2">
            <Compass className="w-3.5 h-3.5 text-[#C49A45]" />
            <span>تصنيفات العطور الجنسية</span>
          </div>
          <h1 className="text-2xl font-black text-[#171717]">
            إدارة وتعديل أقسام العطور الرئيسية (Him / Her / Unisex)
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#98702B] animate-spin" />
          <p className="text-xs font-bold text-neutral-500">جاري تحميل بيانات الأقسام...</p>
        </div>
      ) : editingSection ? (
        /* Edit Form View */
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFC27A]/40 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="w-9 h-9 rounded-xl bg-[#FAF8F5] hover:bg-neutral-100 border border-[#DFC27A]/30 flex items-center justify-center text-[#171717] transition-colors"
                title="رجوع"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <div>
                <span className="text-xs font-bold text-[#98702B] uppercase">تعديل بيانات القسم</span>
                <h2 className="text-xl font-black text-[#171717]">
                  {editingSection.titleAr} ({editingSection.gender})
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={saving || translating}
                className="gold-button px-4 py-2 rounded-xl text-xs font-black text-black shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                {translating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Languages className="w-3.5 h-3.5" />
                )}
                <span>ترجمة وحفظ</span>
              </button>
              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={saving || translating}
                className="px-4 py-2 rounded-xl bg-[#171717] hover:bg-black text-white text-xs font-bold shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5 text-[#DFC27A]" />
                )}
                <span>حفظ التعديلات</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Fields (2 Cols) */}
            <div className="lg:col-span-2 space-y-5">
              {/* Image Uploader */}
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#DFC27A]/25">
                <MediaUploader
                  label="صورة أو بانر خلفية القسم"
                  value={formData.image}
                  onChange={(url) => setFormData((prev) => ({ ...prev, image: url }))}
                  folder="gender-sections"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              {/* Title Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                    اسم القسم (بالعربية) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.titleAr}
                    onChange={(e) => setFormData((prev) => ({ ...prev, titleAr: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC27A]/40 bg-[#FAF8F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#DFC27A]/30 text-black"
                    placeholder="مثال: عطور رجالية فاخرة – For Him"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                    اسم القسم (بالإنجليزية)
                  </label>
                  <input
                    type="text"
                    value={formData.titleEn}
                    onChange={(e) => setFormData((prev) => ({ ...prev, titleEn: e.target.value }))}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC27A]/40 bg-[#FAF8F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#DFC27A]/30 text-black"
                    placeholder="Men's Royal Fragrances – For Him"
                  />
                </div>
              </div>

              {/* Badge Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                    الشارة الترويجية (بالعربية)
                  </label>
                  <input
                    type="text"
                    value={formData.badgeAr}
                    onChange={(e) => setFormData((prev) => ({ ...prev, badgeAr: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC27A]/40 bg-[#FAF8F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#DFC27A]/30 text-black"
                    placeholder="مثال: مجموعة الرجال"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                    الشارة الترويجية (بالإنجليزية)
                  </label>
                  <input
                    type="text"
                    value={formData.badgeEn}
                    onChange={(e) => setFormData((prev) => ({ ...prev, badgeEn: e.target.value }))}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC27A]/40 bg-[#FAF8F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#DFC27A]/30 text-black"
                    placeholder="Gentlemen's Edition"
                  />
                </div>
              </div>

              {/* Description Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                    وصف وفلسفة القسم (بالعربية)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.descAr}
                    onChange={(e) => setFormData((prev) => ({ ...prev, descAr: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC27A]/40 bg-[#FAF8F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#DFC27A]/30 text-black"
                    placeholder="أدخل وصفاً تفصيلياً يوضح روح ونفحات هذا القسم..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                    وصف وفلسفة القسم (بالإنجليزية)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.descEn}
                    onChange={(e) => setFormData((prev) => ({ ...prev, descEn: e.target.value }))}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC27A]/40 bg-[#FAF8F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#DFC27A]/30 text-black"
                    placeholder="Enter section description and essence in English..."
                  />
                </div>
              </div>
            </div>

            {/* Live Preview Card (1 Col) */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-neutral-500 block">معاينة مباشرة للبطاقة</span>
              <div className="bg-[#FAF8F5] rounded-3xl p-5 border border-[#DFC27A]/40 space-y-4 shadow-sm">
                <div className="relative h-44 rounded-2xl overflow-hidden bg-white border border-[#DFC27A]/30 shadow-inner">
                  {formData.image ? (
                    <Image
                      src={formData.image}
                      alt={formData.titleAr || 'صورة القسم'}
                      fill
                      className="object-cover"
                      unoptimized={Boolean(formData.image?.startsWith('data:'))}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 gap-1 text-xs">
                      <Compass className="w-8 h-8 text-[#DFC27A]" />
                      <span>لا توجد صورة مخصصة</span>
                    </div>
                  )}
                  {formData.badgeAr && (
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-[#DFC27A]/40 text-[10px] font-bold text-[#DFC27A]">
                      {formData.badgeAr}
                    </span>
                  )}
                  {formData.badgeEn && (
                    <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-[#DFC27A]/40 text-[10px] font-black text-[#98702B]">
                      {formData.badgeEn}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-black text-[#171717]">
                    {formData.titleAr || 'اسم القسم'}
                  </h3>
                  {formData.titleEn && (
                    <p className="text-[11px] font-bold text-[#98702B] uppercase mt-0.5">
                      {formData.titleEn}
                    </p>
                  )}
                  <p className="text-xs text-neutral-600 mt-2 leading-relaxed line-clamp-3">
                    {formData.descAr || 'وصف القسم وفلسفة عطوره...'}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#DFC27A]/30 flex items-center justify-between text-xs">
                  <span className="text-neutral-600 font-bold">المنتجات المرتبطة:</span>
                  <span className="text-sm font-black text-black">
                    {editingSection.count || 0} منتج
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Sections List Grid */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sections.map((sec) => (
            <div
              key={sec.gender}
              className="bg-white rounded-3xl p-6 border border-[#DFC27A]/40 space-y-4 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="space-y-4">
                {/* Cover Image */}
                <div className="relative h-48 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#DFC27A]/30 shadow-inner group">
                  {sec.image ? (
                    <Image
                      src={sec.image}
                      alt={sec.titleAr}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      unoptimized={Boolean(sec.image?.startsWith('data:'))}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 gap-1 text-xs">
                      <Compass className="w-8 h-8 text-[#DFC27A]" />
                      <span>صورة افتراضية</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-[#DFC27A]/40 text-[10px] font-bold text-[#DFC27A]">
                      {sec.badgeAr || sec.gender}
                    </span>
                  </div>

                  <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#DFC27A]/40 text-[10px] font-black text-[#98702B]">
                    {sec.badgeEn || sec.titleEn}
                  </span>
                </div>

                {/* Info */}
                <div>
                  <h3 className="text-lg font-black text-[#171717]">{sec.titleAr}</h3>
                  <p className="text-[11px] font-bold text-[#98702B] uppercase mt-0.5">
                    {sec.titleEn}
                  </p>
                  <p className="text-xs text-neutral-600 mt-2 leading-relaxed line-clamp-3">
                    {sec.descAr}
                  </p>
                </div>

                {/* Associated Products Count */}
                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFC27A]/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-neutral-600 font-bold">
                    <Package className="w-4 h-4 text-[#98702B]" />
                    <span>العطور المرتبطة:</span>
                  </div>
                  <span className="text-base font-black text-black">{sec.count} منتجات</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleStartEdit(sec)}
                  className="w-full py-2.5 rounded-xl gold-button text-xs font-black text-black flex items-center justify-center gap-1.5 shadow-sm hover:brightness-105 transition-all"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>تعديل الاسم والصورة والبيانات</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/dbadminrawaei/products?gender=${sec.gender}`}
                    className="py-2 rounded-xl bg-[#FAF8F5] hover:bg-neutral-100 border border-neutral-300 text-[11px] font-bold text-neutral-800 text-center transition-colors"
                  >
                    منتجات القسم
                  </Link>
                  <Link
                    href={sec.link}
                    target="_blank"
                    className="py-2 rounded-xl bg-[#FAF8F5] hover:bg-neutral-100 border border-neutral-300 text-[11px] font-bold text-neutral-800 flex items-center justify-center gap-1 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3 text-[#98702B]" />
                    <span>معاينة بالمتجر</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
