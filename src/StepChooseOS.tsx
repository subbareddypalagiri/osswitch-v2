import { useState, useMemo, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { OSLogo } from "./Logo";
import { OS_CATALOG } from "./constants";
import { Search, Play, Trash2, Layers, MonitorCheck, FolderOpen, Sparkles, RefreshCw, X } from "lucide-react";
import { getPreFlightGuide, isCloudImageUrl } from "./preFlightGuides";
import PreFlightNote from "./PreFlightNote";

export interface LocalIsoMeta {
  path: string;
  file_name: string;
  size_mb: number;
  detected_os_id?: string | null;
  detected_os_name?: string | null;
  glyph?: string | null;
}

export default function StepChooseOS({ 
  onNext, 
  onBack, 
  selectedOS, 
  setSelectedOS,
  catalog,
  selectedIntents = {},
  setSelectedIntents,
  selectedEditions = {},
  setSelectedEditions,
  localIsoPaths = {},
  setLocalIsoPaths
}: { 
  onNext: () => void, 
  onBack: () => void, 
  selectedOS: string[], 
  setSelectedOS: (os: string[]) => void,
  catalog?: any[],
  selectedIntents?: Record<string, string>,
  setSelectedIntents?: React.Dispatch<React.SetStateAction<Record<string, string>>>,
  selectedEditions?: Record<string, string>,
  setSelectedEditions?: React.Dispatch<React.SetStateAction<Record<string, string>>>,
  localIsoPaths?: Record<string, string>,
  setLocalIsoPaths?: React.Dispatch<React.SetStateAction<Record<string, string>>>
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"catalog" | "manage">("catalog");
  const [installedOSList, setInstalledOSList] = useState<any[]>([]);
  const [osMessage, setOsMessage] = useState<string | null>(null);
  const [discoveredIsos, setDiscoveredIsos] = useState<LocalIsoMeta[]>([]);
  const [isScanningCache, setIsScanningCache] = useState(false);
  const [expandedLockedGuideId, setExpandedLockedGuideId] = useState<string | null>(null);
  const [clickFilter, setClickFilter] = useState<"all" | "zero_click" | "setup" | "locked">("all");

  useEffect(() => {
    invoke<any[]>("get_installed_os_list")
      .then((res) => {
        if (res && res.length > 0) {
          setInstalledOSList(res);
        } else {
          setInstalledOSList([
            { id: "windows", name: "Windows 11 Home", type: "Host Physical OS", status: "Active Primary", used: "64.2 GB", total: "512 GB", isHost: true }
          ]);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch installed OS list:", err);
        setInstalledOSList([
          { id: "windows", name: "Windows 11 Home", type: "Host Physical OS", status: "Active Primary", used: "64.2 GB", total: "512 GB", isHost: true }
        ]);
      });
  }, []);

  const scanCache = async () => {
    if (typeof window === 'undefined' || !(window as any).__TAURI_INTERNALS__) return;
    try {
      setIsScanningCache(true);
      const res = await invoke<LocalIsoMeta[]>("scan_local_iso_cache");
      if (res && res.length > 0) {
        setDiscoveredIsos(res);
      }
    } catch (e) {
      console.warn("Scan local iso cache error:", e);
    } finally {
      setIsScanningCache(false);
    }
  };

  useEffect(() => {
    scanCache();
  }, []);

  const handlePickCustomIso = async (targetOsId?: string) => {
    try {
      const meta = await invoke<LocalIsoMeta | null>("pick_local_iso");
      if (meta && meta.path) {
        const osIdToAssign = targetOsId || meta.detected_os_id || "ubuntu";
        if (setLocalIsoPaths) {
          setLocalIsoPaths(prev => ({ ...prev, [osIdToAssign]: meta.path }));
        }
        if (!selectedOS.includes(osIdToAssign)) {
          setSelectedOS([...selectedOS, osIdToAssign]);
        }
        setOsMessage(`⚡ Linked local ISO (${meta.file_name} • ${meta.size_mb} MB) to ${meta.detected_os_name || osIdToAssign}! Zero network download required.`);
      }
    } catch (err: any) {
      console.error("Failed to pick local ISO:", err);
    }
  };

  const handleUseDiscoveredIso = (iso: LocalIsoMeta) => {
    const osId = iso.detected_os_id || "ubuntu";
    if (setLocalIsoPaths) {
      setLocalIsoPaths(prev => ({ ...prev, [osId]: iso.path }));
    }
    if (!selectedOS.includes(osId)) {
      setSelectedOS([...selectedOS, osId]);
    }
    setOsMessage(`⚡ Linked ${iso.file_name} to ${iso.detected_os_name || osId}! (0 GB download)`);
  };

  const handleBootOS = async (osId: string, osName: string) => {
    try {
      setOsMessage(`Launching ${osName}...`);
      const msg = await invoke<string>("boot_os", { os: osId });
      setOsMessage(msg || `Booted ${osName}.`);
    } catch (err: any) {
      setOsMessage(`Boot request error: ${err?.message || err}`);
    }
  };

  const handleUninstallOS = async (osId: string) => {
    if (!confirm(`Are you sure you want to completely uninstall ${osId}? This will free allocated disk space.`)) {
      return;
    }
    try {
      setOsMessage(`Uninstalling ${osId}...`);
      await invoke("uninstall_os", { os: osId });
      setInstalledOSList((prev) => prev.filter((item) => item.id !== osId));
      setOsMessage(`Successfully removed ${osId}.`);
    } catch (err: any) {
      setOsMessage(`Uninstall error: ${err?.message || err}`);
    }
  };

  const handleIntentChange = (osId: string, intent: string) => {
    if (setSelectedIntents) {
      setSelectedIntents((prev) => ({
        ...prev,
        [osId]: intent
      }));
    }
  };

  const handleEditionChange = (osId: string, editionId: string) => {
    if (setSelectedEditions) {
      setSelectedEditions((prev) => ({
        ...prev,
        [osId]: editionId
      }));
    }
  };

  const displayList = useMemo(() => {
    if (catalog && catalog.length > 0) {
      return catalog;
    }
    return OS_CATALOG;
  }, [catalog]);

  const classifyOsTier = (os: any): "zero_click" | "setup" | "locked" => {
    const isSf = typeof os?.isoUrl === "string" && os.isoUrl.includes("sourceforge.net");
    if (os?.locked || isSf) return "locked";
    const hasZc = Array.isArray(os?.editions) && os.editions.some((e: any) => isCloudImageUrl(e?.isoUrl));
    return hasZc ? "zero_click" : "setup";
  };

  const catalogStats = useMemo(() => {
    let zeroClick = 0;
    let setup = 0;
    let lockedVendor = 0;
    let sfBlocked = 0;
    for (const os of displayList) {
      const isSf = typeof os?.isoUrl === "string" && os.isoUrl.includes("sourceforge.net");
      if (os?.locked) {
        lockedVendor++;
      } else if (isSf) {
        sfBlocked++;
      } else if (Array.isArray(os?.editions) && os.editions.some((e: any) => isCloudImageUrl(e?.isoUrl))) {
        zeroClick++;
      } else {
        setup++;
      }
    }
    return {
      total: displayList.length,
      zeroClick,
      setup,
      lockedVendor,
      sfBlocked,
      lockedFuture: lockedVendor + sfBlocked,
    };
  }, [displayList]);

  const filteredOS = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return displayList.filter(os => {
      if (clickFilter !== "all" && classifyOsTier(os) !== clickFilter) return false;
      if (!q) return true;
      const name = (os?.name || "").toLowerCase();
      const sub = (os?.sub || (os as any)?.category || "").toLowerCase();
      const cat = ((os as any)?.category || "").toLowerCase();
      const id = (os?.id || "").toLowerCase();
      return name.includes(q) || sub.includes(q) || cat.includes(q) || id.includes(q);
    });
  }, [displayList, searchQuery, clickFilter]);

  const selectedOSSet = useMemo(() => new Set(selectedOS), [selectedOS]);

  const toggleOS = (id: string) => {
    if (selectedOSSet.has(id)) {
      setSelectedOS(selectedOS.filter(item => item !== id));
    } else {
      setSelectedOS([...selectedOS, id]);
    }
  };

  const selectableCount = selectedOS.filter(id => id !== "windows" && id !== "macos").length;

  return (
    <div className="w-full h-full min-w-0 flex flex-col items-center pt-2 md:pt-6 pb-3 md:pb-4">
      <div className="bg-white/95 dark:bg-[#111522]/95 border border-[#e2d8cc] dark:border-white/10 rounded-2xl md:rounded-3xl max-w-[1240px] p-4 sm:p-6 lg:p-8 w-full min-w-0 flex-grow flex flex-col overflow-hidden animate-[fadeIn_0.3s_ease-out] shadow-[0_20px_50px_rgba(180,140,100,0.12)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
        
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 dark:bg-blue-500 shadow-[0_0_8px_rgba(217,119,6,0.8)] dark:shadow-[0_0_8px_rgba(59,130,246,0.8)]"></span>
              <span className="text-amber-800 dark:text-blue-400 text-xs font-mono font-bold uppercase tracking-wider">Step 3 of 7</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              Operating System Catalog
            </h2>
          </div>

          <div className="flex items-center flex-wrap bg-[#f0ebe1] dark:bg-black/40 p-1 rounded-xl border border-[#ded3c4] dark:border-white/10 shrink-0">
            <button 
              onClick={() => setActiveTab("catalog")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "catalog" 
                  ? "bg-amber-800 dark:bg-blue-600 text-white shadow-[0_2px_10px_rgba(180,100,50,0.3)] dark:shadow-[0_2px_10px_rgba(59,130,246,0.4)]" 
                  : "text-stone-600 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Install New OS
            </button>
            <button 
              onClick={() => setActiveTab("manage")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "manage" 
                  ? "bg-amber-800 dark:bg-blue-600 text-white shadow-[0_2px_10px_rgba(180,100,50,0.3)] dark:shadow-[0_2px_10px_rgba(59,130,246,0.4)]" 
                  : "text-stone-600 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <MonitorCheck className="w-3.5 h-3.5" />
              Manage Installed
              <span className="bg-amber-900/20 dark:bg-white/20 text-stone-800 dark:text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono">{installedOSList.length}</span>
            </button>
          </div>
        </div>

        {osMessage && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 dark:bg-blue-500/10 border border-amber-500/30 dark:border-blue-500/30 text-amber-900 dark:text-blue-300 font-mono text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-600 dark:bg-blue-400 animate-ping"></span>
            {osMessage}
          </div>
        )}

        {activeTab === "manage" ? (
          <div className="flex-grow custom-scrollbar overflow-y-auto pr-2">
            <p className="text-stone-600 dark:text-slate-400 text-sm mb-6">
              View, boot, or uninstall operating systems provisioned on your local hardware or hypervisors.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-8">
              {installedOSList.map(os => (
                <div key={os.id} className="bg-[#fbf8f3] dark:bg-white/[0.03] border border-[#ebe3d5] dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-amber-700/30 dark:hover:border-white/20 transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3.5">
                        <OSLogo id={os.id} size={36} className="flex-shrink-0" />
                        <div>
                          <h3 className="text-base font-bold text-stone-900 dark:text-white leading-tight">{os.name}</h3>
                          <p className="text-xs text-stone-500 dark:text-slate-400 font-mono mt-0.5">{os.type}</p>
                        </div>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono border ${os.isHost ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" : "bg-amber-500/10 dark:bg-blue-500/10 text-amber-800 dark:text-blue-400 border-amber-500/30 dark:border-blue-500/30"}`}>
                        {os.status}
                      </span>
                    </div>

                    <div className="mb-5">
                      <div className="flex justify-between text-xs text-stone-500 dark:text-slate-400 mb-1 font-mono">
                        <span>Storage Allocated</span>
                        <span className="text-stone-900 dark:text-white font-bold">{os.used} / {os.total}</span>
                      </div>
                      <div className="w-full bg-[#ebe3d5] dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-700 dark:bg-blue-500 h-full rounded-full" style={{ width: `${(parseFloat(os.used) / parseFloat(os.total)) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-3 border-t border-[#ebe3d5] dark:border-white/10">
                    <button
                      onClick={() => handleBootOS(os.id, os.name)}
                      className="flex-1 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(180,100,50,0.3)] dark:shadow-[0_2px_8px_rgba(59,130,246,0.3)]"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Boot OS
                    </button>
                    {!os.isHost && (
                      <button
                        onClick={() => handleUninstallOS(os.id)}
                        className="py-2 px-3.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-600 dark:text-red-400 font-semibold text-xs transition-all flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Uninstall
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
              <p className="text-stone-600 dark:text-slate-400 text-xs sm:text-sm min-w-0">
                Select your target operating system and choose the execution environment.
              </p>
              
              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => handlePickCustomIso()}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-700/10 hover:bg-amber-700/20 text-amber-900 border border-amber-700/30 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/30 transition-all shadow-sm shrink-0"
                  title="Already have an ISO downloaded in 2024 or earlier? Select it directly to skip 3-5 GB network downloads!"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Select Local ISO (0 GB)</span>
                </button>

                <div className="relative flex-grow min-w-[180px] lg:flex-grow-0">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 dark:text-slate-400" />
                  <input 
                    type="text" 
                    placeholder={`Search ${displayList.length} OS Distributions...`} 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-[#fbf8f3] dark:bg-black/30 border border-[#dcd2c4] dark:border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder-slate-400 focus:outline-none focus:border-amber-700 dark:focus:border-blue-500 focus:ring-1 focus:ring-amber-700 dark:focus:ring-blue-500 transition-all w-full lg:w-[240px]"
                  />
                </div>
              </div>
            </div>

            <div className="mb-4 p-3.5 rounded-2xl bg-[#fbf8f3] dark:bg-white/[0.03] border border-[#e2d8cc] dark:border-white/10 text-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                  <span>ℹ️</span>
                  <span>Honest Automation Guide ({catalogStats.total} OSes)</span>
                </div>
                <span className="text-[11px] font-mono text-stone-500 dark:text-slate-400">
                  Modes 4–5 require BIOS Secure Boot OFF / Boot Menu key
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setClickFilter("all")}
                  className={`px-2.5 py-1 rounded-lg font-semibold border transition-all ${
                    clickFilter === "all"
                      ? "bg-stone-900 text-white border-stone-900 dark:bg-white dark:text-slate-900 dark:border-white"
                      : "bg-white/70 dark:bg-black/30 text-stone-700 dark:text-slate-300 border-[#dcd2c4] dark:border-white/10 hover:border-stone-500"
                  }`}
                >
                  All ({catalogStats.total})
                </button>
                <button
                  type="button"
                  onClick={() => setClickFilter("zero_click")}
                  className={`px-2.5 py-1 rounded-lg font-semibold border transition-all ${
                    clickFilter === "zero_click"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20"
                  }`}
                >
                  ⚡ {catalogStats.zeroClick} 0-Click (VM Modes 1–3)
                </button>
                <button
                  type="button"
                  onClick={() => setClickFilter("setup")}
                  className={`px-2.5 py-1 rounded-lg font-semibold border transition-all ${
                    clickFilter === "setup"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-blue-500/10 text-blue-800 dark:text-blue-300 border-blue-500/30 hover:bg-blue-500/20"
                  }`}
                >
                  🖱️ {catalogStats.setup} Auto-Download (2–3 Clicks / Live)
                </button>
                <button
                  type="button"
                  onClick={() => setClickFilter("locked")}
                  className={`px-2.5 py-1 rounded-lg font-semibold border transition-all ${
                    clickFilter === "locked"
                      ? "bg-amber-600 text-white border-amber-600"
                      : "bg-amber-500/10 text-amber-900 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/20"
                  }`}
                >
                  🔒 {catalogStats.lockedFuture} Locked / Future Release
                </button>
              </div>

              <p className="text-[11px] leading-relaxed text-stone-600 dark:text-slate-400">
                <strong className="text-emerald-700 dark:text-emerald-400">{catalogStats.zeroClick} OSes</strong> support true <strong>0-Click Ready VM</strong> boot (Modes 1–3).{" "}
                <strong className="text-blue-700 dark:text-blue-400">{catalogStats.setup} OSes</strong> auto-download &amp; launch directly (Live tools) or take <strong>2–3 setup clicks</strong>.{" "}
                <strong className="text-amber-800 dark:text-amber-400">{catalogStats.lockedFuture} Locked OSes</strong> ({catalogStats.lockedVendor} vendor/EULA/hardware + {catalogStats.sfBlocked} SourceForge bot-blocked) are <strong>coming in future versions</strong> — today, click <em>Open Official Site</em> &amp; link your downloaded ISO via <em>Select Local ISO</em>.{" "}
                <span>Mode 4 (No USB) <strong>~48–60 MB Netboot</strong> is real-hardware verified on HP Laptop 15-dy5xxx (Kali 2026.4 + Windows 11 dual-boot; Secure Boot OFF &amp; Manual partition confirmation required).</span>
              </p>
            </div>

            {discoveredIsos.length > 0 && (
              <div className="mb-5 p-3.5 rounded-2xl bg-amber-500/10 dark:bg-blue-500/10 border border-amber-500/30 dark:border-blue-500/30 animate-[fadeIn_0.3s_ease-out]">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-700 dark:text-blue-400" />
                    <span className="text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider">
                      {discoveredIsos.length} Local ISO Images Detected on Your PC (Instant 0 GB Switch)
                    </span>
                  </div>
                  <button 
                    type="button" 
                    onClick={scanCache}
                    disabled={isScanningCache}
                    className="text-[11px] font-mono text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3 h-3 ${isScanningCache ? 'animate-spin' : ''}`} />
                    Rescan PC
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {discoveredIsos.map((iso, i) => {
                    const isLinked = localIsoPaths[iso.detected_os_id || ""] === iso.path;
                    return (
                      <div 
                        key={i}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                          isLinked 
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-900 dark:text-emerald-200 shadow-sm'
                            : 'bg-white/80 dark:bg-black/40 border-stone-200 dark:border-white/10 text-stone-800 dark:text-slate-200 hover:border-amber-700/40 dark:hover:border-blue-500/40'
                        }`}
                      >
                        <span>{iso.glyph || "💿"}</span>
                        <div className="truncate max-w-[220px]" title={iso.path}>
                          <span className="font-bold">{iso.detected_os_name || iso.file_name}</span>
                          <span className="text-[10px] text-stone-500 dark:text-slate-400 ml-1 font-mono">({(iso.size_mb / 1024).toFixed(1)} GB)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleUseDiscoveredIso(iso)}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                            isLinked
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-800 dark:bg-blue-600 text-white hover:opacity-90'
                          }`}
                        >
                          {isLinked ? "✓ Linked" : "Use ISO"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
        
            <div className="flex-grow custom-scrollbar overflow-y-auto pr-2 -mr-2">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-8">
                {filteredOS.map((os: any) => {
                  const isSelected = selectedOSSet.has(os.id);
                  const intent = selectedIntents[os.id] || 'micro_vm';
                  const editions = os.editions as any[] | undefined;
                  const currentEditionId = selectedEditions[os.id] || (editions && editions.length > 0 ? editions[0].id : undefined);
                  const activeEdition = editions?.find((e: any) => e.id === currentEditionId) || (editions && editions.length > 0 ? editions[0] : null);
                      const isLocalLinked = !!localIsoPaths[os.id];
                      const canSelect = !os.locked || isLocalLinked;
                      const hasZeroClickEdition = !!editions?.some((e: any) => isCloudImageUrl(e.isoUrl));
                      const preFlightGuide = getPreFlightGuide(os, intent, isLocalLinked, activeEdition?.isoUrl);
                      const isLockedGuideOpen = !canSelect && expandedLockedGuideId === os.id;
                      
                      return (
                        <div 
                          key={os.id}
                          role="checkbox"
                          aria-checked={isSelected}
                          aria-disabled={!canSelect}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === ' ' || e.key === 'Enter') {
                              e.preventDefault();
                              if (canSelect) toggleOS(os.id);
                              else setExpandedLockedGuideId(prev => prev === os.id ? null : os.id);
                            }
                          }}
                          className={`rounded-2xl p-4.5 flex flex-col justify-between transition-all cursor-pointer relative border
                            ${!canSelect ? 'opacity-90 bg-stone-100/70 dark:bg-white/[0.02] border-stone-200 dark:border-white/10 hover:border-amber-600/40' : 
                              isSelected ? 'border-amber-700 bg-amber-500/10 dark:border-blue-500 dark:bg-blue-500/10 shadow-[0_0_20px_rgba(180,100,50,0.15)] dark:shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-[#fbf8f3] dark:bg-white/[0.03] border-[#ebe3d5] dark:border-white/10 hover:border-amber-700/30 dark:hover:border-white/20 hover:bg-[#f6f0e4] dark:hover:bg-white/[0.05]'}`}
                          onClick={() => canSelect ? toggleOS(os.id) : setExpandedLockedGuideId(prev => prev === os.id ? null : os.id)}
                        >
                          {isSelected && canSelect && (
                            <div className="absolute top-3.5 right-3.5 w-2.5 h-2.5 rounded-full bg-amber-600 dark:bg-blue-500 shadow-[0_0_8px_rgba(217,119,6,0.8)] dark:shadow-[0_0_8px_rgba(59,130,246,0.8)] z-10"></div>
                          )}

                      <div>
                        <div className="flex items-start gap-3.5 mb-2.5 pr-4">
                          <OSLogo id={os.id} size={36} className="flex-shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-stone-900 dark:text-white font-bold text-sm sm:text-base leading-tight min-w-0">
                                {os.name}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                {hasZeroClickEdition && !isLocalLinked && (
                                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                                    ⚡ 0-CLICK VM
                                  </span>
                                )}
                                {isLocalLinked && (
                                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                                    0 GB
                                  </span>
                                )}
                                {activeEdition && (
                                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/15 dark:bg-blue-500/15 text-amber-800 dark:text-blue-400 border border-amber-500/30 dark:border-blue-500/30">
                                    {activeEdition.size}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-stone-500 dark:text-slate-400 text-xs leading-relaxed mt-1 line-clamp-2">
                              {os.sub || (os as any).category || "Official Release"}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {os.locked && !isLocalLinked && (
                        <div className="mt-3 pt-2.5 border-t border-[#ebe3d5] dark:border-white/10 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono text-amber-800 dark:text-amber-300 font-semibold">
                              Manual Steps Required • Click card for guide
                            </span>
                            <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => setExpandedLockedGuideId(prev => prev === os.id ? null : os.id)}
                                className="text-[11px] font-mono text-stone-600 dark:text-slate-300 hover:underline"
                              >
                                {isLockedGuideOpen ? "Hide Note" : "Pre-Steps ▾"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePickCustomIso(os.id)}
                                className="text-[11px] font-mono text-amber-800 dark:text-blue-400 hover:underline flex items-center gap-1"
                              >
                                <FolderOpen className="w-3 h-3" />
                                <span>Link Local ISO</span>
                              </button>
                            </div>
                          </div>
                          {isLockedGuideOpen && (
                            <PreFlightNote
                              guide={preFlightGuide}
                              officialSite={os.officialSite}
                              onPickLocalIso={() => handlePickCustomIso(os.id)}
                              showManualButtons
                              compact
                            />
                          )}
                        </div>
                      )}

                      {isSelected && canSelect && (
                        <div className="mt-3 pt-3 border-t border-[#ebe3d5] dark:border-white/10 flex flex-col gap-2.5 min-w-0 max-w-full" onClick={(e) => e.stopPropagation()}>
                          <div className="min-w-0 max-w-full overflow-hidden">
                            <label className="text-[11px] text-stone-600 dark:text-slate-400 block mb-1 font-medium">Execution Method:</label>
                            <select 
                              className="bg-[#fbf8f3] dark:bg-[#090b10] border border-[#dcd2c4] dark:border-white/15 rounded-lg px-2.5 py-1.5 text-stone-900 dark:text-white w-full max-w-full truncate text-xs font-medium focus:outline-none focus:border-amber-700 dark:focus:border-blue-500 transition-colors"
                              value={intent}
                              onChange={(e) => handleIntentChange(os.id, e.target.value)}
                            >
                              <option value="micro_vm">⭐ 1. Micro-VM (QEMU Sandbox)</option>
                              <option value="vbox_vm">2. VirtualBox VM</option>
                              <option value="vmware_vm">3. VMware Workstation VM</option>
                              <option value="baremetal_grub">4. Bare-Metal Dual-Boot (No USB)</option>
                              <option value="usb_live">5. Live USB (Raw DD Flash)</option>
                              <option value="usb_installer">6. USB Dual-Boot (Ventoy)</option>
                            </select>
                          </div>

                          {editions && editions.length > 1 && (
                            <div className="min-w-0 max-w-full overflow-hidden">
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-[11px] text-stone-600 dark:text-slate-400 font-medium">Edition / Flavor:</label>
                                {activeEdition && (
                                  <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-blue-400">
                                    {activeEdition.size}
                                  </span>
                                )}
                              </div>
                              <select 
                                className="bg-[#fbf8f3] dark:bg-[#090b10] border border-[#dcd2c4] dark:border-white/15 rounded-lg px-3 py-1.5 text-stone-900 dark:text-white w-full text-xs font-medium focus:outline-none focus:border-amber-700 dark:focus:border-blue-500 transition-colors"
                                value={currentEditionId}
                                onChange={(e) => handleEditionChange(os.id, e.target.value)}
                              >
                                {editions.map((ed: any) => (
                                  <option key={ed.id} value={ed.id}>
                                    {ed.name} ({ed.size})
                                  </option>
                                ))}
                              </select>
                              {activeEdition?.desc && (
                                <p className="text-[10px] text-stone-500 dark:text-slate-400 mt-1 font-mono leading-tight">
                                  {activeEdition.desc}
                                </p>
                              )}
                            </div>
                          )}

                          {isLocalLinked ? (
                            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
                              <div className="truncate pr-2">
                                <div className="font-bold flex items-center gap-1">
                                  <span>⚡</span> Local ISO Linked (0 GB Download)
                                </div>
                                <div className="text-[10px] text-stone-500 dark:text-slate-400 truncate font-mono mt-0.5">
                                  {localIsoPaths[os.id]}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (setLocalIsoPaths) {
                                    setLocalIsoPaths(prev => {
                                      const next = { ...prev };
                                      delete next[os.id];
                                      return next;
                                    });
                                  }
                                }}
                                className="p-1 hover:bg-emerald-500/20 rounded-md text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-white shrink-0"
                                title="Unlink local ISO and download official fresh release instead"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => handlePickCustomIso(os.id)}
                                className="text-[11px] font-mono text-amber-800 dark:text-blue-400 hover:underline flex items-center gap-1"
                              >
                                <FolderOpen className="w-3 h-3" />
                                <span>Have an ISO for {os.name}? Link it</span>
                              </button>
                            </div>
                          )}

                          <PreFlightNote guide={preFlightGuide} compact />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {filteredOS.length === 0 && (
                <div className="py-16 text-center text-stone-500 dark:text-slate-400">
                  <p className="text-base font-semibold text-stone-900 dark:text-white mb-1">No distributions match "{searchQuery}"</p>
                  <p className="text-xs text-stone-500 dark:text-slate-500">Try searching for Ubuntu, Kali, Arch, Debian, Fedora, or clear the search query.</p>
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex justify-between items-center pt-4 border-t border-[#ebe3d5] dark:border-white/10">
          <button 
            className="bg-[#f0ebe1] hover:bg-[#e4ddce] text-stone-800 dark:bg-white/5 dark:hover:bg-white/10 dark:text-white text-xs font-semibold py-2.5 px-5 rounded-xl transition-colors flex items-center gap-2 border border-[#ded3c4] dark:border-white/10"
            onClick={onBack}
          >
            <span>←</span> Back
          </button>
          
          <div className="text-xs text-stone-600 dark:text-slate-400 font-mono">
            {selectableCount === 0 ? "Select at least 1 OS to proceed" : `${selectableCount} OS selected`}
          </div>

          <button 
            className={`text-xs font-semibold py-2.5 px-6 rounded-xl transition-all flex items-center gap-2 text-white
              ${selectableCount > 0 
                ? 'bg-amber-800 hover:bg-amber-900 dark:bg-blue-600 dark:hover:bg-blue-500 shadow-[0_2px_12px_rgba(180,100,50,0.35)] dark:shadow-[0_2px_12px_rgba(59,130,246,0.4)]' 
                : 'bg-stone-200 dark:bg-white/10 text-stone-400 dark:text-slate-500 cursor-not-allowed'}`}
            onClick={onNext}
            disabled={selectableCount === 0}
          >
            Continue <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
