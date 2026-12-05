"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/i18n/LocaleProvider";
import { makeT } from "@/i18n/t";
import { student } from "@/i18n/dictionaries/student";
import LoadingDots from "./LoadingDots";
import { useToast } from "./ToastProvider";

type Teacher = {
  id: string;
  name: string;
  avatarEmoji: string;
  qiraat: string[];
  bio: string;
  yearsExperience: number;
  rating: number;
  ratingCount: number;
};

export type TeacherLiveStatus = "available" | "busy" | "outsideHours";

export default function BookingCard({ teacher, status }: { teacher: Teacher; status: TeacherLiveStatus }) {
  const router = useRouter();
  const { locale } = useLocale();
  const t = makeT(student, locale);
  const { showToast } = useToast();
  const [surahFocus, setSurahFocus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleEnterNow() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/sessions/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teacherId: teacher.id, surahFocus }),
    });
    const data = await res.json();
    if (!res.ok) {
      const message = data.error || t("enterFailedDefault");
      setError(message);
      showToast(message, "error");
      setLoading(false);
      router.refresh();
      return;
    }
    router.push(`/session/${data.sessionId}`);
  }

  const badge =
    status === "available"
      ? { label: t("availableNowLabel"), cls: "bg-green-50 text-green-700 border-green-200" }
      : status === "busy"
      ? { label: t("busyNowLabel"), cls: "bg-amber-50 text-amber-700 border-amber-200" }
      : { label: t("outsideHoursLabel"), cls: "bg-gray-100 text-muted border-gray-200" };

  return (
    <div className="hover-lift bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex gap-3">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-2xl">
            {teacher.avatarEmoji}
          </div>
          <div>
            <h3 className="font-extrabold text-night">{teacher.name}</h3>
            <p className="text-sm text-dawn font-semibold">{teacher.qiraat.join("، ")}</p>
            <p className="text-xs text-muted mt-1 max-w-sm">{teacher.bio}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted">
              <span>{teacher.rating.toFixed(1)} ({teacher.ratingCount} {t("reviewsSuffix")})</span>
              <span>{teacher.yearsExperience} {t("yearsExperienceSuffix")}</span>
            </div>
          </div>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-xl border ${badge.cls}`}>{badge.label}</span>
      </div>

      {status === "available" && (
        <div className="mt-5 border-t pt-5 animate-fade-up">
          <label className="block text-sm font-bold text-night mb-2">{t("focusQuestion")}</label>
          <input
            value={surahFocus}
            onChange={(e) => setSurahFocus(e.target.value)}
            placeholder={t("focusPlaceholder")}
            className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm mb-4 focus:border-dawn focus:outline-none"
          />

          {error && <p className="text-sm text-red-600 font-semibold mb-3">{error}</p>}

          <button
            onClick={handleEnterNow}
            disabled={loading}
            className="w-full sm:w-auto bg-night text-white font-bold px-6 py-3 rounded-xl text-sm hover:-translate-y-0.5 transition disabled:opacity-50"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                {t("enteringInProgress")}
                <LoadingDots />
              </span>
            ) : (
              t("enterNowButton")
            )}
          </button>
        </div>
      )}
    </div>
  );
}
