import { useState, useEffect, memo, useRef } from "react";
import { OS_CATALOG } from "./constants";
import { OSLogo } from "./Logo";
import { invoke } from "@tauri-apps/api/core";
import { listen, UnlistenFn, Event } from "@tauri-apps/api/event";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import { openUrl } from "@tauri-apps/plugin-opener";
import { getPreFlightGuide, isCloudImageUrl } from "./preFlightGuides";
import PreFlightNote from "./PreFlightNote";

// Safety guard: Tauri APIs only work inside the desktop app, not in a browser
const isTauri = () => typeof window !== 'undefined' && !!(window as any).__TAURI_INTERNALS__;

interface TelemetryData {
  mbps: number;
  downloaded_mb: number;
  total_mb: number;
  pct: number;
  chunks: number[];
  sha256: string;
  is_accelerated: boolean;
  eta_seconds?: number;
  stage?: string;
  stage_index?: number;
}

interface UsbDriveInfo {
  device_id: string;
  name: string;
  drive_letter?: string;
  size_gb: number;
  bus_type: string;
}

interface PreflightSafetyResult {
  can_proceed: boolean;
  ac_power_ok: boolean;
  bitlocker_active: boolean;
  c_drive_free_gb: number;
  max_shrinkable_gb: number;
  requested_space_gb: number;
  esp_free_mb: number;
  wifi_adapter?: string;
  wifi_vendor?: string;
  largest_free_drive?: string;
  largest_free_gb?: number;
  messages: string[];
}

interface BiosKeyHint {
  vendor: string;
  boot_menu_key: string;
  bios_setup_key: string;
  secure_boot_path: string;
}

export const InstallProgressBar = memo(function InstallProgressBar() {
  const [progress, setProgress] = useState({ i: 0, text: "", total: 1 });
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);

  useEffect(() => {
    let unlistenProg: UnlistenFn | null = null;
    let unlistenTelem: UnlistenFn | null = null;
    let isMounted = true;
    if (!isTauri()) return;

    listen("install-progress", (e: Event<{i: number, text: string, total: number}>) => {
      if (isMounted) setProgress(e.payload);
    }).then(u => { if (isMounted) unlistenProg = u; else u(); });

    listen("download-telemetry", (e: Event<TelemetryData>) => {
      if (isMounted) setTelemetry(e.payload);
    }).then(u => { if (isMounted) unlistenTelem = u; else u(); });

    return () => {
      isMounted = false;
      if (unlistenProg) unlistenProg();
      if (unlistenTelem) unlistenTelem();
    };
  }, []);

  const percentage = Math.min(100, Math.max(0, (progress.i / (progress.total || 1)) * 100));

  return (
    <div className="flex flex-col items-center w-full">
      {/* Sleek Steam/Vercel-Style Live Telemetry Dashboard */}
      {telemetry && telemetry.is_accelerated && (
        <div className="w-full max-w-xl bg-slate-900/90 backdrop-blur-md rounded-2xl p-6 border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.2)] mb-8 animate-[fadeIn_0.3s_ease-out]">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
              </span>
              <span className="text-cyan-400 font-bold text-xs sm:text-sm tracking-wider uppercase font-mono">8-Stream Accelerator Active</span>
            </div>
            <div className="text-right font-mono flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                {(telemetry.mbps || 0).toFixed(1)}
              </span>
              <span className="text-xs text-slate-400 font-bold">MB/s</span>
            </div>
          </div>

          {/* 8 Parallel Worker Stream Progress Bars */}
          <div className="grid grid-cols-8 gap-2 mb-4">
            {(telemetry.chunks && telemetry.chunks.length === 8 ? telemetry.chunks : [0,0,0,0,0,0,0,0]).map((chunkPct, idx) => (
              <div key={idx} className="flex flex-col gap-1 items-center">
                <div className="w-full bg-slate-800/80 rounded-lg h-14 overflow-hidden relative border border-cyan-500/20">
                  <div 
                    className="w-full bg-gradient-to-t from-cyan-500 via-blue-500 to-purple-500 rounded-lg transition-all duration-300 absolute bottom-0 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                    style={{ height: `${chunkPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-400 font-bold">S{idx + 1}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-between items-center gap-2 text-xs font-mono text-slate-400 border-t border-slate-800 pt-3">
            <span>{(telemetry.downloaded_mb || 0).toFixed(0)} MB / {(telemetry.total_mb || 0).toFixed(0)} MB ({telemetry.pct || 0}%)</span>
            <span className="text-emerald-400 flex items-center gap-1 font-semibold">
              🔒 SHA256 Stream Guard Active
            </span>
          </div>
        </div>
      )}

      <p className="text-cyan-400 mb-6 font-mono break-all text-center max-w-xl px-4 text-sm font-medium">
        {telemetry?.stage || progress.text || "Running provisioning sequence..."}
      </p>
      
      <div className="w-full max-w-md bg-white/5 rounded-full h-3 mb-6 overflow-hidden border border-black/10 dark:border-white/10 relative">
        <div 
          className="bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 h-full origin-left transition-all duration-200 ease-out shadow-[0_0_15px_rgba(6,182,212,0.6)]" 
          style={{ width: `${Math.min(100, Math.max(0, telemetry ? telemetry.pct : percentage))}%` }}
        />
      </div>
    </div>
  );
});

export default function StepInstall({ 
  onNext: _onNext, 
  onBack,
  selectedOS,
  selectedIntents,
  selectedEditions = {},
  selectedBundles,
  selectedTools = [],
  backupEnabled,
  catalog,
  isInstalling,
  setIsInstalling,
  osSpace,
  userName = "archer",
  userPassword = "password123",
  hostName = "oswitch-pc",
  localIsoPaths = {},
  setLocalIsoPaths
}: { 
  onNext: () => void, 
  onBack: () => void,
  selectedOS: string[],
  selectedIntents: Record<string, string>,
  selectedEditions?: Record<string, string>,
  selectedBundles: string[],
  selectedTools?: string[],
  backupEnabled: boolean,
  catalog: any[],
  isInstalling: boolean,
  setIsInstalling: (b: boolean) => void,
  osSpace: number,
  userName?: string,
  userPassword?: string,
  hostName?: string,
  localIsoPaths?: Record<string, string>,
  setLocalIsoPaths?: React.Dispatch<React.SetStateAction<Record<string, string>>>
}) {
  const targets = selectedOS.filter(id => id !== 'windows');
  const [activeTab, setActiveTab] = useState(targets.length > 0 ? targets[0] : "tools_only");
  const [installStatus, setInstallStatus] = useState<Record<string, { status: "success" | "error" | "idle", message?: string }>>({});
  const [safetyPromptState, setSafetyPromptState] = useState<{show: boolean, id: string, path?: string, accepted: boolean}>({show: false, id: "", accepted: false});
  const [usbPromptState, setUsbPromptState] = useState<{show: boolean, id: string, path?: string, detected: boolean}>({show: false, id: "", detected: false});
  const [connectedUsbs, setConnectedUsbs] = useState<UsbDriveInfo[]>([]);
  const [safetyCheck, setSafetyCheck] = useState<PreflightSafetyResult | null>(null);
  const [biosKeys, setBiosKeys] = useState<BiosKeyHint | null>(null);
  const [isCheckingSafety, setIsCheckingSafety] = useState(false);
  const [autoCarveSpace, setAutoCarveSpace] = useState(true);
  const [installDesktop, setInstallDesktop] = useState(false);
  const [preCarveNotice, setPreCarveNotice] = useState<string | null>(null);
  const [fallbackMode, setFallbackMode] = useState<{active: boolean, url: string, id: string}>({active: false, url: "", id: ""});
  const [bundleProgress, setBundleProgress] = useState<Record<string, string>>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // AI Integration States
  const [apiKey, setApiKey] = useState(() => {
    try { return typeof window !== "undefined" && typeof window.localStorage?.getItem === "function" ? window.localStorage.getItem("gemini_api_key") || "" : ""; } catch { return ""; }
  });
  const [modelsList, setModelsList] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [liveLog, setLiveLog] = useState("");
  const [telemetry, setTelemetry] = useState<{
    mbps: number;
    downloaded_mb: number;
    total_mb: number;
    pct: number;
    chunks: number[];
    sha256: string;
    is_accelerated: boolean;
    eta_seconds?: number;
    stage?: string;
    stage_index?: number;
  } | null>(null);
  
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let unlisten: UnlistenFn | null = null;
    let unlistenLog: UnlistenFn | null = null;
    let unlistenTelemetry: UnlistenFn | null = null;
    let isMounted = true;
    if (!isTauri()) return;
    
    listen("bundle-progress", (event: Event<{id: string, status: string}>) => {
      if (isMounted) {
        setBundleProgress(prev => ({ ...prev, [event.payload.id]: event.payload.status }));
      }
    }).then(un => { if (isMounted) unlisten = un; else un(); }).catch(console.error);

    listen("install-progress", (event: Event<{i: number, text: string, total: number}>) => {
      if (isMounted) {
        setLiveLog(event.payload.text);
      }
    }).then(un => { if (isMounted) unlistenLog = un; else un(); }).catch(console.error);

    listen("download-telemetry", (event: Event<any>) => {
      if (isMounted) {
        setTelemetry(event.payload);
      }
    }).then(un => { if (isMounted) unlistenTelemetry = un; else un(); }).catch(console.error);

    return () => {
      isMounted = false;
      if (unlisten) unlisten();
      if (unlistenLog) unlistenLog();
      if (unlistenTelemetry) unlistenTelemetry();
    };
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("gemini_api_key");
    if (saved && saved.trim()) {
      setApiKey(saved.trim());
      invoke<string[]>("get_gemini_models", { apiKey: saved.trim() })
        .then(models => {
          setModelsList(models);
          if (models.length > 0) setSelectedModel(models[0]);
        })
        .catch(() => {});
    }
  }, []);

  // Run safety preflight check strictly ONCE on mount (not in a loop)
  useEffect(() => {
    if (!isTauri() || isInstalling) return;
    let isMounted = true;
    setIsCheckingSafety(true);
    invoke<PreflightSafetyResult>('run_preflight_safety_check', { osSpaceGb: osSpace })
      .then(safety => {
        if (isMounted) setSafetyCheck(safety);
      })
      .catch(err => console.error("Failed to run safety check:", err))
      .finally(() => {
        if (isMounted) setIsCheckingSafety(false);
      });

    invoke<BiosKeyHint>('get_bios_boot_keys')
      .then(keys => {
        if (isMounted) setBiosKeys(keys);
      })
      .catch(() => {});

    return () => { isMounted = false; };
  }, [osSpace]);

  // Lightweight USB detection polling ONLY while USB modal is open and not yet detected
  useEffect(() => {
    if (!usbPromptState.show || usbPromptState.detected || isInstalling || !isTauri()) return;
    let isMounted = true;

    const pollUsb = async () => {
      try {
        const usbs = await invoke<UsbDriveInfo[]>('get_connected_usb_drives');
        if (isMounted && usbs && usbs.length > 0) {
          setConnectedUsbs(usbs);
          setUsbPromptState(prev => ({ ...prev, detected: true }));
        }
      } catch (err) {
        console.error("Failed to query USB drives:", err);
      }
    };

    pollUsb();
    const interval = setInterval(pollUsb, 4000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [usbPromptState.show, usbPromptState.detected, isInstalling]);

  const fetchAiModels = async (keyOverride?: string) => {
    const keyToUse = keyOverride || apiKey;
    if (!keyToUse.trim()) {
      setAiError("Please enter a Gemini API Key first.");
      return;
    }
    localStorage.setItem("gemini_api_key", keyToUse.trim());
    try {
      setFetchingModels(true);
      setAiError(null);
      const models: string[] = await invoke("get_gemini_models", { apiKey: keyToUse.trim() });
      setModelsList(models);
      if (models.length > 0) setSelectedModel(models[0]);
    } catch (e: any) {
      setAiError(e.toString());
    } finally {
      setFetchingModels(false);
    }
  };

  const checkAiForError = async (errMsg: string) => {
    const keyToUse = apiKey.trim() || localStorage.getItem("gemini_api_key") || "";
    if (!keyToUse) {
      setAiSuggestion("💡 Gemini AI Auto-Fix Ready: Paste your API key above to instantly diagnose and auto-resolve this error.");
      return;
    }
    try {
      const model = selectedModel ? selectedModel.replace('models/', '') : "gemini-2.5-flash";
      const suggestion: string = await invoke("ai_fix", { 
        errorMsg: errMsg, 
        apiKey: keyToUse,
        model: model 
      });
      setAiSuggestion(suggestion);
    } catch(e) {
      console.error("AI check failed:", e);
    }
  };

  const handlePickLocalIsoForActive = async () => {
    try {
      const meta = await invoke<any>("pick_local_iso");
      if (meta && meta.path && activeTab) {
        if (setLocalIsoPaths) {
          setLocalIsoPaths(prev => ({ ...prev, [activeTab]: meta.path }));
        }
      }
    } catch (err) {
      console.error("Error picking local ISO:", err);
    }
  };

  const runInstall = async (id: string, localIsoPath?: string) => {
    const effectivePath = localIsoPath || localIsoPaths?.[id];
    try {
      const intent = selectedIntents[id] || "micro_vm";
      // tools_only mode: skip all OS-related prompts, go straight to package install
      if (id === "tools_only") {
        await executeInstall(id, effectivePath);
        return;
      }
      if (intent === "baremetal_grub") {
        setSafetyPromptState({show: true, id, path: effectivePath, accepted: false});
        return;
      }
      if (intent === "usb_flash" || intent === "usb_live" || intent === "usb_installer") {
        setUsbPromptState({show: true, id, path: effectivePath, detected: false});
        return;
      }
      await executeInstall(id, effectivePath);
    } catch (e: any) {
      alert("CRASH in runInstall: " + e.toString());
    }
  };

  const executeInstall = async (id: string, localIsoPath?: string) => {
    if (!isTauri()) {
      setInstallStatus(prev => ({ ...prev, [id]: { status: "error", message: "Please open the OSwitch desktop app, not a browser. Tauri APIs are not available in browser mode." } }));
      return;
    }
    let iso_url = "";
    try {
      setIsInstalling(true);
      setInstallStatus(prev => ({ ...prev, [id]: { status: "idle", message: "" } })); // clear previous
      setFallbackMode({active: false, url: "", id: ""});

      if (backupEnabled) {
        await invoke("backup_system");
      }

      const intent = selectedIntents[id] || "micro_vm";
      const catalogEntry = catalog.find(o => o.id === id);
      const selectedEditionId = selectedEditions?.[id];
      const editionObj = catalogEntry?.editions?.find((e: any) => e.id === selectedEditionId) || (catalogEntry?.editions && catalogEntry.editions.length > 0 ? catalogEntry.editions[0] : null);
      const effectivePath = localIsoPath || localIsoPaths?.[id];
      iso_url = effectivePath || editionObj?.isoUrl || catalogEntry?.isoUrl || "";
      
      // Step 1: Install OS (Skip if tools_only)
      if (id !== "tools_only") {
        await invoke("install_os", { 
          id: id, 
          intent: intent, 
          isoUrl: iso_url, 
          osSpace: osSpace,
          frugalKernel: catalogEntry?.frugalKernel,
          frugalInitrd: catalogEntry?.frugalInitrd,
          frugalAppend: catalogEntry?.frugalAppend,
          username: userName,
          password: userPassword,
          hostname: hostName,
          installDesktop: installDesktop
        });
      }
      

      // Step 2: Install Packages (Bundles + Tools) with multi-tier metadata
      const packagesToInstallIds = [...selectedBundles, ...(selectedTools || [])];
      if (packagesToInstallIds.length > 0) {
          setInstallStatus(prev => ({ ...prev, [id]: { status: "idle", message: "Universal Provisioning: Installing tools..." } }));
          
          let toolsCatalog: { tools: any[] } = { tools: [] };
          try {
            const res = await fetch('/tools-catalog.json');
            toolsCatalog = await res.json();
          } catch(err) {
            console.error("Failed to fetch tool catalog:", err);
          }

          const packagesPayload = packagesToInstallIds.map(pkgId => {
            const tool = toolsCatalog.tools?.find((t: any) => t.wingetId === pkgId || t.id === pkgId);
            if (tool) {
              return {
                id: tool.id || pkgId,
                name: tool.name || pkgId,
                wingetId: tool.wingetId || pkgId,
                directDownloadUrl: tool.directDownloadUrl || null,
                installerType: tool.installerType || null,
                silentArgs: tool.silentArgs || null
              };
            }
            return {
              id: pkgId,
              name: pkgId,
              wingetId: pkgId,
              directDownloadUrl: null,
              installerType: null,
              silentArgs: null
            };
          });

          const currentKey = apiKey.trim() || localStorage.getItem("gemini_api_key") || "";
          const res = await invoke("install_packages", { 
            packages: packagesPayload, 
            targetOs: id === "tools_only" ? null : id, 
            intent: id === "tools_only" ? null : intent, 
            apiKey: currentKey, 
            aiModel: selectedModel ? selectedModel.replace("models/", "") : "gemini-2.5-flash" 
          }) as string;
          
          if (res.includes("Completed with errors")) {
             setInstallStatus(prev => ({ ...prev, [id]: { status: "error", message: res } }));
             checkAiForError(res);
             setIsInstalling(false);
             return;
          }
      }
      
    } catch (e: unknown) {
      console.error(e);
      let errMsg = typeof e === "string" ? e : (e as Error)?.message || JSON.stringify(e);
      
      if (id !== "tools_only" && (
        errMsg.includes("ISO_DOWNLOAD_FAILED") || 
        errMsg.includes("MACOS_RESTRICTION") || 
        errMsg.includes("does not exist") || 
        errMsg.includes("403") || 
        errMsg.includes("401") || 
        errMsg.includes("Forbidden") || 
        errMsg.includes("expired") || 
        errMsg.includes("session") || 
        !iso_url
      )) {
        const catalogEntry = catalog.find(o => o.id === id);
        const officialUrl = catalogEntry?.officialSite || "https://google.com/search?q=" + encodeURIComponent((catalogEntry?.name || id) + " download");
        setFallbackMode({active: true, url: officialUrl, id});
        setIsInstalling(false);
        return;
      }
      
      const prefix = id === "tools_only" ? "Package Provisioning: " : "Failed to install OS " + id + ": ";
      setInstallStatus(prev => ({ ...prev, [id]: { status: "error", message: prefix + errMsg } }));
      checkAiForError(errMsg);
      setIsInstalling(false);
      return;
    }



    setInstallStatus(prev => ({ ...prev, [id]: { status: "success" } }));
    setIsInstalling(false);
  };

  const handleSelectLocalIso = async () => {
    try {
      const file = await openDialog({
        multiple: false,
        filters: [{
          name: 'Disk Image',
          extensions: ['iso', 'img']
        }]
      });
      
      if (file && typeof file === 'string') {
        await runInstall(fallbackMode.id, file);
      }
    } catch (err) {
      console.error("Failed to open dialog", err);
    }
  };

  if (targets.length === 0 && selectedBundles.length === 0 && selectedTools?.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <div className="text-slate-400 text-lg">No OS or Tools selected. Go back and make a selection.</div>
        <button 
          className="mt-4 bg-white/5 hover:bg-white/10 text-slate-900 dark:text-white font-semibold py-2 px-6 rounded-xl transition-colors border border-black/10 dark:border-white/10"
          onClick={onBack}
        >
          Back
        </button>
      </div>
    );
  }

  const getOSDetails = (osId: string) => {
    const fallbackMeta = OS_CATALOG.find(o => o.id === osId);
    const catalogMeta = catalog.find((o: any) => o.id === osId) || fallbackMeta;
    if (!catalogMeta) return null;
    const editions = (catalogMeta as any)?.editions || fallbackMeta?.editions;
    const selectedEditionId = selectedEditions?.[osId];
    const activeEdition = editions?.find((e: any) => e.id === selectedEditionId) || (editions && editions.length > 0 ? editions[0] : null);
    return {
      id: osId,
      name: catalogMeta?.name || osId,
      sub: (catalogMeta as any)?.category || "Operating System",
      glyph: "💿",
      locked: !!(catalogMeta as any)?.locked,
      officialSite: (catalogMeta as any)?.officialSite || fallbackMeta?.officialSite,
      editions: editions,
      activeEdition: activeEdition
    };
  };

  const activeOSDetails = getOSDetails(activeTab || "");

  if (fallbackMode.active) {
    return (
      <div className="flex flex-col items-center justify-center h-full pt-10">
        <div className="bg-yellow-500/10 border border-yellow-500/30 p-8 rounded-2xl max-w-lg text-center shadow-[0_0_30px_rgba(234,179,8,0.15)] flex flex-col items-center">
           <div className="w-16 h-16 bg-yellow-500/20 text-yellow-400 rounded-full flex items-center justify-center mb-4">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
               <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
             </svg>
           </div>
           <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Automatic Download Blocked</h2>
           <p className="text-slate-300 text-sm mb-6">
              The official server for this OS restricts automated downloads (or the link expired). 
              Please download the ISO manually from their official website, then select it below.
           </p>
           <div className="flex flex-col gap-3 w-full">
             <button 
               className="bg-white/10 hover:bg-white/20 text-slate-900 dark:text-white font-medium py-3 px-6 rounded-xl transition-colors border border-black/10 dark:border-white/10 flex items-center justify-center gap-2"
               onClick={async () => {
                try { await openUrl(fallbackMode.url); }
                catch (e) { console.error("Failed to open URL", e); alert("Failed to open browser. Please copy this link manually: " + fallbackMode.url); }
              }}
             >
               1. Open Official Website <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
             </button>
             <button 
               className="bg-blue-600 hover:bg-blue-500 text-slate-900 dark:text-white font-bold py-3 px-6 rounded-xl transition-transform hover:-translate-y-0.5 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
               onClick={handleSelectLocalIso}
             >
               2. Select Downloaded ISO
             </button>
             <button 
               className="mt-4 text-slate-400 hover:text-slate-900 dark:text-white text-sm px-4 py-2"
               onClick={() => setFallbackMode({active:false, url:"", id:""})}
             >
               Cancel
             </button>
           </div>
        </div>
      </div>
    );
  }

  if (isInstalling && activeTab !== "tools_only") {
    return (
      <div className="flex flex-col items-center justify-center h-full pt-10">
        <div className="flex flex-col items-center">
          <div className="relative mb-8">
            <div className="w-24 h-24 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-2xl">⚡</div>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Installing Operating System</h2>
          <InstallProgressBar />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center mt-10">
      <div className="glass-card max-w-[900px] p-10 w-full animate-[fadeIn_0.5s_ease-out] flex flex-col max-h-full">
        <div className="flex items-center gap-3 mb-2">
          <span className="w-3 h-3 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
          <span className="text-blue-500 text-sm font-bold uppercase tracking-widest">Step 6 of 7</span>
        </div>
        
        <h2 className="text-[32px] font-bold text-slate-900 dark:text-white tracking-tight mb-6">
          Run <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Console</span>
        </h2>
        
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 custom-scrollbar">
          {activeTab === "tools_only" && (
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-colors whitespace-nowrap bg-blue-600 text-white shadow-md"><span>📦</span> App Store Execution</button>
          )}
          {targets.map(id => {
            const os = getOSDetails(id);
            if (!os) return null;
            return (
              <button
                key={id}
                disabled={isInstalling}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap
                  ${activeTab === id ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]' : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'}
                  ${isInstalling ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => setActiveTab(id)}
              >
                <OSLogo id={os.id} size={20} /> {os.name}
              </button>
            );
          })}
        </div>
        
        
        {/* AI Assistant Panel */}
        <div className="w-full bg-white/5 border border-purple-500/30 rounded-xl p-4 mb-6 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-purple-400">✨</span>
            <span className="text-slate-900 dark:text-white font-bold text-sm tracking-wide">GEMINI AI AUTO-FIX</span>
          </div>
          <div className="flex gap-2">
            <input 
              type="password"
              placeholder="Enter Gemini API Key..."
              value={apiKey}
              onChange={e => {
                const val = e.target.value;
                setApiKey(val);
                localStorage.setItem("gemini_api_key", val);
                if (val.trim().length >= 10) {
                  fetchAiModels(val.trim());
                }
              }}
              className="flex-1 bg-slate-100 dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-lg px-4 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-purple-500 transition-colors placeholder:text-slate-500"
            />
            <button 
              onClick={() => fetchAiModels()}
              disabled={isInstalling || fetchingModels || !apiKey.trim()}
              className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {fetchingModels ? "Fetching..." : "Connect"}
            </button>
            {modelsList.length > 0 && (
              <select 
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={isInstalling}
                className="bg-white dark:bg-black/60 border border-purple-500/50 rounded-lg px-3 py-2 text-sm text-purple-600 dark:text-purple-300 focus:outline-none focus:border-purple-500 max-w-[200px]"
              >
                {modelsList.map(m => (
                  <option key={m} value={m}>{m.replace('models/', '')}</option>
                ))}
              </select>
            )}
          </div>
          {aiError && <div className="text-xs text-red-400 mt-2">{aiError}</div>}
        </div>

        {/* Sleek macOS Terminal */}
        <div className="bg-[#0c1017] border border-slate-800 rounded-2xl flex flex-col flex-grow overflow-hidden mb-6 shadow-xl">
          <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex items-center gap-2 text-xs font-mono text-slate-400">
            <div className="flex gap-1.5 mr-4">
              <div className="w-3 h-3 rounded-full bg-red-500/90 shadow-sm"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/90 shadow-sm"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/90 shadow-sm"></div>
            </div>
            Terminal — {activeTab === "tools_only" ? "Package Provisioner" : activeOSDetails?.name}
          </div>
          
          <div className="p-4 font-mono text-sm overflow-y-auto flex-grow custom-scrollbar">
            {activeTab !== "tools_only" && (
              <div className="text-green-400 mb-1">
                $ Target OS: {activeOSDetails?.name} {activeOSDetails?.activeEdition ? `[${activeOSDetails.activeEdition.name} • ${activeOSDetails.activeEdition.size}]` : ""}
              </div>
            )}
            {activeTab !== "tools_only" && <div className="text-green-400 mb-1">$ Intent: {selectedIntents[activeTab || ""] || "micro_vm"}</div>}
            {activeTab !== "tools_only" && localIsoPaths?.[activeTab || ""] && (
              <div className="text-cyan-300 mb-1 font-bold">
                $ Local ISO: {localIsoPaths[activeTab || ""]} (0 GB Network Usage)
              </div>
            )}
            {selectedBundles.length > 0 && (
               <div className="text-yellow-400 mb-1">$ Bundles: {selectedBundles.length} selected for post-install</div>
            )}
            {selectedTools.length > 0 && (
               <div className="text-purple-400 mb-1">$ Tools: {selectedTools.length} specialized tools queued for install</div>
            )}
            <div className="text-slate-500 mb-4"># Status: Ready for Dynamic Provisioning</div>
            
            {installStatus[activeTab || ""]?.status === "error" && (
              <div className="text-red-400 mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <strong>Error:</strong> {installStatus[activeTab || ""].message}
              </div>
            )}

            {(isInstalling || Object.entries(bundleProgress).length > 0) && (
              <div className="mb-4">
                <div className="text-slate-500"># Package Installation Progress</div>
                {[...selectedBundles, ...(selectedTools || [])].map(pkg => {
                  return (
                    <div key={pkg} className="flex items-center gap-2">
                      {bundleProgress[pkg] === "success" ? <span className="text-green-500 font-bold">[OK]</span> : 
                        bundleProgress[pkg] === "error" ? <span className="text-red-500 font-bold">[ERR]</span> :
                        bundleProgress[pkg] === "installing" ? <span className="text-blue-400 font-bold animate-pulse">[..]</span> :
                        <span className="text-slate-600 font-bold">[  ]</span>}
                      <span className={bundleProgress[pkg] === "success" ? "text-green-400" : "text-slate-300"}>{pkg}</span>
                    </div>
                  )
                })}
                
            {isInstalling && (
              <div className="mb-6 p-4 rounded-xl bg-slate-900/90 border border-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.15)] backdrop-blur-md animate-[fadeIn_0.3s_ease-out]">
                {/* 5-Stage Progression Header */}
                <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                  <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                    {activeTab === "tools_only" ? "Specialized Tool Provisioning Pipeline" : "5-Stage Golden Provisioning Pipeline"}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {telemetry?.stage || (activeTab === "tools_only" ? "Stage 1: Resolving Registry..." : "Stage 1: Pre-Flight Diagnostics")}
                  </span>
                </div>

                {/* 5-Stage Pill Indicators */}
                <div className="grid grid-cols-5 gap-2 mb-4">
                  {(activeTab === "tools_only" ? [
                    { id: 1, label: "Resolve" },
                    { id: 2, label: "Stream Binary" },
                    { id: 3, label: "Silent Setup" },
                    { id: 4, label: "Shortcuts" },
                    { id: 5, label: "Ready" }
                  ] : [
                    { id: 1, label: "Pre-Flight" },
                    { id: 2, label: "Stream ISO" },
                    { id: 3, label: "Integrity" },
                    { id: 4, label: "Provision VM" },
                    { id: 5, label: "Live Boot" }
                  ]).map(s => {
                    const currentStage = telemetry?.stage_index || (isInstalling ? 2 : 1);
                    const isDone = currentStage > s.id;
                    const isCurrent = currentStage === s.id;
                    return (
                      <div 
                        key={s.id}
                        className={`text-center py-1.5 px-1 rounded-lg text-[11px] font-bold transition-all ${
                          isDone ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.3)]" :
                          isCurrent ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/60 shadow-[0_0_12px_rgba(6,182,212,0.4)] animate-pulse" :
                          "bg-white/5 text-slate-500 border border-white/5"
                        }`}
                      >
                        {isDone ? "✓ " : `${s.id}. `}{s.label}
                      </div>
                    );
                  })}
                </div>

                {/* Live Speedometer & Metrics */}
                {telemetry && (
                  <div className="grid grid-cols-3 gap-3 mb-3 text-xs font-mono">
                    <div className="p-2.5 bg-black/40 rounded-lg border border-white/5">
                      <span className="text-slate-500 block text-[10px]">SPEED</span>
                      <span className="text-cyan-300 font-bold text-sm">{(telemetry.mbps || 0).toFixed(1)} MB/s</span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-lg border border-white/5">
                      <span className="text-slate-500 block text-[10px]">PROVISIONED</span>
                      <span className="text-purple-300 font-bold text-sm">
                        {(telemetry.downloaded_mb || 0).toFixed(0)} MB / {(telemetry.total_mb || 0).toFixed(0)} MB
                      </span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-lg border border-white/5">
                      <span className="text-slate-500 block text-[10px]">REMAINING</span>
                      <span className="text-amber-300 font-bold text-sm">
                        {telemetry.eta_seconds ? (telemetry.eta_seconds > 60 ? `~${Math.floor(telemetry.eta_seconds / 60)}m ${telemetry.eta_seconds % 60}s` : `~${telemetry.eta_seconds}s`) : "Calculating..."}
                      </span>
                    </div>
                  </div>
                )}

                {/* Main Progress Bar */}
                <div className="w-full bg-black/60 h-3.5 rounded-full overflow-hidden mb-2 border border-cyan-500/30 relative shadow-inner">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 h-full transition-all duration-300 ease-out shadow-[0_0_15px_rgba(6,182,212,0.8)]"
                    style={{ width: `${Math.max(5, telemetry?.pct || 5)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[11px] font-mono text-slate-400">
                  <span className="truncate max-w-[380px] text-cyan-300">{liveLog || "Initializing golden provisioning pipeline..."}</span>
                  <span className="font-bold text-cyan-400">{telemetry?.pct || 0}%</span>
                </div>
              </div>
            )}
              </div>
            )}
            
            {installStatus[activeTab || ""]?.status === "success" && !installStatus[activeTab || ""]?.message && (
              <div className="mb-4 p-5 bg-gradient-to-r from-emerald-900/40 via-blue-900/40 to-purple-900/40 border border-emerald-500/40 rounded-xl shadow-lg animate-[fadeIn_0.3s_ease-out]">
                <h3 className="text-emerald-300 font-bold text-lg mb-2 flex items-center gap-2">
                  <span className="text-2xl">🎉</span> Provisioning Successful!
                </h3>
                <div className="text-slate-300 text-sm leading-relaxed">
                  {(selectedIntents[activeTab || ""] === "usb_flash" || selectedIntents[activeTab || ""] === "usb_live") && (
                    <p><strong>Next Steps (Live USB Portable):</strong> Your Live USB is 100% ready! Restart your laptop, tap <strong>F12 / F9</strong>, and select your USB Drive to run Linux directly in RAM/USB with 0% risk to Windows!</p>
                  )}
                  {selectedIntents[activeTab || ""] === "usb_installer" && (
                    <p><strong>Next Steps (Ventoy USB Dual-Boot Installer):</strong> Ventoy GPT + ISO + <code>ventoy.json</code> auto_install templates (Windows / Fedora / Debian / Kali / Ubuntu) are staged on your USB. Restart your laptop, tap <strong>{biosKeys?.boot_menu_key || "F12 / F9 / F10"}</strong>, pick UEFI USB, select the ISO (and template) in Ventoy, and confirm your target free space.</p>
                  )}
                  {selectedIntents[activeTab || ""] === "baremetal_grub" && (
                    <div className="space-y-2.5">
                      <p><strong>Next Steps (Mode 4 Bare-Metal):</strong> BCD backup verified at <code>C:\OSwitch_BCD_Backup</code>, EFI netboot/GRUB2 staged with 1-time <code>bootsequence</code>. Restart now — if your firmware skips <code>bootsequence</code>, tap <strong>{biosKeys?.boot_menu_key || "F9 / F12 / F10"}</strong> and pick <strong>OSwitch</strong>. Keep Secure Boot <strong>OFF</strong> ({biosKeys?.secure_boot_path || "Security / Boot → Secure Boot → Disabled"}). On the <strong>Partition disks</strong> screen, choose <strong>Manual</strong> and NEVER overwrite Windows <code>C:</code> or <code>ESP</code>.</p>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!isTauri()) return;
                          try {
                            const msg = await invoke<string>("cleanup_mode4_temp_partitions");
                            alert(msg);
                          } catch (err: any) {
                            alert("Mode 4 cleanup error: " + err.toString());
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-slate-200 transition-colors"
                      >
                        🧹 Cleanup Temp Partitions (OSWITCHBOOT / OSWITCHDATA)
                      </button>
                    </div>
                  )}
                  {selectedIntents[activeTab || ""] === "micro_vm" && (
                    <p><strong>Next Steps (OSwitch Standalone Micro-Engine):</strong> Your operating system has launched in an isolated high-speed micro-sandbox using Windows native hardware virtualization (Zero external tools required)!</p>
                  )}
                  {(selectedIntents[activeTab || ""] === "vbox_vm" || selectedIntents[activeTab || ""] === "vmware_vm") && (
                    <p><strong>Next Steps (Virtual Machine):</strong> Your virtual machine has been fully created and booted! VirtualBox/VMware is now running your new OS VM.</p>
                  )}
                  {selectedIntents[activeTab || ""] === "wsl" && (
                    <p><strong>Next Steps (WSL):</strong> The Linux subsystem has been natively installed. Open your Windows Start Menu and search for your new Linux distribution to launch the terminal immediately.</p>
                  )}
                </div>
              </div>
            )}
            
            {installStatus[activeTab || ""]?.status === "success" && installStatus[activeTab || ""]?.message && (
              <div className="text-yellow-400 mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <strong>Warning:</strong> {installStatus[activeTab || ""].message}
              </div>
            )}

            {activeTab !== "tools_only" && (
              <div className="mb-4 p-3 rounded-xl bg-slate-900/60 border border-slate-700/60 flex items-center justify-between gap-3 text-xs">
                {localIsoPaths?.[activeTab || ""] ? (
                  <div className="truncate flex items-center gap-2 text-emerald-400">
                    <span className="text-base">⚡</span>
                    <div className="truncate">
                      <span className="font-bold">Using Local ISO (0 GB Network Download):</span>
                      <p className="font-mono text-[11px] text-slate-300 truncate mt-0.5">{localIsoPaths[activeTab || ""]}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-400">
                    <span>💡</span>
                    <span>Already downloaded this ISO on your PC?</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handlePickLocalIsoForActive}
                  disabled={isInstalling}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shrink-0 shadow-sm transition-all flex items-center gap-1.5"
                >
                  <span>📁</span>
                  <span>{localIsoPaths?.[activeTab || ""] ? "Change ISO" : "Select Local ISO"}</span>
                </button>
              </div>
            )}

            {preCarveNotice && (
              <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs leading-relaxed">
                <strong>Partition Pre-Shrink Notice:</strong> {preCarveNotice} You can still shrink C: manually in Disk Management or pick existing free space during setup.
              </div>
            )}

            {/* Primary Start Action kept ABOVE the fold so users never have to hunt below guide cards */}
            <button 
              className={`w-full py-3.5 rounded-xl font-bold flex justify-center items-center gap-2 transition-all mb-4 text-base tracking-wide
                ${isInstalling ? 'bg-blue-950/80 text-blue-300 cursor-not-allowed border border-blue-500/40' : 
                  installStatus[activeTab || ""]?.status === "success" ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]' :
                  'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]'}`}
              disabled={isInstalling}
              onClick={() => activeTab && runInstall(activeTab)}
            >
              {isInstalling ? (
                <>
                  <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                  <span>⚡ Provisioning {activeOSDetails?.name || "OS"} & Configuring Engine...</span>
                </>
              ) : installStatus[activeTab || ""]?.status === "success" ? (
                <><span>✓</span> Provisioning Complete (Click to Re-Provision)</>
              ) : (
                <><span>▶</span> {activeTab === "tools_only" ? "Execute Package Installation" : `Start Provisioning ${activeOSDetails?.name || "OS"}`}</>
              )}
            </button>

            {activeTab !== "tools_only" && activeOSDetails && !isInstalling && (() => {
              const activeMode = selectedIntents[activeTab || ""] || "micro_vm";
              const activeEd = activeOSDetails.editions?.find((e: any) => e.id === selectedEditions?.[activeTab || ""]) || activeOSDetails.editions?.[0];
              const isZeroClickVm = !localIsoPaths?.[activeTab || ""]
                && isCloudImageUrl(activeEd?.isoUrl)
                && (activeMode === "micro_vm" || activeMode === "vbox_vm" || activeMode === "vmware_vm");
              return (
                <div className="mb-4 space-y-2.5">
                  <PreFlightNote
                    guide={getPreFlightGuide(
                      activeOSDetails,
                      activeMode,
                      !!localIsoPaths?.[activeTab || ""],
                      activeEd?.isoUrl
                    )}
                    officialSite={activeOSDetails.officialSite}
                    onPickLocalIso={handlePickLocalIsoForActive}
                    showManualButtons={activeOSDetails.locked && !localIsoPaths?.[activeTab || ""]}
                    compact
                  />
                  {isZeroClickVm && (
                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-stone-800 dark:text-emerald-100 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={installDesktop}
                        onChange={(e) => setInstallDesktop(e.target.checked)}
                        className="mt-0.5 rounded border-emerald-500/40 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      />
                      <span>
                        <strong>Auto-install XFCE Desktop GUI on first boot</strong> (Optional — turns CLI into a full graphical desktop with LightDM; needs internet &amp; adds ~2–5 min on first boot)
                      </span>
                    </label>
                  )}
                </div>
              );
            })()}
            
            <div className="text-slate-400">Ready to execute backend commands...</div>

          {aiSuggestion && (
            <div className="mt-4 p-4 rounded-xl bg-purple-900/40 border border-purple-500/50 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
              <div className="flex items-start gap-3">
                <span className="text-xl">🤖</span>
                <div>
                  <h4 className="text-purple-300 font-bold text-sm mb-1 uppercase tracking-wider">AI Suggestion</h4>
                  <p className="text-slate-900 dark:text-white text-sm leading-relaxed whitespace-pre-wrap">{aiSuggestion}</p>
                </div>
              </div>
            </div>
          )}
          <div ref={consoleEndRef} />

          </div>
        </div>

        <div className="flex justify-between mt-auto pt-4 border-t border-slate-200/50 dark:border-white/5">
          <button 
            className="bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-800 dark:text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center gap-2 border border-slate-200 dark:border-white/10"
            onClick={onBack}
            disabled={isInstalling}
          >
            <span>←</span> Back
          </button>
          
          <button 
            className={`font-semibold py-3 px-8 rounded-xl transition-all flex items-center gap-2 text-white ${
              isInstalling || !Object.values(installStatus).some(s => s?.status === "success")
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
            }`}
            onClick={() => setShowSuccessModal(true)}
            disabled={isInstalling || !Object.values(installStatus).some(s => s?.status === "success")}
          >
            Finish <span>✓</span>
          </button>
        </div>
      </div>


      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-8 shadow-2xl space-y-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-2xl font-bold">
                ✓
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight">Provisioning Complete!</h3>
                <p className="text-sm text-slate-400">Your OS installation media is ready.</p>
              </div>
            </div>

            <div className="bg-slate-800/60 rounded-xl p-5 border border-slate-700/50 space-y-4 text-sm">
              <h4 className="font-semibold text-indigo-400 uppercase tracking-wider text-xs">🚀 How to Boot Your Test Laptop:</h4>
              <ol className="list-decimal list-inside space-y-2 text-slate-300">
                <li><strong className="text-white">Unplug USB</strong> safely & insert it into your test laptop.</li>
                <li>Press the <strong className="text-white">POWER ON</strong> button on your laptop.</li>
                <li><strong className="text-emerald-400">Immediately & continuously tap F12 or F2</strong> as soon as the screen turns on!</li>
                <li>Select your <strong className="text-white">USB Drive</strong> from the Boot Menu and press Enter.</li>
              </ol>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-black/40 p-3 rounded-lg border border-white/5 text-slate-400">
              <div><strong>Dell / Lenovo:</strong> F12</div>
              <div><strong>HP / Asus:</strong> F9 / F2</div>
              <div><strong>Acer / MSI:</strong> F12 / Del</div>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-emerald-900/40"
            >
              Done & Return to Dashboard
            </button>
          </div>
        </div>
      )}

      {usbPromptState.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-lg p-4">
          <div className="bg-[#0b0f19] border border-blue-500/40 p-6 md:p-8 rounded-2xl max-w-2xl w-full shadow-[0_0_60px_rgba(59,130,246,0.25)] relative overflow-hidden text-left animate-[fadeIn_0.25s_ease-out]">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500" />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between gap-4 mb-5 relative z-10">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                  connectedUsbs.length > 0
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-blue-500/10 text-blue-400 border-blue-500/30 animate-pulse'
                }`}>
                  <span className="text-2xl">💾</span>
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white tracking-tight">
                    Smart 2-in-1 USB Provisioner
                  </h2>
                  <p className="text-slate-400 text-xs mt-0.5">
                    {connectedUsbs.length > 0 
                      ? `Detected ${connectedUsbs.length} USB Flash Drive(s) ready for 1-Click Injection`
                      : "Scanning for connected USB Flash Drives (Plug in your USB now)..."}
                  </p>
                </div>
              </div>

              <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border ${
                connectedUsbs.length > 0
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30'
              }`}>
                {connectedUsbs.length > 0 ? "● USB CONNECTED" : "○ SCANNING..."}
              </span>
            </div>

            {/* Detected USB List */}
            <div className="mb-4 relative z-10">
              <div className="text-[11px] uppercase tracking-wider font-mono text-slate-400 mb-2 flex justify-between items-center">
                <span>Connected Flash Media</span>
                <span className="text-blue-400">Auto-Polling Active</span>
              </div>
              {connectedUsbs.length > 0 ? (
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {connectedUsbs.map((usb, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                      <div className="flex items-center gap-3">
                        <span className="text-lg">⚡</span>
                        <div>
                          <div className="text-sm font-bold text-white flex items-center gap-2">
                            <span>{usb.name}</span>
                            {usb.drive_letter && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-mono border border-blue-500/30">
                                {usb.drive_letter}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">
                            Capacity: <strong className="text-slate-200">{usb.size_gb} GB</strong> | Bus: {usb.bus_type}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold">
                        Ready
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-white/[0.03] border border-dashed border-white/10 text-center text-slate-400 text-xs">
                  <div className="inline-block w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mb-1"></div>
                  <div>Please plug your USB Pen Drive into any USB port. It will be detected automatically.</div>
                </div>
              )}
            </div>

            {/* 7-Layer Pre-Flight Safety Verification */}
            <div className="mb-4 p-3.5 rounded-xl bg-black/40 border border-white/10 relative z-10">
              <div className="text-[11px] uppercase tracking-wider font-mono text-slate-400 mb-2 flex justify-between items-center">
                <span>7-Layer Pre-Flight Safety Matrix</span>
                <span className={`font-bold ${isCheckingSafety ? "text-amber-400" : safetyCheck?.can_proceed === false ? "text-red-400" : "text-emerald-400"}`}>
                  {isCheckingSafety ? "Verifying..." : safetyCheck?.can_proceed === false ? "Action Needed" : "Verified"}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-medium">
                <div className={`p-2 rounded-lg border ${safetyCheck?.ac_power_ok !== false ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30'}`}>
                  <span>⚡ AC Power</span>
                  <div className="text-[10px] opacity-80">{safetyCheck?.ac_power_ok !== false ? "Safe" : "Low Batt"}</div>
                </div>
                <div className={`p-2 rounded-lg border ${safetyCheck?.bitlocker_active ? 'bg-amber-500/10 text-amber-300 border-amber-500/30' : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'}`}>
                  <span>🛡️ BitLocker</span>
                  <div className="text-[10px] opacity-80">{safetyCheck?.bitlocker_active ? "Active (Auto-Pause)" : "Clean"}</div>
                </div>
                <div className={`p-2 rounded-lg border ${(safetyCheck?.max_shrinkable_gb ?? 999) < osSpace ? 'bg-red-500/10 text-red-300 border-red-500/30' : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'}`}>
                  <span>💾 Safe Shrink</span>
                  <div className="text-[10px] opacity-80">{safetyCheck?.c_drive_free_gb ? `${safetyCheck.c_drive_free_gb} GB Free` : "Checked"}</div>
                </div>
                <div className={`p-2 rounded-lg border ${(safetyCheck?.esp_free_mb ?? 100) < 20 ? 'bg-red-500/10 text-red-300 border-red-500/30' : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'}`}>
                  <span>⚙️ ESP Guard</span>
                  <div className="text-[10px] opacity-80">{safetyCheck?.esp_free_mb ? `${safetyCheck.esp_free_mb} MB Free` : "Checked"}</div>
                </div>
              </div>
              {safetyCheck?.messages && safetyCheck.messages.length > 0 && (
                <div className="mt-2 pt-2 border-t border-white/10 text-[11px] font-mono text-amber-300 space-y-0.5">
                  {safetyCheck.messages.map((m, i) => <div key={i}>• {m}</div>)}
                </div>
              )}
            </div>

            {/* 2-in-1 Features Card */}
            <div className="mb-5 p-3 rounded-xl bg-gradient-to-r from-blue-950/40 via-purple-950/40 to-slate-900 border border-blue-500/30 text-xs text-slate-300 relative z-10 leading-relaxed">
              <div className="font-bold text-blue-300 mb-1 flex items-center gap-1.5">
                <span>🌟</span> What this Smart USB will do:
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-300">
                <li><strong className="text-white">Option 1 (Ventoy USB Dual-Boot Installer):</strong> Formats USB as GPT + exFAT, copies ISO, writes your credentials, and wires <code>ventoy.json</code> <code>auto_install</code> templates (Windows / Fedora / Debian / Kali / Ubuntu).</li>
                <li><strong className="text-white">Option 2 (Live Portable Mode):</strong> Runs purely in RAM & USB without touching your laptop's internal SSD.</li>
              </ul>
            </div>

            {activeOSDetails && (
              <div className="mb-4 relative z-10 max-h-48 overflow-y-auto rounded-xl">
                <PreFlightNote
                  guide={getPreFlightGuide(activeOSDetails, selectedIntents[usbPromptState.id] || "usb_installer", !!localIsoPaths?.[usbPromptState.id])}
                  compact
                  darkSurface
                />
              </div>
            )}

            {biosKeys && (
              <div className="mb-4 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-100 relative z-10">
                <div className="font-bold text-cyan-300 mb-1">
                  ⌨️ Detected Laptop Keys ({biosKeys.vendor}):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  <div><span className="text-slate-400">Boot Menu (USB):</span> <strong>{biosKeys.boot_menu_key}</strong></div>
                  <div><span className="text-slate-400">BIOS Setup:</span> <strong>{biosKeys.bios_setup_key}</strong></div>
                </div>
                <div className="text-[11px] mt-1 text-slate-300">
                  <span className="text-slate-400">Secure Boot OFF:</span> {biosKeys.secure_boot_path}
                </div>
              </div>
            )}

            {/* Pre-carve toggle */}
            <div className="mb-4 flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5 relative z-10 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-300">
                <input 
                  type="checkbox" 
                  checked={autoCarveSpace} 
                  onChange={(e) => setAutoCarveSpace(e.target.checked)}
                  className="rounded border-white/20 bg-black/40 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>🛡️ <strong>Pre-allocate Clean Space inside Windows</strong> (Optional: Shrinks C: by {osSpace} GB now so free space is ready for dual-boot setup)</span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex gap-3 relative z-10">
              <button 
                onClick={() => setUsbPromptState({show: false, id: "", detected: false})}
                className="px-5 py-2.5 rounded-xl font-semibold border border-white/10 hover:bg-white/5 text-slate-300 transition-colors text-xs"
              >
                Cancel
              </button>
              
              <button 
                disabled={connectedUsbs.length === 0}
                onClick={async () => {
                  setUsbPromptState(prev => ({...prev, show: false}));
                  // Pre-carve unallocated space inside Windows safely if enabled
                  setPreCarveNotice(null);
                  if (autoCarveSpace) {
                    try {
                      await invoke("safe_carve_unallocated_space", { targetSpaceGb: osSpace });
                    } catch (err) {
                      const msg = err instanceof Error ? err.message : String(err);
                      setPreCarveNotice(msg);
                      console.warn("Pre-carve notice:", err);
                    }
                  }
                  executeInstall(usbPromptState.id, usbPromptState.path);
                }}
                className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                  connectedUsbs.length > 0
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-blue-500/30'
                    : 'bg-white/10 text-slate-400 cursor-not-allowed border border-white/5'
                }`}
              >
                <span>🚀</span>
                <span>{connectedUsbs.length > 0 ? "Launch Smart Flasher & Inject 2-in-1 Automation" : "Waiting for USB Insertion..."}</span>
              </button>
            </div>
          </div>
        </div>
      )}


            {safetyPromptState.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-indigo-500/50 p-6 md:p-8 rounded-2xl max-w-2xl w-full shadow-[0_0_50px_rgba(99,102,241,0.2)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
            
            <div className="mb-6 relative z-10 flex items-center gap-4 border-b border-white/10 pb-4">
              <div className="w-14 h-14 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">OSwitch PRO: System Diagnostics</h2>
                <p className="text-indigo-300 text-sm font-medium">Validating hardware for Bare-Metal Live ISO Loopback Boot</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 relative z-10">
              <div className="bg-black/40 rounded-xl p-4 border border-white/5 shadow-inner">
                <div className="flex items-center gap-2 mb-1">
                  <span className={safetyCheck?.esp_free_mb !== undefined && safetyCheck.esp_free_mb < 20 ? "text-red-400" : "text-green-400"}>
                    {safetyCheck?.esp_free_mb !== undefined && safetyCheck.esp_free_mb < 20 ? "❌" : "✅"}
                  </span>
                  <h4 className="text-white font-bold text-sm">UEFI ESP Free Space</h4>
                </div>
                <p className="text-slate-400 text-xs pl-6">
                  {safetyCheck ? `${safetyCheck.esp_free_mb} MB available in EFI System Partition.` : "Checking EFI System Partition capacity..."}
                </p>
              </div>
              
              <div className="bg-black/40 rounded-xl p-4 border border-white/5 shadow-inner">
                <div className="flex items-center gap-2 mb-1">
                  <span className={safetyCheck?.bitlocker_active ? "text-amber-400" : "text-green-400"}>
                    {safetyCheck?.bitlocker_active ? "⚠️" : "✅"}
                  </span>
                  <h4 className="text-white font-bold text-sm">BitLocker Guard</h4>
                </div>
                <p className="text-slate-400 text-xs pl-6">
                  {safetyCheck?.bitlocker_active ? "BitLocker is ON — will auto-suspend for 1 reboot." : "BitLocker not locking C: drive."}
                </p>
              </div>

              <div className="bg-black/40 rounded-xl p-4 border border-white/5 shadow-inner">
                <div className="flex items-center gap-2 mb-1">
                  <span className={safetyCheck?.ac_power_ok === false ? "text-amber-400" : "text-green-400"}>
                    {safetyCheck?.ac_power_ok === false ? "⚠️" : "✅"}
                  </span>
                  <h4 className="text-white font-bold text-sm">AC Power Check</h4>
                </div>
                <p className="text-slate-400 text-xs pl-6">
                  {safetyCheck?.ac_power_ok === false ? "Battery mode detected — plug in charger before continuing." : "AC / Safe battery power confirmed."}
                </p>
              </div>

              <div className="bg-black/40 rounded-xl p-4 border border-white/5 shadow-inner">
                <div className="flex items-center gap-2 mb-1">
                  <span className={(safetyCheck?.c_drive_free_gb ?? 999) < 15 && (safetyCheck?.largest_free_gb ?? 0) < 15 ? "text-red-400" : "text-green-400"}>
                    {(safetyCheck?.c_drive_free_gb ?? 999) < 15 && (safetyCheck?.largest_free_gb ?? 0) < 15 ? "❌" : "✅"}
                  </span>
                  <h4 className="text-white font-bold text-sm">Host Disk Capacity</h4>
                </div>
                <p className="text-slate-400 text-xs pl-6">
                  {safetyCheck
                    ? `C: ${safetyCheck.c_drive_free_gb} GB free${safetyCheck.largest_free_drive && safetyCheck.largest_free_drive !== "C:" ? ` • Best target: ${safetyCheck.largest_free_drive} (${safetyCheck.largest_free_gb ?? 0} GB free)` : ""}.`
                    : "Validating host drive space..."}
                </p>
              </div>
            </div>

            {/* Real-Hardware Helper Strip (bypasses Start Search -> Edge redirects on Windows 11) */}
            <div className="mb-4 p-3 rounded-xl bg-white/[0.04] border border-white/10 relative z-10">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Quick Windows Tools (Direct Launch — No Edge Search)
                </span>
                {safetyCheck?.wifi_vendor && safetyCheck.wifi_vendor !== "Unknown" && (
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                    safetyCheck.wifi_vendor === "Realtek"
                      ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                      : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                  }`}>
                    📶 Wi-Fi: {safetyCheck.wifi_vendor}{safetyCheck.wifi_vendor === "Realtek" ? " (keep phone USB tethering ready)" : ""}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "bitlocker", label: "🔐 BitLocker" },
                  { key: "diskmgmt", label: "💽 Disk Mgmt" },
                  { key: "cleanmgr", label: "🧹 Disk Cleanup" },
                  { key: "storage", label: "📦 Storage" },
                  { key: "smartapp", label: "🛡️ Smart App Control" },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      if (!isTauri()) return;
                      invoke("open_windows_system_tool", { tool: t.key }).catch(() => {});
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold text-slate-200 transition-colors"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Tip: If Windows Smart App Control blocks the unsigned <code>.exe</code>, try the <strong>.msi</strong> installer first. Disabling Smart App Control requires a Windows reset to re-enable.
              </p>
            </div>

            {activeOSDetails && (
              <div className="mb-4 relative z-10 max-h-48 overflow-y-auto rounded-xl">
                <PreFlightNote
                  guide={getPreFlightGuide(activeOSDetails, "baremetal_grub", !!localIsoPaths?.[safetyPromptState.id])}
                  compact
                  darkSurface
                />
              </div>
            )}

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6 relative z-10 flex gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h4 className="text-amber-400 font-bold text-sm uppercase tracking-wider mb-1">
                  Action Required By You{biosKeys ? ` (${biosKeys.vendor})` : ""}
                </h4>
                <p className="text-slate-300 text-xs leading-relaxed">
                  <strong>Kali / Debian</strong> use the real-HP-verified <strong>~48–60 MB Official Netboot</strong> straight inside EFI (zero 4.6 GB ISO, embeds your user/pass/hostname &amp; Wi-Fi firmware). Keep Secure Boot <strong>OFF</strong> (<strong>{biosKeys?.bios_setup_key || "F2 / DEL / F10"}</strong> → {biosKeys?.secure_boot_path || "Security / Boot → Secure Boot → Disabled"}; HP may ask a 4-digit confirmation code on reboot). On the installer&apos;s <strong>Partition disks</strong> screen, pick <strong>Manual</strong> and never overwrite Windows <code>C:</code> or <code>ESP</code>.
                </p>
              </div>
            </div>
            
            <div className="flex gap-3 relative z-10">
              <button 
                onClick={() => setSafetyPromptState({show: false, id: "", path: "", accepted: false})}
                className="py-3 px-6 rounded-xl font-bold bg-slate-800 text-white hover:bg-slate-700 transition-colors"
              >
                Abort
              </button>
              <button 
                onClick={() => {
                  setSafetyPromptState(prev => ({...prev, show: false, accepted: true}));
                  executeInstall(safetyPromptState.id, safetyPromptState.path);
                }}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-400 hover:to-purple-500 transition-colors shadow-lg shadow-indigo-500/25 flex justify-center items-center gap-2"
              >
                <span>Initialize PRO Baremetal Engine</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
