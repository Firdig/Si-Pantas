const wastePoints = [
  {
    name: "Titik 1",
    address: "Jl. Merdeka No. 10, Kota Batu",
    latitude: "-7.877077",
    longitude: "112.537920",
    photoUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b",
    isActive: true,
  },
  {
    name: "Titik 2",
    address: "Jl. Melati Raya No. 25, Kota Batu",
    latitude: "-7.877338",
    longitude: "112.537465",
    photoUrl: "https://images.unsplash.com/photo-1604187351574-c75ca79f5807",
    isActive: true,
  },
  {
    name: "Titik 3",
    address: "Jl. Mawar Indah No. 8, Kota Batu",
    latitude: "-7.877060",
    longitude: "112.537329",
    photoUrl: null,
    isActive: true,
  },
  {
    name: "Titik 4",
    address: "Jl. Cemara Hijau No. 16, Kota Batu",
    latitude: "-7.876857",
    longitude: "112.537195",
    photoUrl: null,
    isActive: true,
  },
  {
    name: "Titik 5",
    address: "Jl. Sejahtera No. 30, Kota Batu",
    latitude: "-7.878089",
    longitude: "112.538019",
    photoUrl: null,
    isActive: true,
  },
];

export async function seedWastePoints(prisma) {
  for (const point of wastePoints) {
    const existing = await prisma.wastePoint.findFirst({
      where: {
        name: point.name,
        address: point.address,
      },
    });

    if (existing) {
      await prisma.wastePoint.update({
        where: { id: existing.id },
        data: {
          latitude: point.latitude,
          longitude: point.longitude,
          photoUrl: point.photoUrl,
          isActive: point.isActive,
        },
      });
    } else {
      await prisma.wastePoint.create({
        data: point,
      });
    }
  }

  console.log(
    `[Seed] ${wastePoints.length} titik sampah siap ditanamkan.`,
  );
}
