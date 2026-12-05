import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createVideoRoom } from "@/lib/daily";
import { isWithinAvailability, isTeacherFreeNow } from "@/lib/teacherAvailability";
import { getLocale } from "@/i18n/getLocale";
import { makeT } from "@/i18n/t";
import { apiMessages } from "@/i18n/dictionaries/apiMessages";

// Starts a drop-in session right now — no advance booking. The student picks
// a teacher who is currently within their declared availability hours and
// not already with another student, and this creates+enters a session
// immediately.
export async function POST(req: NextRequest) {
  const locale = await getLocale();
  const t = makeT(apiMessages, locale);

  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") {
    return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
  }

  const { teacherId, surahFocus } = await req.json();
  if (!teacherId) {
    return NextResponse.json({ error: t("missingData") }, { status: 400 });
  }

  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: teacherId },
    include: { availability: true },
  });
  if (!profile) {
    return NextResponse.json({ error: t("profileNotFound") }, { status: 404 });
  }

  const now = new Date();

  if (!isWithinAvailability(profile.availability, now)) {
    return NextResponse.json({ error: t("teacherOutsideHours") }, { status: 409 });
  }
  if (!(await isTeacherFreeNow(profile, now))) {
    return NextResponse.json({ error: t("teacherBusy") }, { status: 409 });
  }

  const end = new Date(now.getTime() + 4 * 60 * 60 * 1000); // technical ceiling only — see plan notes
  const baseId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const roomName = await createVideoRoom(baseId, end);

  const session = await prisma.session.create({
    data: {
      studentId: user.id,
      teacherId,
      startAt: now,
      endAt: end,
      roomName,
      surahFocus: surahFocus || "",
    },
  });

  // Atomic claim: only one concurrent request can win this update, so this
  // is what actually prevents two students starting with the same teacher
  // at once — the checks above are just a fast pre-check for the common case.
  const claimed = await prisma.teacherProfile.updateMany({
    where: { id: profile.id, currentSessionId: null },
    data: { currentSessionId: session.id },
  });

  if (claimed.count === 0) {
    await prisma.session.delete({ where: { id: session.id } });
    return NextResponse.json({ error: t("teacherBusy") }, { status: 409 });
  }

  return NextResponse.json({ ok: true, sessionId: session.id });
}
