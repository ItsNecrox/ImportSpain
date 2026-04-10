import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { normalizeListing, calculateImportCost, calculateArbitrage, estimateMockLocalPrice } from '@car-import/rules';

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.get('/api/sources', async (req, res) => {
  const sources = await prisma.source.findMany();
  res.json(sources);
});

app.get('/api/listings-raw', async (req, res) => {
  const listings = await prisma.listingRaw.findMany({
    orderBy: { scrapedAt: 'desc' },
    take: 50,
    include: { source: true }
  });
  res.json(listings);
});

app.get('/api/vehicles', async (req, res) => {
  const vehicles = await prisma.vehicle.findMany({
    include: { marketMatch: true },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
  res.json(vehicles);
});

app.post('/api/normalize', async (req, res) => {
  try {
    const unnormalized = await prisma.listingRaw.findMany({
      where: { vehicleId: null },
      take: 20
    });

    const results = [];
    for (const raw of unnormalized) {
      if (!raw.payload) continue;
      const norm = normalizeListing(raw.payload as any);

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
    res.status(500).json({ success: false, error: String(error) });
  }
});

app.post('/api/estimate', async (req, res) => {
  try {
    const unevaluated = await prisma.vehicle.findMany({
      where: { estimatedCost: null },
      take: 20
    });

    const results = [];
    for (const vehicle of unevaluated) {
      const costs = calculateImportCost(
          vehicle.priceOrigin, 
          vehicle.co2Emissions, 
          vehicle.co2IsMissing
      );

      const updated = await prisma.vehicle.update({
        where: { id: vehicle.id },
        data: { estimatedCost: costs.totalImportCost }
      });
      
      results.push({ id: updated.id, breakdown: costs });
    }
    res.json({ success: true, processed: results.length, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

// New Endpoint: Market Reference and Arbitrage simulation
app.post('/api/market-reference/estimate', async (req, res) => {
  try {
    // Escenarios válidos: el coche está importado (tiene estimatedCost) pero no tiene marketMatch
    const unevaluated = await prisma.vehicle.findMany({
      where: { 
        estimatedCost: { not: null },
        marketMatch: null
      },
      take: 20
    });

    const results = [];
    for (const vehicle of unevaluated) {
      // 1. Simulación o Consulta pura del mercado español (MOCK para It4)
      const mockLocalPrice = estimateMockLocalPrice(vehicle.priceOrigin);

      // 2. Evaluamos el Arbitraje Neto contrastando los módulos
      const arbitrage = calculateArbitrage(
          vehicle.priceOrigin,
          vehicle.estimatedCost!, 
          mockLocalPrice
      );

      // 3. Persistimos la referenciación
      const match = await prisma.marketMatch.create({
          data: {
              vehicleId: vehicle.id,
              localPrice: mockLocalPrice,
              dataSource: "MOCK_RULES_ITERATION_4",
              grossSavings: arbitrage.grossSavings,
              netSavings: arbitrage.netSavings,
              profitMarginPercent: arbitrage.profitMarginPercent,
              profitFlag: arbitrage.profitFlag
          }
      });
      results.push(match);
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
