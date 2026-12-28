export interface PreFlightGuide {
  badge: string;
  tone: "emerald" | "blue" | "amber";
  title: string;
  summary: string;
  autoCount: number;
  userCount: number;
  totalCount: number;
  appSteps: string[];
  userSteps: string[];
}

type OsFamily =
  | "windows"
  | "apple"
  | "mobile"
  | "netboot"
  | "arch"
  | "ubuntu"
  | "debian"
  | "fedora"
  | "other";

const APPLE_HARDWARE_IDS = new Set(["macos", "asahi"]);
const MOBILE_HARDWARE_IDS = new Set(["grapheneos"]);
const WINDOWS_FAMILY_IDS = new Set(["win11", "win10", "winserver", "commandovm"]);
const ARCH_FAMILY_IDS = new Set([
  "arch",
  "blackarch",
  "manjaro",
  "endeavouros",
  "garuda",
  "garuda-dragonfly",
  "cachyos",
  "athena",
  "artix",
]);
const UBUNTU_FAMILY_IDS = new Set([
  "ubuntu",
  "ubuntu-server",
  "ubuntu-mate",
  "ubuntu-budgie",
  "ubuntu-studio",
  "ubuntu-cinnamon",
  "ubuntu-unity",
  "kubuntu",
  "xubuntu",
  "lubuntu",
  "mint",
  "pop",
  "pop-cosmic",
  "zorin",
  "zorin-lite",
  "kdeneon",
  "elementary",
  "trisquel",
  "rescuezilla",
]);
const DEBIAN_FAMILY_IDS = new Set([
  "debian",
  "lmde",
  "kali",
  "parrot",
  "mxlinux",
  "linuxlite",
  "peppermint",
  "bodhi",
  "antiX",
  "devuan",
  "q4os",
  "pureos",
  "tails",
  "proxmox",
  "proxmox-pbs",
]);
const FEDORA_FAMILY_IDS = new Set([
  "fedora",
  "fedora-kde",
  "fedora-xfce",
  "fedora-server",
  "fedora-kinoite",
  "fedora-silverblue",
  "nobara",
  "bazzite",
  "centos",
  "rocky",
  "almalinux",
  "oracle",
  "rhel",
  "sles",
  "eurolinux",
  "miraclelinux",
  "springdale",
  "opensuse",
  "opensuse-leap",
]);

function detectOsFamily(id: string): OsFamily {
  const lower = id.toLowerCase();
  if (lower === "netboot") return "netboot";
  if (WINDOWS_FAMILY_IDS.has(id) || lower.startsWith("win")) return "windows";
  if (APPLE_HARDWARE_IDS.has(id)) return "apple";
  if (MOBILE_HARDWARE_IDS.has(id)) return "mobile";
  if (ARCH_FAMILY_IDS.has(id) || lower.includes("arch")) return "arch";
  if (UBUNTU_FAMILY_IDS.has(id) || lower.includes("ubuntu")) return "ubuntu";
  if (DEBIAN_FAMILY_IDS.has(id) || lower.includes("debian")) return "debian";
  if (FEDORA_FAMILY_IDS.has(id) || lower.includes("fedora")) return "fedora";
  return "other";
}

function buildGuide(
  title: string,
  appSteps: string[],
  userSteps: string[],
  toneOverride?: "emerald" | "blue" | "amber"
): PreFlightGuide {
  const autoCount = appSteps.length;
  const userCount = userSteps.length;
  const totalCount = autoCount + userCount;
  const badge =
    userCount === 0
      ? `${autoCount}/${totalCount} AUTO • 1-CLICK`
      : `${autoCount}/${totalCount} AUTO • ${userCount} BY YOU`;
  const summary =
    userCount === 0
      ? `OSwitch handles all ${totalCount} steps automatically.`
      : `Out of ${totalCount} total steps, OSwitch automates ${autoCount} and you handle ${userCount}.`;
  const tone =
    toneOverride ??
    (userCount === 0 ? "emerald" : autoCount > userCount ? "blue" : "amber");

  return {
    badge,
    tone,
    title,
    summary,
    autoCount,
    userCount,
    totalCount,
    appSteps,
    userSteps,
  };
}

export function isCloudImageUrl(url?: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return (
    lower.endsWith(".qcow2") ||
    lower.endsWith(".qcow") ||
    lower.endsWith(".qcow2.xz") ||
    lower.endsWith(".qcow2.zst") ||
    lower.endsWith(".qcow2.tar.zst") ||
    lower.endsWith(".img.bz2") ||
    lower.endsWith(".img.zst") ||
    lower.endsWith(".raw.xz") ||
    lower.endsWith(".raw.zst") ||
    lower.includes("cloudimg") ||
    lower.includes("genericcloud") ||
    lower.includes("cloudinit") ||
    lower.includes("qemu_image")
  );
}

/**
 * Returns an honest, step-counted breakdown ("OSwitch automates X, you do Y")
 * matching the exact current backend behavior across all OS families and modes.
 */
export function getPreFlightGuide(
  os: { id: string; name: string; locked?: boolean; officialSite?: string },
  intent: string = "micro_vm",
  isLocalLinked: boolean = false,
  selectedEditionUrl?: string
): PreFlightGuide {
  const family = detectOsFamily(os.id);
  const isZeroClickCloud = !isLocalLinked && isCloudImageUrl(selectedEditionUrl);

  // 0. True 100% Zero-Click Pre-Installed Cloud Image Mode (Modes 1, 2, 3)
  if (
    isZeroClickCloud &&
    (intent === "micro_vm" || intent === "vbox_vm" || intent === "vmware_vm")
  ) {
    const engineName =
      intent === "vbox_vm"
        ? "Oracle VirtualBox"
        : intent === "vmware_vm"
          ? "VMware Workstation Pro"
          : "QEMU Micro-VM";
    const diskFmt =
      intent === "vbox_vm" ? ".vdi" : intent === "vmware_vm" ? ".vmdk" : ".qcow2";
    return buildGuide(
      `${os.name} — Zero-Click Ready OS (${engineName})`,
      [
        "Downloads the official pre-installed cloud image (.qcow2 — ~150–620 MB).",
        "Verifies magic bytes (QFI) & checks host free space + Defender exclusion.",
        `Auto-installs ${engineName} (and qemu-img if converting to ${diskFmt}) via winget.`,
        `Auto-resizes the ready OS disk to your slider size (20–200 GB ${diskFmt}).`,
        "Builds real #cloud-config cidata.iso (user, password, sudo, auto-grow root).",
        `Boots straight into ${os.name} login with ZERO installer or partition screens.`,
      ],
      [],
      "emerald"
    );
  }

  // 1. Locked / manual-ISO OSes (before user links a local ISO)
  if (os.locked && !isLocalLinked) {
    if (family === "windows") {
      return buildGuide(
        `${os.name} — Official ISO Required`,
        [
          "Opens the official Microsoft download page directly from this card.",
          "Validates and attaches your downloaded .iso with TPM/RAM/SecureBoot bypass XML ready.",
        ],
        [
          "Click 'Open Official Site' and download the Windows ISO (or MediaCreationTool → Save ISO).",
          "Return here and click 'Link Local ISO' to attach that .iso file.",
          "Pick a deployment mode (Micro-VM recommended first) and click 'Continue →'.",
        ],
        "amber"
      );
    }

    if (family === "apple") {
      return buildGuide(
        `${os.name} — Apple Hardware Restriction`,
        [
          "Opens the official publisher documentation page for hardware compatibility.",
        ],
        [
          "Review Apple Silicon / Intel Apple requirements (standard x86_64 Windows PCs cannot dual-boot this).",
          "If testing in a lab VM, obtain a compatible recovery/image file locally.",
          "Return here, click 'Link Local ISO', and select Micro-VM.",
        ],
        "amber"
      );
    }

    if (family === "mobile") {
      return buildGuide(
        `${os.name} — Pixel Phone WebUSB Install`,
        [
          "Opens the official GrapheneOS installer documentation page.",
        ],
        [
          "Open grapheneos.org/install in Chrome (it flashes over WebUSB, not onto a PC disk).",
          "Enable OEM Unlocking in Developer Options on a supported Google Pixel phone.",
          "Connect your Pixel over USB-C and complete flashing in the browser.",
        ],
        "amber"
      );
    }

    return buildGuide(
      `${os.name} — Manual ISO / Portal Download`,
      [
        "Opens the official vendor download portal from this card.",
        "Validates and links your downloaded .iso / .img file to unlock all modes.",
      ],
      [
        "Click 'Open Official Site' and download the official image (sign in if the vendor requires it).",
        "Return here and click 'Link Local ISO' to attach that file.",
        "Select your deployment mode and click 'Continue →'.",
      ],
      "amber"
    );
  }

  // 2. Mode 4: Native Bare-Metal (Live ISO Loopback via GRUB2 + BCD)
  if (intent === "baremetal_grub") {
    if (family === "windows") {
      return buildGuide(
        "Bare-Metal GRUB Loopback (Not for Windows ISOs)",
        [
          "Checks free space on C: and stages the Windows ISO in C:\\OSwitch.",
          "Creates a Windows BCD backup at C:\\OSwitch_BCD_Backup.",
          "Prepares unattended autounattend.xml staging files in C:\\OSwitch.",
        ],
        [
          "Run OSwitch as Administrator before starting any bare-metal task.",
          "Windows ISOs do NOT boot via Linux GRUB2 live loopback — do not rely on this mode for Windows.",
          "Switch Execution Method to USB Installer (for real hardware) or Micro-VM / VirtualBox / VMware.",
        ],
        "amber"
      );
    }

    const commonApp = [
      "Checks Secure Boot ON/OFF (ALL OSes), AC power, & free space on C: (min 28+ GB plan).",
      "Suspends BitLocker for 1 reboot (verifies success if active) & disables Fast Startup.",
      "Creates & verifies Windows BCD backup at C:\\OSwitch_BCD_Backup\\bcd_backup.",
      "Validates ISO copy, stages unattended files, & writes GRUB2 config (unattended + Live fallback).",
      "Registers UEFI entry with 1-time bootsequence (auto-returns to Windows if aborted; includes Cleanup button).",
    ];

    if (family === "arch") {
      return buildGuide(
        `${os.name} — Bare-Metal Live Loopback`,
        commonApp,
        [
          "Run OSwitch as Administrator and keep 20+ GB free on C:.",
          "Restart PC into BIOS (F2 / DEL / F10) and turn OFF Secure Boot (Arch loopback is blocked if ON).",
          "Choose the OSwitch Arch Live Loopback entry at the boot menu.",
          "Note: this boots a Live Loopback session (does not auto-carve a permanent partition) — use USB Installer to dual-boot permanently.",
        ],
        "amber"
      );
    }

    if (family === "fedora") {
      return buildGuide(
        `${os.name} — Bare-Metal Live Loopback`,
        commonApp,
        [
          "Run OSwitch as Administrator and keep 20+ GB free on C:.",
          "Restart PC into BIOS (F2 / DEL / F10) and disable Secure Boot if the EFI loader is blocked.",
          "Pick the OSwitch Live Loopback entry at reboot (uses CDLABEL=Fedora; some forks boot better via USB).",
        ],
        "amber"
      );
    }

    const lowerOsId = os.id.toLowerCase();
    if (lowerOsId === "kali" || lowerOsId === "debian" || lowerOsId === "debian-13") {
      return buildGuide(
        `${os.name} — Mode 4 No-USB Official Netboot (~48–60 MB)`,
        [
          "Checks Secure Boot OFF, AC power, BitLocker status, EFI free space (>= 65 MB), & host Wi-Fi chip.",
          "Backs up Windows BCD to C:\\OSwitch_BCD_Backup\\bcd_backup & pauses BitLocker safely.",
          "Downloads official matching netboot (~48–60 MB, skips 4.6 GB ISO) directly into EFI FAT32 (auto-clears Read-Only).",
          "Embeds preseed overlay (your user/pass/hostname, kali.download CDN, 10s DHCP, Realtek/Intel Wi-Fi firmware).",
          "Arms 1-time bootsequence into OSwitch (auto-returns to Windows if aborted).",
        ],
        [
          "Disable Secure Boot in BIOS (HP: F10 → Boot Options + 4-digit PIN; Dell/Lenovo: F2/F12).",
          "Keep Ethernet or phone USB tethering ready during install on Realtek Wi-Fi laptops.",
          "On the Partition disks screen, pick Manual and NEVER overwrite Windows C: or ESP.",
        ],
        "blue"
      );
    }

    if (family === "ubuntu" || family === "debian") {
      return buildGuide(
        `${os.name} — Bare-Metal Live Loopback`,
        commonApp,
        [
          "Run OSwitch as Administrator and keep 20+ GB free on C:.",
          "Restart PC into BIOS (F2 / DEL / F10) and disable Secure Boot if the bootloader is blocked.",
          "Choose the OSwitch Live Loopback entry at reboot (runs Live ISO Loopback, not a carved permanent partition install).",
        ],
        "amber"
      );
    }

    return buildGuide(
      `${os.name} — Bare-Metal Live Loopback`,
      commonApp,
      [
        "Run OSwitch as Administrator and keep 20+ GB free on C:.",
        "Restart PC into BIOS (F2 / DEL / F10) and disable Secure Boot if unsigned EFI is blocked.",
        "Select the OSwitch entry at reboot (runs as Live Loopback, not a permanent partition install).",
        "If this non-standard ISO drops to a GRUB prompt, switch to USB Live or Micro-VM instead.",
      ],
      "amber"
    );
  }

  // 3. Mode 5a: Live USB Portable (Raw DD Flasher)
  if (intent === "usb_live" || intent === "usb_flash") {
    const commonApp = [
      "Checks disk space & downloads the official ISO (or uses your Local ISO).",
      "Cleans and dismounts the target USB flash drive.",
      "Streams the ISO in 4 MB raw DD blocks (falls back to Rufus if locked).",
      "Scans for a writable USB partition and stages family answer files when present.",
      "Patches grub.cfg / archiso boot configs when a writable layout is found.",
    ];

    if (family === "arch") {
      return buildGuide(
        `${os.name} — Live USB Portable (Raw DD)`,
        commonApp,
        [
          "Back up your 16+ GB USB drive (all USB data is wiped).",
          "Reboot PC, tap F9 / F11 / F12 for Boot Menu, and pick UEFI USB.",
          "Connect Wi-Fi or Ethernet if archinstall auto-starts (needs live mirrors).",
          "Choose your target partition safely (no disk_config auto-wipe is forced) and confirm install.",
        ],
        "amber"
      );
    }

    if (family === "windows") {
      return buildGuide(
        `${os.name} — Windows USB (Raw DD)`,
        commonApp,
        [
          "Back up your 16+ GB USB drive (all USB data is wiped).",
          "Reboot PC, tap F9 / F11 / F12 for Boot Menu, and select UEFI USB.",
          "Pick your target partition in Windows Setup (no auto-wipe XML) and wait for restart.",
        ],
        "amber"
      );
    }

    if (family === "ubuntu" || family === "debian" || family === "fedora") {
      return buildGuide(
        `${os.name} — Live USB Portable (Raw DD)`,
        commonApp,
        [
          "Back up your 16+ GB USB drive (all USB data is wiped).",
          "Reboot PC, tap F9 / F11 / F12 for Boot Menu, and pick UEFI USB.",
          "Raw ISO9660 DD sticks are often read-only — complete any on-screen installer prompts (language, target free space, reboot).",
        ],
        "amber"
      );
    }

    return buildGuide(
      `${os.name} — Live USB Portable (Raw DD)`,
      commonApp,
      [
        "Back up your 16+ GB USB drive (all USB data is wiped).",
        "Reboot PC, tap F9 / F11 / F12 for Boot Menu, and pick UEFI USB.",
        "Follow the OS's own live desktop or interactive setup prompts.",
      ],
      "amber"
    );
  }

  // 4. Mode 5b: USB Dual-Boot Installer (Ventoy GPT + exFAT + Auto-Install Config Wiring)
  if (intent === "usb_installer") {
    const commonApp = [
      "Checks disk space & downloads the official ISO (or uses your Local ISO).",
      "Optionally shrinks Windows C: (if Pre-allocate checkbox stays ON) to free unallocated space.",
      "Formats the USB as Ventoy GPT with an OSWITCHDATA exFAT partition.",
      "Copies the .iso into /oswitch_isos on the USB drive.",
      "Injects your credentials into helper files (autounattend / ks.cfg / preseed / nocloud / archinstall) + cidata.iso.",
      "Rebuilds ventoy/ventoy.json auto_install templates AFTER staging files (plus detected laptop BIOS keys).",
    ];

    if (family === "arch") {
      return buildGuide(
        `${os.name} — Ventoy USB Dual-Boot Installer`,
        commonApp,
        [
          "Back up your 16+ GB USB drive (formatted to Ventoy GPT).",
          "Reboot PC → tap your Boot Menu key → pick UEFI USB → select the Arch ISO in Ventoy.",
          "Connect Wi-Fi (iwctl) inside the live shell (Ventoy cannot auto-inject archinstall JSON).",
          "Run archinstall (or pass --config / --creds from USB root) and pick the carved free space.",
        ],
        "amber"
      );
    }

    if (family === "windows") {
      return buildGuide(
        `${os.name} — Ventoy USB Windows Installer`,
        commonApp,
        [
          "Back up your 16+ GB USB drive (formatted to Ventoy GPT).",
          "Reboot PC → tap your Boot Menu key → pick UEFI USB → select Windows ISO & auto_install template in Ventoy.",
          "Confirm your target partition safely inside Windows Setup (prevents accidental drive wipe) and let it reboot.",
        ],
        "blue"
      );
    }

    if (family === "ubuntu") {
      return buildGuide(
        `${os.name} — Ventoy USB Dual-Boot Installer`,
        commonApp,
        [
          "Back up your 16+ GB USB drive (formatted to Ventoy GPT).",
          "Reboot PC → tap your Boot Menu key → pick UEFI USB → select this ISO & /nocloud/user-data template in Ventoy.",
          "Confirm target free space if prompted (Ventoy natively auto-injects Ubuntu Server; Desktop may still show wizard clicks).",
        ],
        "blue"
      );
    }

    if (family === "debian" || family === "fedora") {
      return buildGuide(
        `${os.name} — Ventoy USB Dual-Boot Installer`,
        commonApp,
        [
          "Back up your 16+ GB USB drive (formatted to Ventoy GPT).",
          "Reboot PC → tap your Boot Menu key → pick UEFI USB → select this ISO & auto_install template in Ventoy.",
          "Confirm target free space / Wi-Fi if prompted and complete final reboot.",
        ],
        "blue"
      );
    }

    return buildGuide(
      `${os.name} — Ventoy USB Installer`,
      commonApp,
      [
        "Back up your 16+ GB USB drive (formatted to Ventoy GPT).",
        "Reboot PC → tap your Boot Menu key → pick UEFI USB → select this ISO in Ventoy.",
        "Follow the guest OS's own on-screen installer and pick your target partition carefully.",
      ],
      "amber"
    );
  }

  // 5. Mode 2 & 3: VirtualBox / VMware Workstation Pro
  if (intent === "vbox_vm" || intent === "vmware_vm") {
    const isVbox = intent === "vbox_vm";
    const engineName = isVbox ? "Oracle VirtualBox" : "VMware Workstation Pro";
    const diskLabel = isVbox ? ".vdi (20–200 GB slider)" : ".vmdk (20–200 GB slider)";
    const commonApp = [
      "Checks free host disk space & excludes C:\\OSwitch from Defender.",
      "Downloads the official ISO (or uses your Local ISO with 0 GB download).",
      `Auto-installs ${engineName} via winget if not already installed.`,
      `Creates the virtual hard disk ${diskLabel}.`,
      isVbox
        ? "Creates & registers the EFI VirtualBox VM with ISO + cidata.iso attached."
        : "Generates the .vmx config with ISO, cidata.iso, and cloud-init guestinfo.",
      `Launches the ${engineName} window automatically.`,
    ];

    if (family === "windows") {
      return buildGuide(
        `${os.name} — ${engineName}`,
        commonApp,
        [
          "Confirm Intel VT-x / AMD-V virtualization is enabled in BIOS if the VM fails to start.",
          "Inside Windows Setup, pick the virtual disk (autounattend.xml inside cidata.iso handles TPM/RAM/SecureBoot bypass, EULA, and local admin).",
        ]
      );
    }

    if (family === "arch") {
      return buildGuide(
        `${os.name} — ${engineName}`,
        commonApp,
        [
          "Confirm Intel VT-x / AMD-V virtualization is enabled in BIOS if the VM fails to start.",
          "Press Enter in the VM boot menu to enter the Arch live shell (cidata.iso is ignored by Arch ISO).",
          "Run archinstall (or partition/install manually) targeting the attached virtual disk.",
        ]
      );
    }

    return buildGuide(
      `${os.name} — ${engineName}`,
      commonApp,
      [
        "Confirm Intel VT-x / AMD-V virtualization is enabled in BIOS if the VM fails to start.",
        "Press Enter in the VM boot menu and choose the attached virtual disk during setup.",
        "Complete the guest installer screens (language, user, reboot — cidata.iso isn't auto-booted without kernel flags).",
      ]
    );
  }

  // 6. Mode 1 (Default): OSwitch Standalone Micro-VM (QEMU)
  const qemuApp = [
    "Checks free host disk space & excludes C:\\OSwitch from Defender.",
    "Downloads the official ISO (or uses your Local ISO with 0 GB download).",
    "Auto-installs QEMU via winget if missing.",
    "Creates a sparse .raw virtual hard disk (20–120 GB slider).",
    "Stages cidata.iso (unattended XML / cloud-init / ks.cfg / dev script) + OVMF UEFI for Windows.",
    "Boots the QEMU Micro-VM (WHPX / TCG, 2 vCPU, 3–4 GB RAM) automatically.",
  ];

  if (family === "netboot") {
    return buildGuide(
      `${os.name} — QEMU Cloud Micro-VM`,
      qemuApp,
      [
        "Pick any cloud OS & edition from the netboot.xyz menu to install onto the attached virtual disk.",
      ]
    );
  }

  if (family === "windows") {
    return buildGuide(
      `${os.name} — QEMU Micro-VM`,
      qemuApp,
      [
        "Press any key when prompted 'Press any key to boot from CD or DVD'.",
        "Pick the attached virtual disk in Windows Setup (autounattend.xml handles TPM/RAM/SecureBoot bypass, EULA, and local admin).",
      ]
    );
  }

  if (family === "arch") {
    return buildGuide(
      `${os.name} — QEMU Micro-VM`,
      qemuApp,
      [
        "Press Enter at the Arch boot menu to reach the live shell (Arch ISO ignores cidata.iso).",
        "Confirm internet is up (QEMU user NAT is attached automatically).",
        "Run archinstall (or cfdisk/pacstrap) targeting the attached virtual disk.",
      ]
    );
  }

  if (family === "ubuntu" || family === "debian" || family === "fedora") {
    return buildGuide(
      `${os.name} — QEMU Micro-VM`,
      qemuApp,
      [
        "Press Enter in the QEMU window to boot the ISO.",
        "Complete the installer screens onto the virtual .raw disk (cidata.iso is attached, but kernel cmdline isn't patched for fully unattended boot).",
      ]
    );
  }

  return buildGuide(
    `${os.name} — QEMU Micro-VM`,
    qemuApp,
    [
      "Press Enter in the QEMU window to boot the ISO.",
      "Follow the OS's live desktop or interactive setup screens (target the virtual .raw disk if installing).",
    ]
  );
}
