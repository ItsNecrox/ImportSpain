import { BasicCrawler } from 'crawlee';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function run() {
  console.log('Starting minimal mock crawler (Cheerio/Playwright disabled for Iteration 1)...');

  // 1. Check if source exists
  const source = await prisma.source.findUnique({
    where: { name: 'mobile.de' }
  });

  if (!source) {
    console.error('Source mobile.de not found. Please seed the database first.');
    process.exit(1);
  }

  // 2. Create ScrapeJob
  const job = await prisma.scrapeJob.create({
    data: {
      sourceId: source.id,
      status: 'RUNNING'
    }
  });

  try {
    // 3. Crawler Mock/Ligero con array de estáticos.
    // BasicCrawler efectúa peticiones crudas sin enmascaramiento y es de muy baja presión.
    const mockListings = [
        { id: '1001', url: 'https://mobile.de/veh/1001', title: 'BMW 320d 2020', price: 22000, co2: 120 },
        { id: '1002', url: 'https://mobile.de/veh/1002', title: 'Audi A4 2018', price: 18500, co2: null }
    ];

    const crawler = new BasicCrawler({
        async requestHandler({ request, log }) {
            log.info(`Processing ${request.url}...`);
            // Mock puro en esta it1
            const payload = mockListings.find(m => m.url === request.url);
            
            if (payload) {
                // Guarda en DB de forma totalmente inmutable para rawListings
                await prisma.listingRaw.upsert({
                    where: { url: payload.url },
                    update: { payload: payload as any, scrapedAt: new Date() },
                    create: {
                        sourceId: source.id,
                        externalId: payload.id,
                        url: payload.url,
                        payload: payload as any
                    }
                });
                log.info(`Saved raw listing: ${payload.id}`);
            }
        },
    });

    // 4. Ingest URLs
    const urlsToCrawl = mockListings.map(m => m.url);
    await crawler.addRequests(urlsToCrawl);
    await crawler.run();

    // 5. Update Job
    await prisma.scrapeJob.update({
        where: { id: job.id },
        data: { status: 'COMPLETED', itemsFound: mockListings.length, endedAt: new Date() }
    });
    console.log('Crawler completed successfully.');

  } catch (error) {
    console.error('Crawler failed:', error);
    await prisma.scrapeJob.update({
        where: { id: job.id },
        data: { status: 'FAILED', error: String(error), endedAt: new Date() }
    });
  } finally {
      await prisma.$disconnect();
  }
}

run();
