// app/api/getManagers/route.ts

import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const managers = await prisma.user.findMany({
      where: {
        role: 'MANAGER',
      },
      select: {
        name: true,
      },
    });
    return NextResponse.json(managers);
  } catch (error) {
    console.error('Error fetching managers:', error);
    return NextResponse.error();
  }
}
