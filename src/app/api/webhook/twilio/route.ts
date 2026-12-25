import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

function clampSeed(value: unknown, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(500, Math.round(n)));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, secret, votesFor, votesAgainst } = body ?? {};

    if (!process.env.TWILIO_SECRET || secret !== process.env.TWILIO_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (typeof text !== 'string') {
      return NextResponse.json({ error: 'Missing text' }, { status: 400 });
    }

    const questionText = text.replace(/^קמאקמא:\s*/i, '').replace(/^קמא:\s*/i, '').trim();
    if (!questionText) {
      return NextResponse.json({ error: 'Empty question' }, { status: 400 });
    }

    const seedFor = clampSeed(votesFor, 12);
    const seedAgainst = clampSeed(votesAgainst, 13);

    await prisma.question.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    const newQuestion = await prisma.question.create({
      data: {
        text: questionText,
        isActive: true,
        votesFor: seedFor,
        votesAgainst: seedAgainst,
      },
    });

    return NextResponse.json({ success: true, question: newQuestion });
  } catch (error) {
    console.error('[webhook/twilio] error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
