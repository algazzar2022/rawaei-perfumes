'use client';

import React, { useRef, useEffect, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Minus,
  Quote,
  RemoveFormatting,
  Eye,
  Edit3,
  Code2,
  Sparkles,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  label?: string;
  placeholder?: string;
  dir?: 'rtl' | 'ltr';
  minHeight?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  label,
  placeholder = 'اكتب المحتوى هنا...',
  dir = 'rtl',
  minHeight = '320px',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'VISUAL' | 'PREVIEW' | 'HTML'>('VISUAL');
  const [isFocused, setIsFocused] = useState(false);

  // Synchronize external value with contentEditable innerHTML when it changes externally
  useEffect(() => {
    if (editorRef.current) {
      if (editorRef.current.innerHTML !== value && !isFocused) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [value, isFocused]);

  const executeCommand = (command: string, arg: string | undefined = undefined) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, arg);
    handleInput();
  };

  const handleInput = () => {
    if (editorRef.current) {
      let rawHtml = editorRef.current.innerHTML;
      // Clean up accidental nesting of <p> inside headings
      rawHtml = rawHtml
        .replace(/<h([1-6])>\s*<p>/gi, '<h$1>')
        .replace(/<\/p>\s*<\/h([1-6])>/gi, '</h$1>');
      onChange(rawHtml);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-black font-black text-xs block">{label}</label>
          <span className="text-[11px] text-neutral-500 font-semibold">
            محرر نصوص مرئي متقدم (بدون أكواد)
          </span>
        </div>
      )}

      <div className="rounded-2xl border border-[#DFC27A]/50 bg-white overflow-hidden shadow-sm transition-all focus-within:border-[#C49A45] focus-within:ring-2 focus-within:ring-[#C49A45]/20">
        {/* 1. TOP TOOLBAR */}
        <div className="bg-[#FAF8F5] border-b border-[#DFC27A]/30 p-2 sm:p-2.5 flex flex-wrap items-center justify-between gap-1.5 select-none text-xs">
          {/* Main Formatting Controls */}
          <div className="flex flex-wrap items-center gap-1">
            {/* Bold */}
            <button
              type="button"
              onClick={() => executeCommand('bold')}
              title="خط عريض (Bold)"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <Bold className="w-4 h-4 stroke-[2.5]" />
            </button>

            {/* Italic */}
            <button
              type="button"
              onClick={() => executeCommand('italic')}
              title="خط مائل (Italic)"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <Italic className="w-4 h-4 stroke-[2.5]" />
            </button>

            {/* Underline */}
            <button
              type="button"
              onClick={() => executeCommand('underline')}
              title="تسطير (Underline)"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <Underline className="w-4 h-4 stroke-[2.5]" />
            </button>

            {/* Strikethrough */}
            <button
              type="button"
              onClick={() => executeCommand('strikeThrough')}
              title="شطب النص (Strikethrough)"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <Strikethrough className="w-4 h-4 stroke-[2.5]" />
            </button>

            <span className="w-px h-5 bg-[#DFC27A]/40 mx-1" />

            {/* Alignment Controls */}
            <button
              type="button"
              onClick={() => executeCommand('justifyRight')}
              title="محاذاة لليمين"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <AlignRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => executeCommand('justifyCenter')}
              title="توسيط النص في المنتصف (Center)"
              className="p-1.5 rounded-lg bg-amber-50 hover:bg-[#C49A45] hover:text-black text-[#98702B] border border-[#DFC27A]/40 transition-all cursor-pointer font-bold"
            >
              <AlignCenter className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => executeCommand('justifyLeft')}
              title="محاذاة لليسار"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <AlignLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => executeCommand('justifyFull')}
              title="محاذاة متساوية للجانبين (Justify)"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <AlignJustify className="w-4 h-4" />
            </button>

            <span className="w-px h-5 bg-[#DFC27A]/40 mx-1" />

            {/* Headings */}
            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<h2>')}
              title="عنوان رئيسي كبير (Heading 2)"
              className="px-2 py-1 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors font-black text-xs cursor-pointer flex items-center gap-1"
            >
              <Heading2 className="w-4 h-4" />
              <span>عنوان رئيسي</span>
            </button>

            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<h3>')}
              title="عنوان فرعي (Heading 3)"
              className="px-2 py-1 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors font-black text-xs cursor-pointer flex items-center gap-1"
            >
              <Heading3 className="w-4 h-4" />
              <span>عنوان فرعي</span>
            </button>

            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<p>')}
              title="فقرة عادية (Paragraph)"
              className="px-2 py-1 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors font-bold text-xs cursor-pointer"
            >
              فقرة عادية
            </button>

            <span className="w-px h-5 bg-[#DFC27A]/40 mx-1" />

            {/* Lists */}
            <button
              type="button"
              onClick={() => executeCommand('insertUnorderedList')}
              title="قائمة نقطية"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <List className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => executeCommand('insertOrderedList')}
              title="قائمة رقمية"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <ListOrdered className="w-4 h-4" />
            </button>

            {/* Quote */}
            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<blockquote>')}
              title="اقتباس أو تمييز فخم"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <Quote className="w-4 h-4" />
            </button>

            {/* Horizontal Line */}
            <button
              type="button"
              onClick={() => executeCommand('insertHorizontalRule')}
              title="خط فاصل أفقي"
              className="p-1.5 rounded-lg hover:bg-[#C49A45]/20 text-black hover:text-[#98702B] transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            {/* Royal Gold Color */}
            <button
              type="button"
              onClick={() => executeCommand('foreColor', '#98702B')}
              title="تلوين النص باللون الذهبي الملكي"
              className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-[#C49A45] text-[#98702B] hover:text-black border border-[#DFC27A]/40 transition-colors font-black text-xs cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#98702B]" />
              <span>لون ذهبي</span>
            </button>

            {/* Remove Formatting */}
            <button
              type="button"
              onClick={() => executeCommand('removeFormat')}
              title="إزالة التنسيق وإرجاع النص لحالته الأصلية"
              className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-600 transition-colors cursor-pointer"
            >
              <RemoveFormatting className="w-4 h-4" />
            </button>
          </div>

          {/* View Mode Switcher (Visual vs Preview vs HTML) */}
          <div className="inline-flex p-0.5 bg-white border border-[#DFC27A]/40 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('VISUAL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'VISUAL'
                  ? 'bg-[#C49A45] text-black shadow-xs'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>المحرر المرئي</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('PREVIEW')}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'PREVIEW'
                  ? 'bg-[#C49A45] text-black shadow-xs'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>معاينة حية</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('HTML')}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'HTML'
                  ? 'bg-[#C49A45] text-black shadow-xs'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>HTML</span>
            </button>
          </div>
        </div>

        {/* 2. MAIN CONTENT AREA */}
        <div className="p-4 sm:p-6 bg-white min-h-[300px]">
          {/* Mode 1: Visual Editor (ContentEditable) */}
          <div
            className={viewMode === 'VISUAL' ? 'block' : 'hidden'}
          >
            <div
              ref={editorRef}
              contentEditable
              dir={dir}
              onInput={handleInput}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                setIsFocused(false);
                handleInput();
              }}
              style={{ minHeight }}
              data-placeholder={placeholder}
              className="rich-text-content outline-none text-neutral-800 text-sm sm:text-base leading-relaxed space-y-4 max-w-none font-cairo [&_h1]:text-2xl sm:[&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-black [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-black [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg sm:[&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-black [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:text-neutral-800 [&_p]:font-normal [&_p]:leading-relaxed [&_p]:my-2.5 [&_strong]:font-bold [&_strong]:text-black [&_b]:font-bold [&_b]:text-black [&_ul]:list-disc [&_ul]:pr-6 [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pr-6 [&_ol]:pl-6 [&_li]:my-1.5 [&_blockquote]:border-r-4 [&_blockquote]:border-[#C49A45] [&_blockquote]:pr-4 [&_blockquote]:my-4 [&_blockquote]:italic [&_blockquote]:bg-amber-50/50 [&_blockquote]:p-3.5 [&_blockquote]:rounded-l-xl focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-400 empty:before:pointer-events-none"
            />
          </div>

          {/* Mode 2: Live Store Preview */}
          {viewMode === 'PREVIEW' && (
            <div dir={dir} style={{ minHeight }} className="space-y-4">
              <div className="p-3 bg-amber-50/60 border border-[#DFC27A]/30 rounded-xl text-xs text-[#98702B] font-bold flex items-center gap-2">
                <Eye className="w-4 h-4" />
                <span>هكذا سيظهر المحتوى تماماً للعميل في واجهة المتجر:</span>
              </div>
              <div
                dangerouslySetInnerHTML={{ __html: value || '<p className="text-neutral-400">لا يوجد محتوى للمعاينة حتى الآن...</p>' }}
                className="rich-text-preview text-neutral-800 text-sm sm:text-base leading-relaxed space-y-4 max-w-none font-cairo [&_h1]:text-2xl sm:[&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-black [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-black [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg sm:[&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-black [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:text-neutral-800 [&_p]:font-normal [&_p]:leading-relaxed [&_p]:my-2.5 [&_strong]:font-bold [&_strong]:text-black [&_b]:font-bold [&_b]:text-black [&_ul]:list-disc [&_ul]:pr-6 [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pr-6 [&_ol]:pl-6 [&_li]:my-1.5 [&_blockquote]:border-r-4 [&_blockquote]:border-[#C49A45] [&_blockquote]:pr-4 [&_blockquote]:my-4 [&_blockquote]:italic [&_blockquote]:bg-amber-50/50 [&_blockquote]:p-3.5 [&_blockquote]:rounded-l-xl"
              />
            </div>
          )}

          {/* Mode 3: Raw HTML (For reference or custom code) */}
          {viewMode === 'HTML' && (
            <div style={{ minHeight }}>
              <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                rows={12}
                className="w-full bg-[#FAF8F5] border border-neutral-300 rounded-xl p-3 text-xs font-mono text-black focus:outline-none focus:border-[#C49A45] leading-relaxed"
                dir="ltr"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
