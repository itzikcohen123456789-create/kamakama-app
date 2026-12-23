import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';
import ClientPage from './ClientPage';

const prisma = new PrismaClient();

export default async function Home() {
  const question = await prisma.question.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' }
  });

  const cookieStore = await cookies();
  const hasVotedCookie = cookieStore.get(`voted_${question?.id}`);
  const hasVoted = !!hasVotedCookie;

  if (!question) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center text-white font-sans text-xl font-bold">
        אין שאלה פעילה כרגע.
      </div>
    );
  }

  return (
    <ClientPage 
      questionId={question.id}
      questionText={question.text}
      initialVotesFor={question.votesFor}
      initialVotesAgainst={question.votesAgainst}
      hasVotedInitially={hasVoted}
    />
  );
}