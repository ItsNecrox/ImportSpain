import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { normalizeListing, calculateImportCost } from '@car-import/rules';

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
    const unnormalized = await prisma.listingRaw.findMany({
      where: { vehicleId: null },
      take: 20
    });

    const results = [];
    for (const raw of unnormalized) {
      const payload = raw.payload as any;
      if (!payload) continue;

      const norm = normalizeListing(payload);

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

// Calculate Import Costs for vehicles missing estimates
app.post('/api/estimate', async (req, res) => {
  try {
    const unevaluated = await prisma.vehicle.findMany({
      where: { estimatedCost: null },
      take: 20
    });

    const results = [];
    for (const vehicle of unevaluated) {
      // Módulo modular de costes
      const costs = calculateImportCost(
          vehicle.priceOrigin, 
          vehicle.co2Emissions, 
          vehicle.co2IsMissing
      );

      // Persistencia
      const updated = await prisma.vehicle.update({
        where: { id: vehicle.id },
        data: {
          estimatedCost: costs.totalImportCost
        }
      });
      
      results.push({ id: updated.id, breakdown: costs });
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
