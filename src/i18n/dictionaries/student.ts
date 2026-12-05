import type { Locale } from "../config";

export const student = {
  ar: {
    welcome: "أهلًا بك، {name}",
    dashboardSubtitle: "إليك ملخص نشاطك اليوم.",
    myCertificatesLink: "شهاداتي",
    pointsLabel: "النقاط",
    streakLabel: "المتتالية",
    streakSuffix: " يوم",
    completedSessionsLabel: "حصص مكتملة",
    badgesLabel: "الشارات",
    nextSessionLabel: "حصتك القادمة",
    withTeacher: "مع",
    sessionFocusPrefix: "محور الحصة:",
    noUpcomingTitle: "لا توجد حصص قادمة بعد",
    noUpcomingSubtitle: "ابدأ حصتك الأولى الآن.",
    enterSession: "ادخل الحصة",
    bookNow: "ابدأ حصة الآن",
    progressTitle: "تقدمي في الحفظ والمراجعة",
    progressEmpty: "سيظهر تقدمك هنا بعد أول حصة مع معلمك.",
    badgesTitle: "شاراتي",
    badgesEmpty: "أكمل حصتك الأولى لتحصل على أول شارة.",
    historyTitle: "سجل الحصص السابقة",
    historyEmpty: "لا توجد حصص سابقة بعد.",
    teacherNotePrefix: "ملاحظة المعلم:",

    bookPageTitle: "ابدأ حصة مع معلم",
    bookPageSubtitle: "اختر المعلم المناسب لك وادخل مباشرة إذا كان متاحًا الآن.",
    noTeachersYet: "لا يوجد معلمون مسجلون بعد.",

    filterByQiraat: "تصفية حسب القراءة:",
    allOption: "الكل",
    noTeachersForQiraat: "لا يوجد معلمون لهذه القراءة حاليًا.",

    reviewsSuffix: "تقييم",
    yearsExperienceSuffix: "سنوات خبرة",

    availableNowLabel: "متاح الآن",
    busyNowLabel: "مشغول الآن",
    outsideHoursLabel: "خارج أوقات التواجد",
    focusQuestion: "ما الذي تريد التركيز عليه؟ (اختياري)",
    focusPlaceholder: "مثال: سورة البقرة، مراجعة التجويد...",
    enterNowButton: "ادخل الآن",
    enteringInProgress: "جارٍ الدخول",
    enterFailedDefault: "تعذر الدخول",
  },
  en: {
    welcome: "Welcome, {name}",
    dashboardSubtitle: "Here's a summary of your activity today.",
    myCertificatesLink: "My Certificates",
    pointsLabel: "Points",
    streakLabel: "Streak",
    streakSuffix: " day",
    completedSessionsLabel: "Completed Sessions",
    badgesLabel: "Badges",
    nextSessionLabel: "Your next session",
    withTeacher: "with",
    sessionFocusPrefix: "Session focus:",
    noUpcomingTitle: "No upcoming sessions yet",
    noUpcomingSubtitle: "Start your first session now.",
    enterSession: "Join Session",
    bookNow: "Start a Session Now",
    progressTitle: "My Memorization & Review Progress",
    progressEmpty: "Your progress will appear here after your first session with your teacher.",
    badgesTitle: "My Badges",
    badgesEmpty: "Complete your first session to earn your first badge.",
    historyTitle: "Past Sessions History",
    historyEmpty: "No past sessions yet.",
    teacherNotePrefix: "Teacher's note:",

    bookPageTitle: "Start a Session with a Teacher",
    bookPageSubtitle: "Choose the right teacher for you, and join directly if they're available right now.",
    noTeachersYet: "No teachers registered yet.",

    filterByQiraat: "Filter by qira'a:",
    allOption: "All",
    noTeachersForQiraat: "No teachers available for this qira'a currently.",

    reviewsSuffix: "reviews",
    yearsExperienceSuffix: "years of experience",

    availableNowLabel: "Available now",
    busyNowLabel: "Busy now",
    outsideHoursLabel: "Outside availability hours",
    focusQuestion: "What would you like to focus on? (optional)",
    focusPlaceholder: "e.g. Surah Al-Baqarah, Tajweed review...",
    enterNowButton: "Enter Now",
    enteringInProgress: "Entering",
    enterFailedDefault: "Couldn't enter the session",
  },
} as const;

export function progressStatusLabel(status: string, locale: Locale): string {
  if (locale === "en") {
    if (status === "مكتمل") return "Completed";
    if (status === "مراجعة") return "In Review";
    return "In Progress";
  }
  return status;
}
