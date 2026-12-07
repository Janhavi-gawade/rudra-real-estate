import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.cinemaVideo.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete cinema video:', error);
    return NextResponse.json(
      { error: 'Failed to delete cinema video' },
      { status: 500 }
    );
  }
}
