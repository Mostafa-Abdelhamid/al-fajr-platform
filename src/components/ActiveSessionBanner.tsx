"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/i18n/LocaleProvider";
import { makeT } from "@/i18n/t";
import { teacher as teacherDict } from "@/i18n/dictionaries/teacher";

const POLL_MS = 15000;

export default function ActiveSessionBanner({ initialSessionId }: { initialSessionId: string | null }) {
  const { locale } = useLocale();
  const t = makeT(teacherDict, locale);
  const [sessionId, setSessionId] = useState(initialSessionId);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch("/api/teacher/current-session");
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setSessionId(data.sessionId ?? null);
      } catch {
        // Silently skip a failed poll — it'll just retry on the next tick.
      }
    }

    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (!sessionId) return null;

  return (
    <Link
      href={`/session/${sessionId}`}
      className="animate-fade-up block bg-green-50 border-2 border-green-200 rounded-2xl p-5 hover:border-green-400 transition flex items-center justify-between gap-4 flex-wrap"
    >
      <p className="font-extrabold text-green-800">{t("activeSessionBannerTitle")}</p>
      <span className="bg-green-600 text-white font-bold text-sm px-5 py-2.5 rounded-xl">
        {t("activeSessionBannerAction")}
      </span>
    </Link>
  );
}
