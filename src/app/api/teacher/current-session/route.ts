import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Tiny polling endpoint for ActiveSessionBanner — lets a teacher's dashboard
// notice a student dropped in without a full page refresh.
export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ sessionId: null }, { status: 401 });
  }

  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: { currentSessionId: true },
  });

  return NextResponse.json({ sessionId: profile?.currentSessionId ?? null });
}
