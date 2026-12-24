import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';
import ClientPage from './ClientPage';

const prisma = new PrismaClient();

export default async function Home() {
  let question = await prisma.question.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' }
  });

  // אם עדיין אין שאלה בדאטה-בייס, נשתמש בשאלת ברירת מחדל כדי שהאתר לא יקרוס לעולם!
  const questionId = question?.id || 'default-id';
  const questionText = question?.text || 'לפטר את היועמ"שית מחר בבוקר?';
  const votesFor = question?.votesFor ?? 400;
  const votesAgainst = question?.votesAgainst ?? 600;

  const cookieStore = await cookies();
  const hasVotedCookie = cookieStore.get(`voted_${questionId}`);
  const hasVoted = !!hasVotedCookie;

  return (
    <ClientPage 
      questionId={questionId}
      questionText={questionText}
      initialVotesFor={votesFor}
      initialVotesAgainst={votesAgainst}
      hasVotedInitially={hasVoted}
    />
  );
}