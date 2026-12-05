import { prisma } from "@/lib/prisma";
import { isWithinAvailability, isTeacherFreeNow } from "@/lib/teacherAvailability";
import TeacherList from "@/components/TeacherList";
import type { TeacherLiveStatus } from "@/components/BookingCard";
import { getLocale } from "@/i18n/getLocale";
import { makeT } from "@/i18n/t";
import { student } from "@/i18n/dictionaries/student";

const STATUS_PRIORITY: Record<TeacherLiveStatus, number> = { available: 0, busy: 1, outsideHours: 2 };

export default async function BookPage() {
  const locale = await getLocale();
  const t = makeT(student, locale);

  const teachers = await prisma.teacherProfile.findMany({
    include: { user: true, availability: true },
  });

  const now = new Date();
  const teacherData = await Promise.all(
    teachers.map(async (profile) => {
      let status: TeacherLiveStatus;
      if (!isWithinAvailability(profile.availability, now)) {
        status = "outsideHours";
      } else if (!(await isTeacherFreeNow(profile, now))) {
        status = "busy";
      } else {
        status = "available";
      }

      return {
        id: profile.userId,
        name: profile.user.name,
        avatarEmoji: profile.user.avatarEmoji,
        qiraat: profile.qiraat,
        bio: profile.bio,
        yearsExperience: profile.yearsExperience,
        rating: profile.rating,
        ratingCount: profile.ratingCount,
        status,
      };
    })
  );

  teacherData.sort((a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]);

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-extrabold text-night">{t("bookPageTitle")}</h1>
        <p className="text-muted mt-1">{t("bookPageSubtitle")}</p>
      </div>

      {teacherData.length === 0 ? (
        <p className="text-muted text-sm">{t("noTeachersYet")}</p>
      ) : (
        <TeacherList teachers={teacherData} />
      )}
    </div>
  );
}
