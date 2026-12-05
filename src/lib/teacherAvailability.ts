import { prisma } from "./prisma";

type AvailabilityWindow = { dayOfWeek: number; startTime: string; endTime: string };

// The whole platform runs on a single fixed timezone (Asia/Riyadh, UTC+3,
// no DST) rather than per-user timezones, so availability windows like
// "16:00" always mean 16:00 Gulf time regardless of the server's own local
// timezone (Render runs containers in UTC).
const GULF_OFFSET_MS = 3 * 60 * 60 * 1000;

// Is `now` inside one of this teacher's weekly office-hour windows?
export function isWithinAvailability(availability: AvailabilityWindow[], now: Date = new Date()): boolean {
  const gulfNow = new Date(now.getTime() + GULF_OFFSET_MS);
  const dow = gulfNow.getUTCDay();
  const nowMinutes = gulfNow.getUTCHours() * 60 + gulfNow.getUTCMinutes();

  return availability.some((w) => {
    if (w.dayOfWeek !== dow) return false;
    const [startH, startM] = w.startTime.split(":").map(Number);
    const [endH, endM] = w.endTime.split(":").map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return nowMinutes >= startMinutes && nowMinutes < endMinutes;
  });
}

// Is this teacher currently free to take a drop-in student? False if a
// live instant session has already claimed them (`currentSessionId`), or if
// a legacy pre-booked session's scheduled time has already arrived (so a
// teacher mid-appointment doesn't look free to new drop-ins, even though
// that booking didn't go through the atomic claim below).
export async function isTeacherFreeNow(teacherProfile: { id: string; userId: string; currentSessionId: string | null }, now: Date = new Date()): Promise<boolean> {
  if (teacherProfile.currentSessionId) return false;

  const legacyBusy = await prisma.session.findFirst({
    where: { teacherId: teacherProfile.userId, status: "SCHEDULED", startAt: { lte: now } },
  });
  return !legacyBusy;
}
