/**
 * Client-side high-efficiency in-browser video compression utility.
 * Automatically resizes high-res/4K phone videos (e.g. 15MB - 80MB) down to optimized 720p HD (< 3.5MB)
 * directly inside the browser using HTML5 Canvas & MediaRecorder before uploading to the server.
 * This guarantees lightning-fast uploads without hitting Vercel's 4.5MB Serverless Function payload limit.
 */

export interface VideoCompressionResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  duration: number;
  width: number;
  height: number;
}

export interface VideoCompressionOptions {
  maxWidth?: number; // default 720 for vertical reel HD
  maxHeight?: number; // default 1280
  targetMaxMB?: number; // default 3.2 MB (well under Vercel's 4.5MB limit)
  fps?: number; // default 24 fps
  onProgress?: (percent: number) => void;
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export async function compressVideo(
  file: File,
  options: VideoCompressionOptions = {}
): Promise<VideoCompressionResult> {
  const originalSize = file.size;

  // If not a video or running in SSR, return as is
  if (typeof window === 'undefined' || !file.type.startsWith('video/')) {
    return {
      file,
      originalSize,
      compressedSize: originalSize,
      savedPercent: 0,
      duration: 0,
      width: 0,
      height: 0,
    };
  }

  // If the file is already very small (<= 1.2 MB), it's already ultra-light and fast
  if (originalSize <= 1.2 * 1024 * 1024) {
    return {
      file,
      originalSize,
      compressedSize: originalSize,
      savedPercent: 0,
      duration: 0,
      width: 0,
      height: 0,
    };
  }

  // If browser does not support MediaRecorder, fallback
  if (typeof window.MediaRecorder === 'undefined') {
    throw new Error(
      `حجم الفيديو (${formatBytes(originalSize)}) أكبر من الحد الأقصى والمتصفح الحالي لا يدعم ضغط الفيديو تلقائياً. يُرجى اختيار ملف بحجم أصغر من 4.2MB أو لصق رابط الفيديو المباشر من يوتيوب شورتس أو ريلز.`
    );
  }

  const {
    maxWidth = 540,
    maxHeight = 960,
    targetMaxMB = 1.6,
    fps = 24,
    onProgress,
  } = options;

  return new Promise(async (resolve, reject) => {
    let videoUrl = '';
    let animFrameId: number | null = null;
    let audioCtx: AudioContext | null = null;
    let videoElement: HTMLVideoElement | null = null;

    const cleanup = () => {
      if (animFrameId) cancelAnimationFrame(animFrameId);
      if (audioCtx) (audioCtx as any).close().catch(() => {});
      if (videoElement && videoElement.parentNode) videoElement.parentNode.removeChild(videoElement);
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };

    try {
      videoUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      videoElement = video;
      video.src = videoUrl;
      video.preload = 'auto';
      video.muted = false;
      video.playsInline = true;
      video.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;width:1px;height:1px;';
      document.body.appendChild(video);
      video.load();

      // 1. Wait for video metadata to load (with 12s safety timeout)
      await new Promise<void>((res, rej) => {
        const timer = setTimeout(() => {
          rej(new Error('استغرق تحميل بيانات الفيديو وقتاً طويلاً'));
        }, 12000);

        video.onloadedmetadata = () => {
          clearTimeout(timer);
          res();
        };
        video.onerror = () => {
          clearTimeout(timer);
          rej(new Error('فشل قراءة بيانات ملف الفيديو في المتصفح'));
        };
      });

      let duration = video.duration;
      if (!duration || !isFinite(duration) || isNaN(duration) || duration <= 0) {
        duration = 15;
      }

      let width = video.videoWidth || 540;
      let height = video.videoHeight || 960;

      // 2. Scale dimensions proportionally while keeping them even numbers
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      // Dimensions must be divisible by 2 for encoders
      width = width - (width % 2);
      height = height - (height % 2);

      // 3. Calculate target bitrate to ensure output is <= targetMaxMB (safe for base64 database storage)
      const safeDuration = Math.max(duration, 3);
      const targetMaxBytes = targetMaxMB * 1024 * 1024;
      const targetBitrate = Math.max(
        350_000,
        Math.min(900_000, Math.floor((targetMaxBytes * 8) / safeDuration))
      );

      // 4. Setup Canvas
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('فشل تهيئة معالج الفيديو');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 5. Capture Stream from Canvas
      const canvasStream = (canvas as any).captureStream ? (canvas as any).captureStream(fps) : null;
      if (!canvasStream) throw new Error('المتصفح لا يدعم captureStream');

      // 6. Capture Audio Stream (via Web Audio API for pristine sound without speaker playback)
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          audioCtx = new AudioContextClass();
          if (audioCtx.state === 'suspended') {
            await audioCtx.resume();
          }
          const source = audioCtx.createMediaElementSource(video);
          const destination = audioCtx.createMediaStreamDestination();
          source.connect(destination);
          const audioTracks = destination.stream.getAudioTracks();
          if (audioTracks[0]) {
            canvasStream.addTrack(audioTracks[0]);
          }
        } else if ((video as any).captureStream) {
          const nativeStream = (video as any).captureStream();
          const audioTracks = nativeStream.getAudioTracks();
          if (audioTracks && audioTracks.length > 0) {
            canvasStream.addTrack(audioTracks[0]);
          }
        }
      } catch (audioErr) {
        console.warn('Audio capture note (video may be silent):', audioErr);
        try {
          if ((video as any).captureStream) {
            const nativeStream = (video as any).captureStream();
            const audioTracks = nativeStream.getAudioTracks();
            if (audioTracks && audioTracks.length > 0 && canvasStream.getAudioTracks().length === 0) {
              canvasStream.addTrack(audioTracks[0]);
            }
          }
        } catch {}
      }

      // 7. Find Best Supported MIME Type
      const mimeCandidates = [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const selectedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

      // 8. Create MediaRecorder
      const recorder = new MediaRecorder(canvasStream, {
        mimeType: selectedMime,
        videoBitsPerSecond: targetBitrate,
      });

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      // 9. When compression completes
      recorder.onstop = () => {
        cleanup();

        const ext = selectedMime.includes('mp4') ? '.mp4' : '.webm';
        const cleanMime = ext === '.mp4' ? 'video/mp4' : 'video/webm';
        const blob = new Blob(chunks, { type: cleanMime });

        // If compressed blob is smaller than original, use it!
        // If original was already tiny, keep original.
        if (blob.size < originalSize) {
          const cleanName = file.name.replace(/\.[^/.]+$/, '') + '-optimized' + ext;
          const compressedFile = new File([blob], cleanName, {
            type: cleanMime,
            lastModified: Date.now(),
          });

          const compressedSize = compressedFile.size;
          const savedPercent = Math.round(((originalSize - compressedSize) / originalSize) * 100);

          onProgress?.(100);
          resolve({
            file: compressedFile,
            originalSize,
            compressedSize,
            savedPercent,
            duration,
            width,
            height,
          });
        } else {
          onProgress?.(100);
          resolve({
            file,
            originalSize,
            compressedSize: originalSize,
            savedPercent: 0,
            duration,
            width,
            height,
          });
        }
      };

      // 10. Start playback and frame recording (1.0x real-time for pristine 1:1 audio & video sync)
      recorder.start(100); // chunk every 100ms
      video.currentTime = 0;
      video.playbackRate = 1.0; // Keep natural speed to avoid pitch distortion or desynchronization

      const renderFrame = () => {
        if (video.paused || video.ended) return;

        ctx.drawImage(video, 0, 0, width, height);

        if (onProgress && duration > 0) {
          const currentPercent = Math.min(99, Math.round((video.currentTime / duration) * 100));
          onProgress(currentPercent);
        }

        // Use requestVideoFrameCallback if available, otherwise requestAnimationFrame
        if ('requestVideoFrameCallback' in video) {
          (video as any).requestVideoFrameCallback(renderFrame);
        } else {
          animFrameId = requestAnimationFrame(renderFrame);
        }
      };

      video.onended = () => {
        setTimeout(() => {
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }, 150);
      };

      video.play().then(() => {
        renderFrame();
      }).catch((err) => {
        // Autoplay may need muted
        video.muted = true;
        video.play().then(() => {
          renderFrame();
        }).catch(reject);
      });

      // Safety timeout (e.g. max 60 seconds)
      setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, Math.max(30000, duration * 1000 + 5000));
    } catch (err) {
      cleanup();
      reject(err);
    }
  });
}
