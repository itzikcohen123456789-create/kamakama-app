import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.question.findFirst({ where: { isActive: true } });
  if (!existing) {
    await prisma.question.create({
      data: {
        text: 'לפטר את היועמ"שית מחר בבוקר?',
        isActive: true,
        votesFor: 400,
        votesAgainst: 600,
      },
    });
    console.log('Default question created successfully!');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });