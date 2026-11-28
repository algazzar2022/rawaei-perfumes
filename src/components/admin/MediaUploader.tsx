'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { UploadCloud, CheckCircle, AlertCircle, X, Sparkles, Film, Image as ImageIcon, Loader2, Link2 } from 'lucide-react';
import { compressImage, formatBytes } from '@/lib/imageCompression';
import { compressVideo } from '@/lib/videoCompression';

interface MediaUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  acceptType?: 'image' | 'video' | 'any';
  folder?: string;
  placeholder?: string;
}

export default function MediaUploader({
  label,
  value,
  onChange,
  acceptType = 'image',
  folder = 'products',
  placeholder = 'https://...',
}: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [compressingVideo, setCompressingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [compressionInfo, setCompressionInfo] = useState<{
    original: string;
    compressed: string;
    saved: number;
  } | null>(null);
  const [manualMode, setManualMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    setCompressionInfo(null);

    try {
      let fileToUpload = file;

      const isVideoFile =
        acceptType === 'video' ||
        file.type.startsWith('video/') ||
        /\.(mp4|mov|webm|avi|mkv|m4v|3gp|flv|quicktime)$/i.test(file.name);

      const isImageFile =
        acceptType === 'image' ||
        file.type.startsWith('image/') ||
        /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(file.name);

      // 1. If it's a video, automatically compress and resize in the browser before upload!
      if (isVideoFile) {
        setCompressingVideo(true);
        setVideoProgress(0);

        try {
          const compressed = await compressVideo(file, {
            maxWidth: 540,
            maxHeight: 960,
            targetMaxMB: 1.6,
            fps: 24,
            onProgress: (percent) => setVideoProgress(percent),
          });

          fileToUpload = compressed.file;

          if (compressed.savedPercent > 0) {
            setCompressionInfo({
              original: formatBytes(compressed.originalSize),
              compressed: formatBytes(compressed.compressedSize),
              saved: compressed.savedPercent,
            });
          }
        } catch (compErr: any) {
          console.warn('Video compression fallback notice:', compErr);
          if (file.size > 3.5 * 1024 * 1024) {
            throw new Error(
              `حجم الفيديو (${formatBytes(file.size)}) كبير جداً ويتجاوز حد الرفع. تعذر ضغط هذه الصيغة بالمتصفح. يُرجى استخدام خيار "رابط فيديو" بالأعلى لوضع رابط يوتيوب شورتس أو ريلز وبدون أي قيود حجم.`
            );
          }
        } finally {
          setCompressingVideo(false);
        }
      } else if (isImageFile) {
        // 2. If it's an image, compress it in the browser first! (Max 1000px, 0.75 quality for super lightweight posters)
        const compressed = await compressImage(file, 1000, 1000, 0.75);
        fileToUpload = compressed.file;

        if (compressed.savedPercent > 0) {
          setCompressionInfo({
            original: formatBytes(compressed.originalSize),
            compressed: formatBytes(compressed.compressedSize),
            saved: compressed.savedPercent,
          });
        }
      }

      // Pre-check size before sending to Vercel (must stay <= 3.0 MB so base64 doesn't hit 4.5MB limit)
      if (fileToUpload.size > 3.0 * 1024 * 1024) {
        throw new Error(
          `حجم الملف بعد المعالجة (${formatBytes(fileToUpload.size)}) ما زال كبيراً للتخزين المباشر. يُرجى تقصير مدة الفيديو أو لصق رابطه من يوتيوب شورتس أو ريلز عبر خيار "رابط فيديو" بالأعلى.`
        );
      }

      // 3. Upload to backend route
      const formData = new FormData();
      formData.append('file', fileToUpload);
      formData.append('folder', folder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const responseText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(responseText);
      } catch {
        if (res.status === 413) {
          throw new Error(
            `حجم الملف (${formatBytes(fileToUpload.size)}) تجاوز الحد الأقصى المسموح به للسيرفر (4.5 ميجابايت). يُرجى استخدام خيار "رابط فيديو" بالأعلى.`
          );
        }
        throw new Error(`خطأ في استجابة السيرفر (${res.status}): ${responseText.substring(0, 100)}`);
      }

      if (!res.ok) {
        throw new Error(data.error || 'فشل رفع الملف إلى السيرفر');
      }

      if (data.url) {
        onChange(data.url);
      }
    } catch (err: any) {
      setUploadError(err.message || 'حدث خطأ أثناء رفع الملف');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const isVideo = value && (value.includes('.mp4') || value.includes('.webm') || value.includes('video/upload'));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-black font-black flex items-center gap-1.5">
          {acceptType === 'video' ? (
            <Film className="w-3.5 h-3.5 text-black" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5 text-black" />
          )}
          <span>{label}</span>
        </label>

        <button
          type="button"
          onClick={() => setManualMode(!manualMode)}
          className="text-[11px] text-[#98702B] hover:underline font-bold flex items-center gap-1"
        >
          <Link2 className="w-3 h-3" />
          <span>{manualMode ? 'الرفع المباشر من الجهاز' : 'كتابة رابط يدوي'}</span>
        </button>
      </div>

      {manualMode ? (
        <input
          type="url"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-[#FAF8F5] border border-[#DFC27A]/50 rounded-xl px-3 py-2.5 text-xs text-black font-bold focus:outline-none focus:border-[#C49A45]"
        />
      ) : (
        <div className="space-y-2">
          {/* Upload Area / Current Preview */}
          {value ? (
            <div className="p-3 rounded-2xl bg-white border border-[#DFC27A]/40 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 border border-[#DFC27A]/30 flex-shrink-0">
                  {isVideo ? (
                    <video src={value} className="w-full h-full object-cover" muted />
                  ) : (
                    <Image src={value} alt="معاينة" fill className="object-cover" sizes="64px" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تم تحديد الملف بنجاح</span>
                  </div>
                  <p className="text-[11px] text-neutral-600 truncate max-w-xs font-mono dir-ltr text-left">
                    {value}
                  </p>
                  {compressionInfo && (
                    <span className="text-[10px] text-emerald-800 font-bold block mt-0.5">
                      ⚡ تم تقليل الحجم من {compressionInfo.original} إلى {compressionInfo.compressed} (وفر {compressionInfo.saved}%)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold transition-colors"
                >
                  تغيير
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setCompressionInfo(null);
                  }}
                  className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
                  title="حذف"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => !uploading && fileInputRef.current?.click()}
              className={`p-5 rounded-2xl border-2 border-dashed border-[#DFC27A]/60 bg-[#FAF7F2] hover:bg-white hover:border-[#C49A45] cursor-pointer transition-all flex flex-col items-center justify-center text-center space-y-2 ${
                uploading ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              {uploading ? (
                compressingVideo ? (
                  <div className="space-y-2.5 w-full max-w-xs mx-auto py-2">
                    <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
                      <Loader2 className="w-12 h-12 text-[#98702B] animate-spin" />
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-black">
                        {videoProgress}%
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-black text-black">جاري ضغط الفيديو وتقليل الحجم في المتصفح...</p>
                      <p className="text-[10px] text-neutral-600 mt-0.5">
                        يتم تقليل الدقة والحجم تلقائياً لضمان رفعه بنجاح وبأعلى سرعة
                      </p>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-neutral-200 rounded-full h-2 overflow-hidden border border-[#DFC27A]/30">
                      <div
                        className="bg-gradient-to-r from-[#DFC27A] to-[#C49A45] h-full transition-all duration-300"
                        style={{ width: `${videoProgress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 py-2">
                    <Loader2 className="w-8 h-8 text-[#98702B] animate-spin mx-auto" />
                    <p className="text-xs font-bold text-black">
                      {compressionInfo
                        ? `تم ضغط الفيديو بنجاح (وفر ${compressionInfo.saved}%) – جاري الرفع...`
                        : 'جاري معالجة ورفع الملف...'}
                    </p>
                    <span className="text-[10px] text-neutral-600">يتم إرسال الملف وحفظه</span>
                  </div>
                )
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-[#C49A45]/20 text-[#98702B] flex items-center justify-center">
                    <UploadCloud className="w-5 h-5 text-black" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-black">
                      اضغط لاختيار {acceptType === 'video' ? 'فيديو' : 'صورة'} من جهازك
                    </p>
                    <p className="text-[10px] text-neutral-600 mt-0.5">
                      {acceptType === 'video'
                        ? 'يدعم MP4, WebM (يتم تحسين وبث الفيديو عبر Cloudinary)'
                        : 'يتم ضغط أي صورة مهما كان حجمها فورياً في المتصفح قبل الرفع'}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {uploadError && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={
              acceptType === 'video'
                ? 'video/mp4,video/webm,video/*'
                : acceptType === 'image'
                ? 'image/jpeg,image/png,image/webp,image/avif,image/*'
                : 'image/*,video/*'
            }
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      )}
    </div>
  );
}
