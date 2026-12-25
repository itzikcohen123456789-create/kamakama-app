import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';
import ClientPage from './ClientPage';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default async function Home() {
  let question = null;
  try {
    question = await prisma.question.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    console.log('Database not connected yet, using fallback question.');
  }

  const questionId = question?.id || 'default-id';
  const questionText = question?.text || 'לפטר את היועמ"שית מחר בבוקר?';
  const votesFor = question?.votesFor ?? 400;
  const votesAgainst = question?.votesAgainst ?? 600;

  const cookieStore = await cookies();
  const votedCookie = cookieStore.get(`voted_${questionId}`)?.value;
  let hasVoted = false;
  let initialChoice: string | undefined;
  let initialBet: number | undefined;

  if (votedCookie) {
    hasVoted = true;
    try {
      const parsed = JSON.parse(votedCookie) as { choice?: string; bet?: number };
      if (parsed.choice === 'בעד' || parsed.choice === 'נגד') initialChoice = parsed.choice;
      if (typeof parsed.bet === 'number') initialBet = parsed.bet;
    } catch {
      // Legacy "true" cookie
    }
  }

  return (
    <ClientPage
      questionId={questionId}
      questionText={questionText}
      initialVotesFor={votesFor}
      initialVotesAgainst={votesAgainst}
      hasVotedInitially={hasVoted}
      initialChoice={initialChoice}
      initialBet={initialBet}
    />
  );
}
