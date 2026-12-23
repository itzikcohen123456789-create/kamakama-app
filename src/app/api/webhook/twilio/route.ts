import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, secret } = body;

    // הגנת אבטחה מול המזכירה שלך
    if (secret !== process.env.TWILIO_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // ניקוי טקסט מהקידומת
    const questionText = text.replace(/^קמאקמא:\s*/i, '').trim();

    // כיבוי השאלה הישנה
    await prisma.question.updateMany({
      where: { isActive: true },
      data: { isActive: false }
    });

    // יצירת שאלה חדשה עם הצבעות בסיס (דילול רעשי בוקר)
    const newQuestion = await prisma.question.create({
      data: {
        text: questionText,
        isActive: true,
        votesFor: 400,
        votesAgainst: 600,
      }
    });

    return NextResponse.json({ success: true, question: newQuestion });
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}