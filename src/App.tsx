import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, Search, Disc, HardDrive, Package, Infinity as InfinityIcon, 
  Power, ShieldCheck, TerminalSquare, Cpu, Usb
} from "lucide-react";
import StepWelcome from "./StepWelcome";
import StepScan from "./StepScan";
import StepChooseOS from "./StepChooseOS";
import StepManageOS from "./StepManageOS";
import StepMultiBootUSB from "./StepMultiBootUSB";
import StepDiskSpace from "./StepDiskSpace";
import StepConfigure from "./StepConfigure";
import StepBundles from "./StepBundles";
import StepTools from "./StepTools";
import StepInstall from "./StepInstall";
import StepBootSwitch from "./StepBootSwitch";
import SplashScreen from "./SplashScreen";
import Onboarding from "./Onboarding";
import { OS_CATALOG } from "./constants";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import "./App.css";

// 🌐 Cloud Catalog & R2 Zero-Click Recipes CDN URLs
const CLOUD_CATALOG_URL = "https://raw.githubusercontent.com/subbareddypalagiri/osswitch-v2/master/catalog.json";
const CLOUD_RECIPES_URL = "https://pub-d77d2e3bb24c4dd2936a1853d8c91b9f.r2.dev/recipes.json";

const NAV_SECTIONS = [
  {
    title: "GENERAL",
    items: [
      { index: 0, label: "Welcome", icon: Home },
      { index: 1, label: "System Scan", icon: Search }
    ]
  },
  {
    title: "INSTALL WIZARD",
    items: [
      { index: 2, label: "Choose OS", icon: Disc },
      { index: 3, label: "Disk Partition", icon: HardDrive },
      { index: 4, label: "Software Bundles", icon: Package },
      { index: 5, label: "Tools Store", icon: InfinityIcon },
      { index: 7, label: "Configure & Auth", icon: ShieldCheck },
      { index: 8, label: "Run Console", icon: TerminalSquare }
    ]
  },
  {
    title: "OS MANAGEMENT",
    items: [
      { index: 9, label: "Manage OS", icon: Cpu },
      { index: 10, label: "Multi-Boot USB", icon: Usb },
      { index: 6, label: "Boot Switcher", icon: Power }
    ]
  }
];

const WIZARD_ORDER = [0, 1, 2, 3, 4, 5, 7, 8];

function App() {
  const [viewState, setViewState] = useState<"splash" | "onboarding" | "app">("splash");
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedOS, setSelectedOS] = useState<string[]>([]);
  const [selectedIntents, setSelectedIntents] = useState<Record<string, string>>({});
  const [selectedEditions, setSelectedEditions] = useState<Record<string, string>>({});
  const [selectedBundles, setSelectedBundles] = useState<string[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [backupEnabled, setBackupEnabled] = useState(true);
  const [perms, setPerms] = useState<boolean[]>([false, false, false, false]);
  const [osSpace, setOsSpace] = useState(100);
  const [userName, setUserName] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [hostName, setHostName] = useState("");
  const [localIsoPaths, setLocalIsoPaths] = useState<Record<string, string>>({});
  
  // 0ms Latency Local Caching Engine
  const [catalog, setCatalog] = useState(() => {
    try {
      const cached = localStorage.getItem("oswitch_catalog_cache");
      if (cached) {
        const cloudData = JSON.parse(cached);
        if (cloudData && typeof cloudData === "object" && !Array.isArray(cloudData)) {
          return OS_CATALOG.map(entry => {
            const cloud = cloudData[entry.id.replace(/-/g, "_")] || cloudData[entry.id];
            if (cloud && typeof cloud === "object") {
              const nextIso = (typeof cloud.isoUrl === "string" && cloud.isoUrl.trim() !== "") ? cloud.isoUrl : entry.isoUrl;
              const nextEditions = entry.editions?.map((ed, idx) =>
                idx === 0 && nextIso ? { ...ed, isoUrl: nextIso } : ed
              );
              return {
                ...entry,
                isoUrl: nextIso,
                editions: nextEditions,
                officialSite: typeof cloud.officialSite === "string" ? cloud.officialSite : entry.officialSite,
                locked: typeof cloud.locked === "boolean" ? cloud.locked : entry.locked
              };
            }
            return entry;
          });
        }
      }
    } catch (e) {}
    return OS_CATALOG;
  });
  
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    fetch(CLOUD_RECIPES_URL, { cache: "no-store" })
      .then(res => (res.ok ? res.json() : null))
      .then(recipes => {
        if (recipes && typeof recipes === "object" && recipes.zero_click_recipes) {
          try { localStorage.setItem("oswitch_recipes_cache", JSON.stringify(recipes)); } catch {}
        }
      })
      .catch(() => { /* optional R2 recipes cache — falls back to bundled catalog */ });

    // Silently check edge CDN in the background
    fetch(CLOUD_CATALOG_URL, { cache: "no-store" })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        return res.json();
      })
      .then((cloudData) => {
        if (!cloudData || typeof cloudData !== "object" || Array.isArray(cloudData)) return;
        
        // Save to local physical cache for instant loading next time
        localStorage.setItem("oswitch_catalog_cache", JSON.stringify(cloudData));
        
        setCatalog(prev => {
            const currentIds = new Set(prev.map(e => e.id));
            const newEntries: any[] = [];
            for (const key in cloudData) {
                const normalizedId = key.replace(/_/g, "-");
                if (!currentIds.has(normalizedId) && !currentIds.has(key)) {
                    newEntries.push({
                        id: normalizedId,
                        name: cloudData[key].name || "Unknown OS",
                        category: cloudData[key].category || "Other",
                        isoUrl: cloudData[key].isoUrl || "",
                        officialSite: cloudData[key].officialSite,
                        locked: !!cloudData[key].locked
                    });
                }
            }
            return [...prev.map(entry => {
              const normalizedId = entry.id.replace(/-/g, "_");
              const cloud = cloudData[normalizedId] || cloudData[entry.id];
              if (cloud && typeof cloud === "object") {
                const nextIso = (typeof cloud.isoUrl === "string" && cloud.isoUrl.trim() !== "") ? cloud.isoUrl : entry.isoUrl;
                const nextEditions = entry.editions?.map((ed, idx) =>
                  idx === 0 && nextIso ? { ...ed, isoUrl: nextIso } : ed
                );
                return {
                  ...entry,
                  isoUrl: nextIso,
                  editions: nextEditions,
                  officialSite: typeof cloud.officialSite === "string" ? cloud.officialSite : entry.officialSite,
                  locked: typeof cloud.locked === "boolean" ? cloud.locked : entry.locked
                };
              }
              return entry;
            }), ...newEntries];
        });
      })
      .catch(() => console.warn("⚠️ [OSwitch] Edge CDN unavailable, relying on Local Cache."));
  }, []);

  const hasBaremetalIntent = selectedOS.some(id => (selectedIntents[id] || "micro_vm") === "baremetal_grub");

  const goNext = () => {
    const pos = WIZARD_ORDER.indexOf(currentStep);
    if (pos === -1) {
      setCurrentStep(0);
      return;
    }
    let nextPos = pos + 1;
    // Skip Disk Partition step unless user selected Bare-Metal Dual Boot
    if (WIZARD_ORDER[nextPos] === 3 && !hasBaremetalIntent) {
      nextPos += 1;
    }
    if (nextPos < WIZARD_ORDER.length) {
      setCurrentStep(WIZARD_ORDER[nextPos]);
    }
  };

  const isStepCompleted = (index: number) => {
    if (index === 2) return selectedOS.length > 0;
    if (index === 3) return selectedOS.length > 0 && hasBaremetalIntent;
    if (index === 4) return selectedBundles.length > 0;
    if (index === 5) return selectedTools.length > 0;
    return false; 
  };

  const goBack = () => {
    const pos = WIZARD_ORDER.indexOf(currentStep);
    if (pos <= 0) {
      setCurrentStep(0);
      return;
    }
    let prevPos = pos - 1;
    if (WIZARD_ORDER[prevPos] === 3 && !hasBaremetalIntent) {
      prevPos -= 1;
    }
    if (prevPos >= 0) {
      setCurrentStep(WIZARD_ORDER[prevPos]);
    }
  };

  if (viewState === "splash") {
    return (
      <SplashScreen
        onFinish={() => {
          const seen = typeof window !== "undefined" && localStorage.getItem("oswitch_onboarded") === "1";
          setViewState(seen ? "app" : "onboarding");
        }}
      />
    );
  }

  if (viewState === "onboarding") {
    return (
      <Onboarding
        onFinish={() => {
          try { localStorage.setItem("oswitch_onboarded", "1"); } catch {}
          setViewState("app");
        }}
      />
    );
  }

  // Content for the active step
  const renderStepContent = () => {
    switch (currentStep) {
      case 0: return <StepWelcome onNext={goNext} />;
      case 1: return <StepScan onNext={goNext} onBack={goBack} />;
      case 2: return <StepChooseOS 
                onNext={goNext} onBack={goBack} 
                selectedOS={selectedOS} setSelectedOS={setSelectedOS}
                selectedIntents={selectedIntents} setSelectedIntents={setSelectedIntents}
                selectedEditions={selectedEditions} setSelectedEditions={setSelectedEditions}
                catalog={catalog}
                localIsoPaths={localIsoPaths}
                setLocalIsoPaths={setLocalIsoPaths} />;
      case 3: return <StepDiskSpace
                onNext={goNext} onBack={goBack}
                selectedOS={selectedOS} 
                osSpace={osSpace} setOsSpace={setOsSpace} />;
      case 4: return <StepBundles 
                onNext={goNext} onBack={goBack} 
                selectedBundles={selectedBundles} setSelectedBundles={setSelectedBundles} />;
      case 5: return <StepTools 
                onNext={goNext} onBack={goBack} 
                selectedTools={selectedTools} setSelectedTools={setSelectedTools} />;
      case 6: return <StepBootSwitch onBack={goBack} onNext={goNext} />;
      case 7: return <StepConfigure 
                onNext={goNext} onBack={goBack} 
                backupEnabled={backupEnabled} setBackupEnabled={setBackupEnabled}
                perms={perms} setPerms={setPerms}
                userName={userName} setUserName={setUserName}
                userPassword={userPassword} setUserPassword={setUserPassword}
                hostName={hostName} setHostName={setHostName} />;
      case 8: return <StepInstall 
                onNext={goNext} onBack={goBack}
                selectedOS={selectedOS} selectedIntents={selectedIntents}
                selectedEditions={selectedEditions}
                selectedBundles={selectedBundles} selectedTools={selectedTools}
                osSpace={osSpace}
                backupEnabled={backupEnabled} catalog={catalog}
                isInstalling={isInstalling} setIsInstalling={setIsInstalling}
                userName={userName} userPassword={userPassword} hostName={hostName}
                localIsoPaths={localIsoPaths}
                setLocalIsoPaths={setLocalIsoPaths} />;
      case 9: return <StepManageOS onNext={() => setCurrentStep(3)} onBack={() => setCurrentStep(2)} />;
      case 10: return <StepMultiBootUSB catalog={catalog} />;
      default: return null;
    }
  };

  return (
    <>
      <ThemeToggle />

      <div className="mesh-bg">
        <div className="mesh-blob mesh-blob-1"></div>
        <div className="mesh-blob mesh-blob-2"></div>
        <div className="mesh-blob mesh-blob-3"></div>
      </div>

      <div className="flex w-full h-full overflow-x-hidden text-slate-900 dark:text-[#f5f5f7]">
        {/* Apple-Tier Responsive Sidebar */}
        <aside className="w-[68px] md:w-[216px] lg:w-[260px] shrink-0 h-full flex flex-col border-r border-[#e2d8cc] dark:border-white/5 bg-white/70 dark:bg-[#141419]/50 backdrop-blur-3xl pt-8 md:pt-10 pb-6 px-2 md:px-4">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-8 md:mb-10 px-1 md:px-2 cursor-pointer transition-opacity hover:opacity-80">
            <Logo className="w-8 h-8 shrink-0" />
            <span className="hidden md:inline font-semibold text-xl tracking-tight text-stone-900 dark:text-white">OSwitch</span>
          </div>

          <div className="flex-grow overflow-y-auto custom-scrollbar pr-0.5 md:pr-1 space-y-5 md:space-y-6">
            {NAV_SECTIONS.map((section, sIdx) => (
              <div key={sIdx}>
                <div className="hidden md:block text-[10px] font-bold text-stone-500 dark:text-[#86868b] mb-2 tracking-wider pl-3 uppercase">
                  {section.title}
                </div>
                <ul className="list-none space-y-1">
                  {section.items.map((item) => {
                    const isActive = currentStep === item.index;
                    const isCompleted = isStepCompleted(item.index);
                    const Icon = item.icon;
                    
                    return (
                      <li 
                        key={item.index}
                        title={item.label}
                        onClick={() => !isInstalling && setCurrentStep(item.index)}
                        className={`
                          px-2 md:px-3 py-2 rounded-lg flex items-center justify-center md:justify-start gap-3 text-[13px] font-medium transition-all duration-200 cursor-pointer
                          ${isActive 
                            ? 'bg-amber-800/15 text-amber-900 dark:bg-[#007aff]/15 dark:text-[#007aff] shadow-[inset_0_0_0_1px_rgba(180,100,50,0.3)] dark:shadow-[inset_0_0_0_1px_rgba(0,122,255,0.2)] font-semibold' 
                            : isInstalling 
                              ? 'text-stone-400 dark:text-[#86868b] cursor-not-allowed opacity-50' 
                              : 'text-stone-600 hover:bg-[#f0ebe1] hover:text-stone-900 dark:text-[#a1a1a6] dark:hover:bg-white/5 dark:hover:text-white'}
                        `}
                      >
                        <div className={`transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}>
                          <Icon size={16} strokeWidth={isActive ? 2.5 : 2} className={isCompleted && !isActive ? "text-[#34c759]" : ""} />
                        </div>
                        <span className="hidden md:inline truncate">{item.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content Area with Framer Motion Transitions */}
        <main className="flex-grow min-w-0 flex flex-col h-full min-h-0 overflow-x-hidden relative">
          <div className="pt-6 md:pt-8 pb-6 md:pb-8 px-3 sm:px-6 lg:px-12 flex-grow min-h-0 min-w-0 custom-scrollbar overflow-y-auto overflow-x-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                className="h-full"
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
