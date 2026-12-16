export interface PreFlightGuide {
  badge: "1-CLICK READY" | "GUIDED SETUP" | "MANUAL ISO + STEPS";
  tone: "emerald" | "blue" | "amber";
  title: string;
  steps: string[];
}

const AUTO_CLOUD_INIT_IDS = new Set([
  "ubuntu",
  "ubuntu-server",
  "debian",
  "fedora",
  "win11",
  "win10",
  "arch",
  "kali",
  "alpine",
  "centos",
  "rocky",
  "almalinux",
  "mint",
]);

const APPLE_HARDWARE_IDS = new Set(["macos", "asahi"]);
const MOBILE_HARDWARE_IDS = new Set(["grapheneos"]);
const WINDOWS_FAMILY_IDS = new Set(["win11", "win10", "winserver", "commandovm"]);

/** Returns exact click-by-click pre-flight steps for non-1-click OSes or deployment modes. */
export function getPreFlightGuide(
  os: { id: string; name: string; locked?: boolean; officialSite?: string },
  intent: string = "micro_vm",
  isLocalLinked: boolean = false
): PreFlightGuide {
  // 1. Locked / manual-ISO OSes (before user links a local ISO)
  if (os.locked && !isLocalLinked) {
    if (WINDOWS_FAMILY_IDS.has(os.id)) {
      return {
        badge: "MANUAL ISO + STEPS",
        tone: "amber",
        title: `${os.name} needs an official local ISO before starting:`,
        steps: [
          "Click 'Open Official Site' below and download the Windows ISO (or run MediaCreationTool -> Save ISO).",
          "Return here and click 'Link Local ISO' to attach that .iso file to this card.",
          "Pick Execution Method: choose Micro-VM for instant sandbox, or Bare-Metal / USB (enable TPM 2.0 + Secure Boot in BIOS).",
        ],
      };
    }

    if (APPLE_HARDWARE_IDS.has(os.id)) {
      return {
        badge: "MANUAL ISO + STEPS",
        tone: "amber",
        title: `${os.name} has Apple-hardware restrictions:`,
        steps: [
          "Click 'Open Official Site' to inspect Apple Silicon / Intel Apple requirements (cannot dual-boot on standard x86_64 Windows PCs).",
          "For local lab use, obtain a compatible recovery/image file, click 'Link Local ISO', and select Micro-VM.",
        ],
      };
    }

    if (MOBILE_HARDWARE_IDS.has(os.id)) {
      return {
        badge: "MANUAL ISO + STEPS",
        tone: "amber",
        title: `${os.name} installs only to Google Pixel phones:`,
        steps: [
          "Click 'Open Official Site' (grapheneos.org/install) in Chrome — it flashes over USB via WebUSB, not onto a PC disk.",
          "Connect your unlocked Pixel via USB-C and enable OEM Unlocking in Android Developer Options before flashing.",
        ],
      };
    }

    return {
      badge: "MANUAL ISO + STEPS",
      tone: "amber",
      title: `${os.name} requires manual download or vendor portal login:`,
      steps: [
        "Click 'Open Official Site' below to grab the official .iso / .img file from the publisher's page.",
        "Come back here and click 'Link Local ISO' to select your downloaded file and unlock this card.",
        "Choose your deployment mode (Micro-VM recommended first) and click 'Continue →' at bottom-right.",
      ],
    };
  }

  // 2. Unlocked / Local-ISO-linked OSes: guide depends on the chosen deployment mode
  if (intent === "baremetal_grub") {
    return {
      badge: "GUIDED SETUP",
      tone: "amber",
      title: "Bare-Metal Dual-Boot Pre-Checks:",
      steps: [
        "Ensure OSwitch is running as Administrator (Welcome screen -> 'Relaunch as Admin' if needed).",
        "Turn OFF BitLocker & Windows Fast Startup, and keep at least 20+ GB unallocated/free on your target drive.",
        "Click 'Continue →' -> set partition size -> click 'Start Provisioning', then Restart PC and choose OSwitch / Boot entry.",
      ],
    };
  }

  if (intent === "usb_live" || intent === "usb_installer") {
    return {
      badge: "GUIDED SETUP",
      tone: "amber",
      title: "Multi-Boot USB Pre-Steps (Formats Drive):",
      steps: [
        "Plug in an empty 16+ GB USB pendrive and back up any important files first (USB will be formatted to Ventoy GPT).",
        "Click 'Continue →' -> 'Start Provisioning', confirm your USB drive letter, and wait until Ventoy + ISO copy completes.",
        "Reboot PC, tap F9 / F11 / F12 for Boot Menu, pick UEFI USB, then choose this OS inside the Ventoy screen.",
      ],
    };
  }

  if (intent === "vbox_vm" || intent === "vmware_vm") {
    const engineName = intent === "vbox_vm" ? "Oracle VirtualBox" : "VMware Workstation Pro";
    return {
      badge: "GUIDED SETUP",
      tone: "blue",
      title: `${engineName} Setup Steps:`,
      steps: [
        `Confirm ${engineName} is already installed on this Windows PC (and Intel VT-x / AMD-V is enabled in BIOS).`,
        "Click 'Continue →' -> 'Start Provisioning' to download the ISO and register the VM automatically.",
        "Inside the VM window that opens, step through the guest OS installer (Language -> Disk -> User -> Reboot).",
      ],
    };
  }

  // Default: micro_vm (QEMU Standalone)
  if (AUTO_CLOUD_INIT_IDS.has(os.id)) {
    return {
      badge: "1-CLICK READY",
      tone: "emerald",
      title: "Pure 1-Click Standalone Micro-VM:",
      steps: [
        "Click 'Continue →' (bottom-right) -> optional tools -> click 'Start Provisioning' on Step 6.",
        "OSwitch streams the ISO (or uses your Local ISO), injects automated setup config, and boots QEMU automatically.",
      ],
    };
  }

  return {
    badge: "GUIDED SETUP",
    tone: "blue",
    title: "QEMU Micro-VM (Interactive Boot):",
    steps: [
      "Click 'Continue →' -> 'Start Provisioning' to stream/attach the ISO and open the QEMU VM automatically.",
      "This OS uses an interactive boot/installer UI — press Enter in the QEMU window and follow its on-screen setup steps.",
    ],
  };
}
