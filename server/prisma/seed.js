import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('DemoPass123!', 12);

  const employer = await prisma.user.upsert({
    where: { email: 'employer@demo.jobboard' },
    update: {},
    create: {
      email: 'employer@demo.jobboard',
      passwordHash,
      name: 'Alex Rivera',
      role: 'EMPLOYER',
      companyName: 'Nimbus Labs',
    },
  });

  await prisma.job.deleteMany({ where: { employerId: employer.id } });

  const candidate = await prisma.user.upsert({
    where: { email: 'candidate@demo.jobboard' },
    update: {},
    create: {
      email: 'candidate@demo.jobboard',
      passwordHash,
      name: 'Jamie Chen',
      role: 'CANDIDATE',
      bio: 'Full-stack developer passionate about clean UX.',
      skills: 'React, Node.js, PostgreSQL',
    },
  });

  const jobs = [
    {
      title: 'Senior Frontend Engineer',
      description:
        'Lead UI development for our flagship product. Strong React, accessibility, and performance skills required. Collaborate with design and backend teams in an agile environment.',
      location: 'Remote (US)',
      salaryRange: '$140k–$170k',
      employmentType: 'Full-time',
      featured: true,
    },
    {
      title: 'Backend Engineer (Node.js)',
      description:
        'Build resilient APIs and services with Node.js and PostgreSQL. Experience with Prisma, REST, and observability tooling preferred.',
      location: 'Hybrid — Austin, TX',
      salaryRange: '$125k–$155k',
      employmentType: 'Full-time',
      featured: true,
    },
    {
      title: 'Product Designer',
      description:
        'Own end-to-end design for hiring workflows. Portfolio demonstrating systems thinking and mobile-first layouts required.',
      location: 'Remote (EU)',
      salaryRange: '€70k–€90k',
      employmentType: 'Contract',
      featured: false,
    },
  ];

  for (const j of jobs) {
    await prisma.job.create({
      data: {
        ...j,
        employerId: employer.id,
      },
    });
  }

  console.log('Seed complete.');
  console.log('Employer login:', employer.email, '/ DemoPass123!');
  console.log('Candidate login:', candidate.email, '/ DemoPass123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
