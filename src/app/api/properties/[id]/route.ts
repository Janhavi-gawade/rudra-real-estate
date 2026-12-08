import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const orConditions: any[] = [{ slug: id }, { propertyCode: id }];
    if (/^[a-fA-F0-9]{24}$/.test(id)) {
      orConditions.push({ id });
    }

    const property = await prisma.property.findFirst({
      where: {
        OR: orConditions,
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        amenities: {
          include: { amenity: true },
        },
      },
    });

    if (!property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    // Increment view count asynchronously
    await prisma.property.update({
      where: { id: property.id },
      data: { viewsCount: { increment: 1 } },
    });

    return NextResponse.json({ property });
  } catch (error: any) {
    console.error('Fetch property by ID error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve property' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return NextResponse.json({ error: 'Invalid property ID' }, { status: 400 });
    }

    const body = await request.json();

    const {
      title,
      description,
      listingType,
      propertyType,
      bhk,
      price,
      priceDisplay,
      carpetArea,
      bedrooms,
      bathrooms,
      balconies,
      floor,
      furnishing,
      possessionStatus,
      possessionDate,
      locality,
      address,
      landmark,
      reraNumber,
      videoUrl,
      status,
      isFeatured,
      images,
    } = body;

    let imageUpdate: any = undefined;
    if (Array.isArray(images)) {
      const validImages = images
        .filter((img: any) => typeof img?.url === 'string' && img.url.trim().length > 0)
        .map((img: any, index: number) => ({
          url: img.url.trim(),
          caption: img.caption || title || 'Property Photo',
          isCover: index === 0,
          sortOrder: index,
        }));

      await prisma.propertyImage.deleteMany({ where: { propertyId: id } });
      if (validImages.length > 0) {
        imageUpdate = { create: validImages };
      }
    }

    const parsedBhk = bhk ? parseInt(bhk) : undefined;
    const parsedBedrooms = bedrooms ? parseInt(bedrooms) : parsedBhk;

    const updated = await prisma.property.update({
      where: { id },
      data: {
        title: title !== undefined ? title.trim() : undefined,
        description: description !== undefined ? description : undefined,
        listingType: listingType || undefined,
        propertyType: propertyType || undefined,
        bhk: parsedBhk,
        bedrooms: parsedBedrooms,
        bathrooms: bathrooms ? parseInt(bathrooms) : undefined,
        balconies: balconies !== undefined && balconies !== '' ? parseInt(balconies) : undefined,
        floor: floor !== undefined ? (floor?.trim() || null) : undefined,
        price: price !== undefined && price !== '' ? parseFloat(price) : undefined,
        priceDisplay: priceDisplay !== undefined ? (priceDisplay?.trim() || null) : undefined,
        carpetArea: carpetArea ? parseInt(carpetArea) : undefined,
        furnishing: furnishing || undefined,
        possessionStatus: possessionStatus || undefined,
        possessionDate: possessionDate !== undefined ? (possessionDate?.trim() || null) : undefined,
        locality: locality || undefined,
        address: address !== undefined ? address : undefined,
        landmark: landmark !== undefined ? (landmark?.trim() || null) : undefined,
        reraNumber: reraNumber !== undefined ? (reraNumber?.trim() || null) : undefined,
        videoUrl: videoUrl !== undefined ? (videoUrl?.trim() || null) : undefined,
        status: status || undefined,
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : undefined,
        images: imageUpdate,
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return NextResponse.json({ success: true, property: updated });
  } catch (error: any) {
    console.error('Update property error:', error);
    return NextResponse.json(
      { error: 'Failed to update property' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.property.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Property deleted successfully' });
  } catch (error: any) {
    console.error('Delete property error:', error);
    return NextResponse.json(
      { error: 'Failed to delete property' },
      { status: 500 }
    );
  }
}
