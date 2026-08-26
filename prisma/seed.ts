import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { migrationDatabaseUrl } from '../src/lib/env';

// Seeding is a one-off admin task, so it uses the direct (unpooled) host.
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: migrationDatabaseUrl() }),
});

const SEED = [
  {
    title: 'Finish biology report',
    desc: 'Chapter 4 summary + the diagram Miss Sara asked for.',
    type: 'Study',
    due: '2026-08-27',
    cat: 'do',
    link: 'https://drive.google.com/bio-report',
    done: false,
  },
  {
    title: 'Pay swimming class fee',
    desc: 'Deadline is Tuesday, send the receipt to mama.',
    type: 'Personal',
    due: '2026-08-28',
    cat: 'important',
    link: '',
    done: false,
  },
  {
    title: 'Pick birthday gift for Zainab',
    desc: 'She loves stickers and little rubber ducks.',
    type: 'Fun',
    due: '2026-08-31',
    cat: 'delegate',
    link: '',
    done: false,
  },
  {
    title: 'Feed the ducks at the park',
    desc: 'Oats, not bread — the sign says so.',
    type: 'Fun',
    due: '2026-08-26',
    cat: 'do',
    link: '',
    done: false,
  },
  {
    title: 'Unsubscribe from old newsletters',
    desc: 'Inbox cleanup, low priority.',
    type: 'Personal',
    due: '2026-09-05',
    cat: 'delete',
    link: '',
    done: false,
  },
  {
    title: 'Morning stretch routine',
    desc: '15 minutes before breakfast.',
    type: 'Health',
    due: '2026-08-25',
    cat: 'do',
    link: '',
    done: true,
  },
  {
    title: 'Print history worksheets',
    desc: 'Done at the library print shop.',
    type: 'Study',
    due: '2026-08-24',
    cat: 'delegate',
    link: '',
    done: true,
  },
] as const;

async function main() {
  const existing = await prisma.task.count();
  if (existing > 0) {
    console.log(`Skipping seed — ${existing} task(s) already present.`);
    return;
  }
  await prisma.task.createMany({ data: SEED.map((t) => ({ ...t })) });
  console.log(`Seeded ${SEED.length} tasks.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
