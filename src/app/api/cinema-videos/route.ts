import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function parseVideoInput(input: string): { youtubeId: string | null; videoUrl: string | null } {
  const trimmed = input.trim();
  if (!trimmed) return { youtubeId: null, videoUrl: null };

  // Bare 11-character YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return { youtubeId: trimmed, videoUrl: null };
  }

  // YouTube URL formats: watch?v=, youtu.be/, youtube.com/shorts/, youtube.com/embed/
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return { youtubeId: ytMatch[1], videoUrl: null };
  }

  // Direct MP4 / local uploaded video / external video link
  return { youtubeId: null, videoUrl: trimmed };
}

export async function GET() {
  try {
    const videos = await prisma.cinemaVideo.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json({ videos });
  } catch (error) {
    console.error('Failed to fetch cinema videos:', error);
    return NextResponse.json({ videos: [] }, { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, tag, videoInput, duration } = body;

    if (!title?.trim() || !videoInput?.trim()) {
      return NextResponse.json(
        { error: 'Video title and a YouTube link or video file/URL are required.' },
        { status: 400 }
      );
    }

    const { youtubeId, videoUrl } = parseVideoInput(videoInput);
    if (!youtubeId && !videoUrl) {
      return NextResponse.json(
        { error: 'Could not recognize a valid YouTube link or video URL.' },
        { status: 400 }
      );
    }

    const count = await prisma.cinemaVideo.count();
    const video = await prisma.cinemaVideo.create({
      data: {
        title: title.trim(),
        tag: tag?.trim() || '3D VIRTUAL TOUR',
        youtubeId,
        videoUrl,
        duration: duration?.trim() || '2:00',
        sortOrder: count,
      },
    });

    return NextResponse.json({ success: true, video }, { status: 201 });
  } catch (error) {
    console.error('Failed to add cinema video:', error);
    return NextResponse.json(
      { error: 'Failed to save cinema video' },
      { status: 500 }
    );
  }
}
