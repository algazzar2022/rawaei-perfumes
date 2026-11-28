'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Save, Check, ExternalLink, Sparkles, Languages, Globe } from 'lucide-react';
import { autoTranslate } from '@/lib/translate';
import RichTextEditor from '@/components/admin/RichTextEditor';

export default function AdminPagesManager() {
  const [pages, setPages] = useState<any[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('about-us');
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Active Language Tab in Editor ('AR' | 'EN')
  const [activeLangTab, setActiveLangTab] = useState<'AR' | 'EN'>('AR');

  // Form State
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [contentAr, setContentAr] = useState('');
  const [contentEn, setContentEn] = useState('');

  const fetchPages = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('rawaei_admin_token') : null;
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch('/api/admin/pages', { headers });
      const data = await res.json();
      const list = data.pages || [];
      setPages(list);
      const current = list.find((p: any) => p.slug === selectedSlug) || list[0];
      if (current) {
        setSelectedSlug(current.slug);
        setTitleAr(current.titleAr || '');
        setTitleEn(current.titleEn || '');
        setContentAr(current.contentAr || '');
        setContentEn(current.contentEn || '');
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleSelectPage = (slug: string) => {
    setSelectedSlug(slug);
    const p = pages.find((item) => item.slug === slug);
    if (p) {
      setTitleAr(p.titleAr || '');
      setTitleEn(p.titleEn || '');
      setContentAr(p.contentAr || '');
      setContentEn(p.contentEn || '');
    }
  };

  // One-click helper to translate Arabic content into English
  const handleAutoTranslateToEn = async () => {
    if (!titleAr.trim() && !contentAr.trim()) {
      alert('يرجى كتابة العنوان أو المحتوى بالعربية أولاً');
      return;
    }

    setTranslating(true);
    try {
      if (titleAr.trim()) {
        const transTitle = await autoTranslate(titleAr.trim());
        if (transTitle) setTitleEn(transTitle);
      }
      if (contentAr.trim()) {
        const transContent = await autoTranslate(contentAr.trim());
        if (transContent) setContentEn(transContent);
      }
      setActiveLangTab('EN');
      setMessage('تمت ترجمة المحتوى إلى الإنجليزية بنجاح! تم نقلك إلى تبويب الإنجليزية للمراجعة والتعديل. ✨');
      setTimeout(() => setMessage(null), 5000);
    } catch (err) {
      console.error('Translation error:', err);
      alert('تعذرت الترجمة التلقائية حالياً. يُرجى المحاولة مرة أخرى.');
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      let translatedTitleEn = titleEn.trim();
      let translatedContentEn = contentEn.trim();

      // If user is editing in Arabic tab, or English fields are missing, translate automatically
      if (activeLangTab === 'AR' || !translatedTitleEn || !translatedContentEn) {
        try {
          if (titleAr.trim()) {
            const transTitle = await autoTranslate(titleAr.trim());
            if (transTitle) {
              translatedTitleEn = transTitle;
              setTitleEn(transTitle);
            }
          }
          if (contentAr.trim()) {
            const transContent = await autoTranslate(contentAr.trim());
            if (transContent) {
              translatedContentEn = transContent;
              setContentEn(transContent);
            }
          }
        } catch (transErr) {
          console.warn('Page translation warning:', transErr);
        }
      }

      // Clean up any accidental heading paragraph nesting
      const cleanContentAr = contentAr
        .replace(/<h([1-6])>\s*<p>/gi, '<h$1>')
        .replace(/<\/p>\s*<\/h([1-6])>/gi, '</h$1>');
      const cleanContentEn = (translatedContentEn || cleanContentAr)
        .replace(/<h([1-6])>\s*<p>/gi, '<h$1>')
        .replace(/<\/p>\s*<\/h([1-6])>/gi, '</h$1>');

      const token = typeof window !== 'undefined' ? localStorage.getItem('rawaei_admin_token') : null;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/admin/pages', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          slug: selectedSlug,
          titleAr,
          titleEn: translatedTitleEn || titleAr,
          contentAr: cleanContentAr,
          contentEn: cleanContentEn,
          isActive: true,
        }),
      });

      const responseText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(responseText);
      } catch {
        // response text not JSON
      }

      if (!res.ok) {
        throw new Error(data.error || `فشل حفظ الصفحة (كود الخطأ: ${res.status})`);
      }

      setMessage('تم حفظ ونشر محتوى الصفحة باللغتين بنجاح! ✨');
      setTimeout(() => setMessage(null), 3500);
      fetchPages();
    } catch (err: any) {
      alert(err.message || 'خطأ أثناء حفظ الصفحة');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-black">إدارة صفحات الموقع الثابتة (CMS)</h1>
          <p className="text-xs text-neutral-600 font-semibold mt-1">
            تحكم كامل في محتوى الصفحات بالعربية والإنجليزية مع أدوات تنسيق مرئية وتوسيط وتكبير الخطوط
          </p>
        </div>

        <a
          href={`/page/${selectedSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl bg-white hover:bg-[#FAF8F5] border border-[#DFC27A]/40 text-xs font-bold text-black flex items-center gap-1.5 self-start sm:self-auto shadow-sm transition-colors cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#98702B]" />
          <span>معاينة الصفحة المباشرة في المتجر</span>
        </a>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-black flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Pages Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => handleSelectPage(p.slug)}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              selectedSlug === p.slug
                ? 'gold-button text-black shadow-sm'
                : 'bg-white border border-neutral-300 text-neutral-800 hover:bg-neutral-100'
            }`}
          >
            {p.titleAr || p.slug}
          </button>
        ))}
      </div>

      {/* Main Editor Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFC27A]/40 shadow-sm space-y-6"
      >
        {/* Language Tabs Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DFC27A]/30 pb-4">
          <div className="inline-flex p-1 bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveLangTab('AR')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                activeLangTab === 'AR'
                  ? 'bg-[#C49A45] text-black shadow-xs'
                  : 'text-neutral-700 hover:text-black'
              }`}
            >
              <span>🇸🇦 المحتوى العربي (Arabic)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveLangTab('EN')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                activeLangTab === 'EN'
                  ? 'bg-[#C49A45] text-black shadow-xs'
                  : 'text-neutral-700 hover:text-black'
              }`}
            >
              <span>🇬🇧 المحتوى الإنجليزي (English)</span>
            </button>
          </div>

          {/* Quick Auto-Translate to English Button */}
          <button
            type="button"
            onClick={handleAutoTranslateToEn}
            disabled={translating}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-[#98702B] hover:text-black border border-[#DFC27A]/50 text-xs font-black flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto disabled:opacity-50"
            title="ترجمة محتوى الصفحة الحالي إلى الإنجليزية وتعبئة تبويب الإنجليزية تلقائياً"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#98702B]" />
            <span>{translating ? 'جارٍ الترجمة... ✨' : 'ترجمة المحتوى العربي إلى الإنجليزية تلقائياً ✨'}</span>
          </button>
        </div>

        {/* 1. ARABIC CONTENT SECTION */}
        {activeLangTab === 'AR' && (
          <div className="space-y-5 text-xs">
            <div className="space-y-1.5">
              <label className="text-black font-black block">عنوان الصفحة بالعربية *</label>
              <input
                type="text"
                required
                placeholder="مثال: من نحن - قصة روائع للعطور"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-xl px-4 py-2.5 text-xs text-black font-bold placeholder-neutral-400 focus:outline-none focus:border-[#C49A45] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <RichTextEditor
                label="محتوى الصفحة بالعربية (تحكم كامل بدون أكواد)"
                value={contentAr}
                onChange={setContentAr}
                dir="rtl"
                placeholder="اكتب هنا محتوى الصفحة بالعربية... يمكنك استخدام التوسيط، الخط العريض، العناوين، والألوان بكل سهولة."
                minHeight="350px"
              />
            </div>
          </div>
        )}

        {/* 2. ENGLISH CONTENT SECTION */}
        {activeLangTab === 'EN' && (
          <div className="space-y-5 text-xs">
            <div className="space-y-1.5">
              <label className="text-black font-black block">Page Title in English</label>
              <input
                type="text"
                placeholder="e.g. About Us - RAWAEI Story"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#DFC27A]/40 rounded-xl px-4 py-2.5 text-xs text-black font-bold placeholder-neutral-400 focus:outline-none focus:border-[#C49A45] focus:bg-white"
                dir="ltr"
              />
              <p className="text-[10px] text-neutral-500 font-semibold">
                إذا تُركت فارغة، سيتم ترجمتها تلقائياً من العنوان العربي عند الحفظ
              </p>
            </div>

            <div className="space-y-1.5">
              <RichTextEditor
                label="Page Content in English"
                value={contentEn}
                onChange={setContentEn}
                dir="ltr"
                placeholder="Write English content here... You can use Bold, Center alignment, Headings, and Lists easily."
                minHeight="350px"
              />
              <p className="text-[10px] text-neutral-500 font-semibold">
                إذا تُرك المحتوى فارغاً، سيقوم النظام بترجمته تلقائياً من المحتوى العربي عند الحفظ
              </p>
            </div>
          </div>
        )}

        {/* Bottom Save Action */}
        <div className="pt-4 border-t border-[#DFC27A]/20 flex items-center justify-between gap-4">
          <span className="text-[11px] text-neutral-500 font-bold hidden sm:inline">
            يتم نشر التعديلات فوراً على المتجر بمجرد الحفظ
          </span>

          <button
            type="submit"
            disabled={saving}
            className="gold-button px-8 py-3 rounded-xl font-black text-black text-xs flex items-center gap-2 shadow-md hover:brightness-105 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-black" />
            <span>{saving ? 'جارٍ الترجمة والحفظ... ✨' : 'ترجمة وحفظ ونشر التعديلات'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
