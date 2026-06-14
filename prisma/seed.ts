import { PrismaClient } from '@prisma/client'
import { DEMO_ITEMS } from '../src/lib/demo-data'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding demo data...')

  for (const item of DEMO_ITEMS) {
    await prisma.mediaItem.upsert({
      where: { plexKey: item.plexKey },
      create: {
        plexKey: item.plexKey,
        title: item.title,
        type: item.type,
        year: item.year,
        summary: item.summary,
        poster: item.poster,
        banner: item.banner,
        genres: JSON.stringify(item.genres),
        addedAt: new Date(item.addedAt),
        libraryKey: item.libraryKey,
        libraryName: item.libraryName,
        parentTitle: item.parentTitle,
        grandparentTitle: item.grandparentTitle,
        seasonCount: item.seasonCount,
        episodeCount: item.episodeCount,
        duration: item.duration,
        rating: item.rating,
        studio: item.studio,
        visibility: item.visibility,
      },
      update: {},
    })
  }

  console.log(`Seeded ${DEMO_ITEMS.length} demo items`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
