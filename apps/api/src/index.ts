import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { normalizeListing } from '@car-import/rules';

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// List all registered sources
app.get('/api/sources', async (req, res) => {
  const sources = await prisma.source.findMany();
  res.json(sources);
});

// List raw listings (Ingestion layer)
app.get('/api/listings-raw', async (req, res) => {
  const listings = await prisma.listingRaw.findMany({
    orderBy: { scrapedAt: 'desc' },
    take: 50,
    include: { source: true }
  });
  res.json(listings);
});

// List normalized vehicles (Canonical layer)
app.get('/api/vehicles', async (req, res) => {
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50
  });
  res.json(vehicles);
});

// Execute normalization on existing raw listings
app.post('/api/normalize', async (req, res) => {
  try {
    // 1. Fetch raw listings that haven't been normalized yet
    const unnormalized = await prisma.listingRaw.findMany({
      where: { vehicleId: null },
      take: 20
    });

    const results = [];

    // 2. Process each listing
    for (const raw of unnormalized) {
      const payload = raw.payload as any;
      if (!payload) continue;

      // 3. Apply normalization rules
      const norm = normalizeListing(payload);

      // 4. Create Vehicle in DB explicitly enforcing separation
      const vehicle = await prisma.vehicle.create({
        data: {
          brand: norm.brand,
          model: norm.model,
          version: norm.version,
          year: norm.year,
          mileage: norm.mileage,
          priceOrigin: norm.priceOrigin,
          powerHp: norm.powerHp,
          fuelType: norm.fuelType,
          transmission: norm.transmission,
          co2Emissions: norm.co2Emissions,
          co2IsMissing: norm.co2IsMissing
        }
      });

      // 5. Link raw payload to canon vehicle
      await prisma.listingRaw.update({
        where: { id: raw.id },
        data: { vehicleId: vehicle.id }
      });

      results.push(vehicle);
    }

    res.json({ success: true, processed: results.length, data: results });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: String(error) });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
