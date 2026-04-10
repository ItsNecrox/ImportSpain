import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const sources = [
    { name: 'mobile.de', country: 'DE' },
    { name: 'autoscout24_be', country: 'BE' },
    { name: 'autoscout24_fr', country: 'FR' },
    { name: 'autoscout24_nl', country: 'NL' },
    { name: 'coches.net', country: 'ES' },
  ];

  for (const s of sources) {
    await prisma.source.upsert({
      where: { name: s.name },
      update: {},
      create: s,
    });
  }
  
  console.log('Seed completed: base sources inserted.');
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
