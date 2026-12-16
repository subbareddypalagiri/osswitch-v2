import { ExternalLink, FolderOpen, ListChecks } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { PreFlightGuide } from "./preFlightGuides";

const TONE_STYLES = {
  emerald: {
    box: "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-100",
    badge: "bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/30",
  },
  blue: {
    box: "bg-blue-500/10 border-blue-500/30 text-slate-900 dark:text-blue-100",
    badge: "bg-blue-600/20 text-blue-800 dark:text-blue-300 border-blue-500/30",
  },
  amber: {
    box: "bg-amber-500/10 border-amber-500/35 text-stone-900 dark:text-amber-100",
    badge: "bg-amber-600/20 text-amber-900 dark:text-amber-300 border-amber-500/35",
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
}: {
  guide: PreFlightGuide;
  officialSite?: string;
  onPickLocalIso?: () => void;
  showManualButtons?: boolean;
  compact?: boolean;
}) {
  const styles = TONE_STYLES[guide.tone];

  return (
    <div
      className={`rounded-xl border ${styles.box} ${compact ? "p-3" : "p-3.5"} text-left`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <ListChecks className="w-3.5 h-3.5 shrink-0" />
          <span>{guide.title}</span>
        </div>
        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${styles.badge}`}>
          {guide.badge}
        </span>
      </div>

      <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed opacity-90">
        {guide.steps.map((step, idx) => (
          <li key={idx}>{step}</li>
        ))}
      </ol>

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
