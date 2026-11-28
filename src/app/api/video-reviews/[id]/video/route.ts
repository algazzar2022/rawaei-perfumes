import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const review = await prisma.videoReview.findUnique({
      where: { id },
      select: { videoUrl: true, authorName: true },
    });

    if (!review || !review.videoUrl) {
      return new NextResponse('الفيديو غير موجود', { status: 404 });
    }

    // 1. If it's a direct web URL (YouTube, Vimeo, Cloudinary, MP4)
    if (review.videoUrl.startsWith('http://') || review.videoUrl.startsWith('https://')) {
      return NextResponse.redirect(review.videoUrl);
    }

    // 2. If it's stored in the database as a Base64 Data URL
    if (review.videoUrl.startsWith('data:video/')) {
      const base64Marker = ';base64,';
      const index = review.videoUrl.indexOf(base64Marker);
      if (index === -1) {
        return new NextResponse('صيغة الفيديو غير صالحة', { status: 400 });
      }

      const mimeType = review.videoUrl.substring(5, index).split(';')[0] || 'video/mp4';
      const base64Data = review.videoUrl.substring(index + base64Marker.length);
      const buffer = Buffer.from(base64Data, 'base64');

      return new NextResponse(buffer, {
        headers: {
          'Content-Type': mimeType,
          'Content-Length': buffer.length.toString(),
          'Content-Disposition': `inline; filename="rawaei-${encodeURIComponent(review.authorName || 'review')}.mp4"`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    return new NextResponse('صيغة غير مدعومة', { status: 400 });
  } catch (error: any) {
    console.error('Video stream error:', error);
    return new NextResponse('حدث خطأ أثناء تحميل الفيديو', { status: 500 });
  }
}
