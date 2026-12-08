import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import PropertyDetailClient from './PropertyDetailClient';

export const dynamic = 'force-dynamic';

interface PropertyPageProps {
  params: Promise<{ slug: string }>;
}

function buildSlugOrIdWhere(slugOrId: string) {
  const decoded = decodeURIComponent(slugOrId);
  const orConditions: any[] = [
    { slug: decoded },
    { propertyCode: decoded },
    { propertyCode: decoded.toUpperCase() },
  ];

  // Only query MongoDB ObjectId field when input is a valid 24-hex ObjectId
  if (/^[a-fA-F0-9]{24}$/.test(decoded)) {
    orConditions.push({ id: decoded });
  }

  return { OR: orConditions };
}

export async function generateMetadata({ params }: PropertyPageProps) {
  try {
    const { slug } = await params;
    const property = await prisma.property.findFirst({
      where: buildSlugOrIdWhere(slug),
      include: { images: true },
    });

    if (!property) return { title: 'Property Not Found | Rudra Real Estate' };

    return {
      title: `${property.title} | Rudra Real Estate Pune`,
      description: `${property.bhk} BHK ${property.propertyType} in ${property.locality}, Pune. Price: ${property.priceDisplay || 'Contact for price'}. Verified RERA listing.`,
      openGraph: {
        title: property.title,
        description: property.description.slice(0, 150),
        images: property.images?.[0]?.url ? [property.images[0].url] : [],
      },
    };
  } catch {
    return { title: 'Property Details | Rudra Real Estate' };
  }
}

export default async function PropertyDetailPage({ params }: PropertyPageProps) {
  const { slug } = await params;

  const property = await prisma.property.findFirst({
    where: buildSlugOrIdWhere(slug),
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      amenities: { include: { amenity: true } },
    },
  });

  if (!property) {
    notFound();
  }

  // Increment views safely without blocking page render
  try {
    await prisma.property.update({
      where: { id: property.id },
      data: { viewsCount: { increment: 1 } },
    });
  } catch (err) {
    console.warn('Could not increment viewsCount:', err);
  }

  // Get similar properties in the same locality or property type
  const similarProperties = await prisma.property.findMany({
    where: {
      id: { not: property.id },
      status: 'AVAILABLE',
      OR: [{ locality: property.locality }, { bhk: property.bhk }],
    },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      amenities: { include: { amenity: true } },
    },
    take: 3,
  });

  return (
    <PropertyDetailClient
      property={property as any}
      similarProperties={similarProperties as any}
    />
  );
}
