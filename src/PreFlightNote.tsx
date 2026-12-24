import { CheckCircle2, ExternalLink, FolderOpen, ListChecks, UserCheck } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { PreFlightGuide } from "./preFlightGuides";

const TONE_STYLES = {
  emerald: {
    box: "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-100",
    boxDark: "bg-emerald-500/15 border-emerald-500/35 text-emerald-100",
    badge: "bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/35",
    badgeDark: "bg-emerald-600/25 text-emerald-200 border-emerald-500/40",
    autoHeading: "text-emerald-700 dark:text-emerald-300",
    autoHeadingDark: "text-emerald-300",
    userHeading: "text-amber-800 dark:text-amber-300",
    userHeadingDark: "text-amber-300",
    divider: "border-black/10 dark:border-white/10",
    dividerDark: "border-white/10",
  },
  blue: {
    box: "bg-blue-500/10 border-blue-500/30 text-slate-900 dark:text-blue-100",
    boxDark: "bg-blue-500/15 border-blue-500/35 text-blue-100",
    badge: "bg-blue-600/20 text-blue-800 dark:text-blue-300 border-blue-500/35",
    badgeDark: "bg-blue-600/25 text-blue-200 border-blue-500/40",
    autoHeading: "text-emerald-700 dark:text-emerald-300",
    autoHeadingDark: "text-emerald-300",
    userHeading: "text-amber-800 dark:text-amber-300",
    userHeadingDark: "text-amber-300",
    divider: "border-black/10 dark:border-white/10",
    dividerDark: "border-white/10",
  },
  amber: {
    box: "bg-amber-500/10 border-amber-500/35 text-stone-900 dark:text-amber-100",
    boxDark: "bg-amber-500/15 border-amber-500/40 text-amber-100",
    badge: "bg-amber-600/20 text-amber-900 dark:text-amber-300 border-amber-500/35",
    badgeDark: "bg-amber-600/25 text-amber-200 border-amber-500/40",
    autoHeading: "text-emerald-700 dark:text-emerald-300",
    autoHeadingDark: "text-emerald-300",
    userHeading: "text-amber-800 dark:text-amber-300",
    userHeadingDark: "text-amber-300",
    divider: "border-black/10 dark:border-white/10",
    dividerDark: "border-white/10",
  },
};

export async function safeOpenOfficialSite(url: string) {
  try {
    if (typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__) {
      await openUrl(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

export default function PreFlightNote({
  guide,
  officialSite,
  onPickLocalIso,
  showManualButtons = false,
  compact = false,
  darkSurface = false,
}: {
  guide: PreFlightGuide;
  officialSite?: string;
  onPickLocalIso?: () => void;
  showManualButtons?: boolean;
  compact?: boolean;
  darkSurface?: boolean;
}) {
  const styles = TONE_STYLES[guide.tone];
  const autoPct = guide.totalCount > 0 ? Math.round((guide.autoCount / guide.totalCount) * 100) : 0;

  return (
    <div
      className={`rounded-xl border ${darkSurface ? styles.boxDark : styles.box} ${compact ? "p-3" : "p-3.5"} text-left`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header + Honest Auto/Manual Ratio Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <ListChecks className="w-3.5 h-3.5 shrink-0" />
          <span>{guide.title}</span>
        </div>
        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${darkSurface ? styles.badgeDark : styles.badge}`}>
          {guide.badge}
        </span>
      </div>

      {/* Visual Split Bar: App vs User */}
      <p className="text-[10px] opacity-85 mb-1.5">{guide.summary}</p>
      <div className="w-full h-1.5 rounded-full bg-amber-500/30 overflow-hidden mb-2.5" aria-label={`Automation coverage ${autoPct}%`}>
        <div
          className="h-full bg-emerald-500 transition-all"
          style={{ width: `${autoPct}%` }}
        />
      </div>

      {/* Two Honest Lists: What App Automates vs What You Do */}
      <div className="space-y-2">
        <div>
          <div className={`flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider mb-1 ${darkSurface ? styles.autoHeadingDark : styles.autoHeading}`}>
            <CheckCircle2 className="w-3 h-3 shrink-0" />
            <span>OSwitch Automates ({guide.autoCount})</span>
          </div>
          <ul className="space-y-0.5 text-[11px] leading-snug opacity-90 pl-4 list-disc">
            {guide.appSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ul>
        </div>

        <div className={`pt-1.5 border-t ${darkSurface ? styles.dividerDark : styles.divider}`}>
          <div className={`flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider mb-1 ${darkSurface ? styles.userHeadingDark : styles.userHeading}`}>
            <UserCheck className="w-3 h-3 shrink-0" />
            <span>You Do ({guide.userCount})</span>
          </div>
          {guide.userSteps.length === 0 ? (
            <p className={`text-[11px] font-medium pl-4 ${darkSurface ? styles.autoHeadingDark : styles.autoHeading}`}>
              0 manual steps required — pure 1-click flow.
            </p>
          ) : (
            <ol className="list-decimal list-inside space-y-0.5 text-[11px] leading-snug opacity-95 font-medium">
              {guide.userSteps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {showManualButtons && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {officialSite && (
            <button
              type="button"
              onClick={() => safeOpenOfficialSite(officialSite)}
              className="px-2.5 py-1.5 rounded-lg bg-stone-900/10 hover:bg-stone-900/20 dark:bg-white/10 dark:hover:bg-white/20 text-[11px] font-semibold flex items-center gap-1 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Open Official Site</span>
            </button>
          )}
          {onPickLocalIso && (
            <button
              type="button"
              onClick={onPickLocalIso}
              className="px-2.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <FolderOpen className="w-3 h-3" />
              <span>Link Local ISO</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
