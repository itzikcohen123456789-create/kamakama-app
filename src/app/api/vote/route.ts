import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { questionId, choice } = await req.json();
    const cookieStore = cookies();
    
    // בדיקה כפולה בשרת שהבן אדם לא הצביע
    if (cookieStore.get(`voted_${questionId}`)) {
      return NextResponse.json({ success: true, ignored: true }); // אשליית הצלחה למי שמנסה לרמות
    }

    // הוספת הקול למסד הנתונים
    if (choice === 'בעד') {
      await prisma.question.update({
        where: { id: questionId },
        data: { votesFor: { increment: 1 } }
      });
    } else {
      await prisma.question.update({
        where: { id: questionId },
        data: { votesAgainst: { increment: 1 } }
      });
    }

    // נעילת המשתמש עם עוגייה לשנה
    cookieStore.set(`voted_${questionId}`, 'true', { maxAge: 60 * 60 * 24 * 365 });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error' }, { status: 500 });
  }
}