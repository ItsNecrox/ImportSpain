import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.get('/api/sources', async (req, res) => {
  const sources = await prisma.source.findMany();
  res.json(sources);
});

app.get('/api/scrape-jobs', async (req, res) => {
  const jobs = await prisma.scrapeJob.findMany({
    orderBy: { startedAt: 'desc' },
    take: 20
  });
  res.json(jobs);
});

app.get('/api/listings-raw', async (req, res) => {
  const listings = await prisma.listingRaw.findMany({
    orderBy: { scrapedAt: 'desc' },
    take: 20,
    include: { source: true }
  });
  res.json(listings);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
