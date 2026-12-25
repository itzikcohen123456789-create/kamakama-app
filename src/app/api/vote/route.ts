import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function POST(req: Request) {
  try {
    const { questionId, choice, bet } = await req.json();
    if (typeof questionId !== 'string' || !questionId) {
      return NextResponse.json({ error: 'Invalid questionId' }, { status: 400 });
    }

    const cookieStore = await cookies();
    const cookieKey = `voted_${questionId}`;
    if (cookieStore.get(cookieKey)) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const safeChoice = choice === 'נגד' ? 'נגד' : 'בעד';
    const safeBet = Math.max(0, Math.min(100, Number.isFinite(Number(bet)) ? Math.round(Number(bet)) : 50));

    if (questionId !== 'default-id') {
      await prisma.question.update({
        where: { id: questionId },
        data: safeChoice === 'בעד' ? { votesFor: { increment: 1 } } : { votesAgainst: { increment: 1 } },
      });
    }

    cookieStore.set(cookieKey, JSON.stringify({ choice: safeChoice, bet: safeBet }), {
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[api/vote] error:', error);
    return NextResponse.json({ error: 'Error' }, { status: 500 });
  }
}
