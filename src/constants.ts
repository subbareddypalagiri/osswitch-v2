export interface OSEdition {
  id: string;
  name: string;
  size: string;
  desc?: string;
  isoUrl: string;
  recommended?: boolean;
}

export interface OSConfig {
  id: string;
  name: string;
  category: "Linux" | "Windows" | "Security" | "Server" | "macOS" | "BSD" | "Other";
  isoUrl?: string;
  officialSite?: string;
  locked?: boolean;
  frugalKernel?: string;
  frugalInitrd?: string;
  frugalAppend?: string;
  editions?: OSEdition[];
}

export const OS_CATALOG: OSConfig[] = [
  { 
    id: "netboot", 
    name: "netboot.xyz (Universal Cloud OS)", 
    category: "Linux", 
    isoUrl: "https://boot.netboot.xyz/ipxe/netboot.xyz.iso", 
    officialSite: "https://netboot.xyz/", 
    frugalKernel: "/netboot_xyz.lkrn", 
    frugalInitrd: "/autoexec.ipxe", 
    frugalAppend: "", 
    editions: [
      { id: "cloud", name: "Universal Live Cloud Stream (2.4 MB)", size: "2.4 MB", desc: "Instant 3-Sec Boot • Stream 50+ Linux Distros directly from RAM", isoUrl: "https://boot.netboot.xyz/ipxe/netboot.xyz.iso", recommended: true }
    ]
  },
  { 
    id: "ubuntu", 
    name: "Ubuntu 24.04 LTS", 
    category: "Linux", 
    isoUrl: "https://releases.ubuntu.com/24.04/", 
    officialSite: "https://ubuntu.com/download/desktop", 
    frugalKernel: "/casper/vmlinuz", 
    frugalInitrd: "/casper/initrd", 
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "desktop", name: "Desktop (GNOME GUI)", size: "5.8 GB", desc: "Recommended • Full Official Ubuntu Desktop Experience", isoUrl: "https://releases.ubuntu.com/24.04/", recommended: true },
      { id: "server", name: "Server Edition (CLI)", size: "2.6 GB", desc: "Headless High-Performance Server OS", isoUrl: "https://releases.ubuntu.com/24.04/ubuntu-24.04.3-live-server-amd64.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "580 MB", desc: "Pre-installed cloud-init qcow2 — auto-resizes & auto-logins with 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" },
      { id: "cloud_min", name: "⚡ 0-Click Ready OS (Ultra-Light Minimal • 233 MB)", size: "233 MB", desc: "Tiny official Ubuntu 24.04 Minimal cloudimg — fastest 0-Click boot in QEMU/VBox/VMware", isoUrl: "https://cloud-images.ubuntu.com/minimal/releases/noble/release/ubuntu-24.04-minimal-cloudimg-amd64.img" }
    ]
  },
  { 
    id: "kali", 
    name: "Kali Linux 2026.4", 
    category: "Security", 
    isoUrl: "https://cdimage.kali.org/current/kali-linux-2026.4-installer-amd64.iso", 
    officialSite: "https://www.kali.org/get-kali/#kali-installer-images", 
    frugalKernel: "/install.amd/vmlinuz", 
    frugalInitrd: "/install.amd/initrd.gz", 
    frugalAppend: "iso-scan/filename=__ISO_PATH__",
    editions: [
      { id: "installer", name: "Installer XFCE (2026.4)", size: "4.6 GB", desc: "Recommended • Standard Penetration Testing Environment", isoUrl: "https://cdimage.kali.org/current/kali-linux-2026.4-installer-amd64.iso", recommended: true },
      { id: "netinst", name: "Netinstaller (2026.4)", size: "550 MB", desc: "Minimal Network Boot Installer", isoUrl: "https://cdimage.kali.org/current/kali-linux-2026.4-installer-netinst-amd64.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "241 MB", desc: "Pre-installed Kali 2026.4 GenericCloud (.tar.xz auto-unpacked) — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://kali.download/cloud-images/current/kali-linux-2026.4-cloud-genericcloud-amd64.tar.xz" }
    ]
  },
  { 
    id: "win11", 
    name: "Windows 11 Pro", 
    category: "Windows", 
    isoUrl: "https://software.download.prss.microsoft.com/db/Win11_English_x64v2.iso", 
    officialSite: "https://www.microsoft.com/software-download/windows11", 
    locked: true,
    editions: [
      { id: "pro", name: "Windows 11 Pro 64-bit", size: "6.2 GB", desc: "Official Multi-Edition ISO (Pro / Home / Ent)", isoUrl: "https://software.download.prss.microsoft.com/db/Win11_English_x64v2.iso", recommended: true }
    ]
  },
  { 
    id: "fedora", 
    name: "Fedora Workstation 43", 
    category: "Linux", 
    isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Workstation/x86_64/iso/", 
    officialSite: "https://fedoraproject.org/workstation/download", 
    frugalKernel: "/images/pxeboot/vmlinuz", 
    frugalInitrd: "/images/pxeboot/initrd.img", 
    frugalAppend: "root=live:CDLABEL=Fedora iso-scan/filename=__ISO_PATH__",
    editions: [
      { id: "workstation", name: "Workstation 43 (GNOME)", size: "2.3 GB", desc: "Official Flagship Fedora Desktop", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Workstation/x86_64/iso/", recommended: true },
      { id: "kde", name: "KDE Plasma Edition 43", size: "2.5 GB", desc: "Modern Wayland Plasma Desktop", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/KDE/x86_64/iso/" },
      { id: "server", name: "Server Edition 43", size: "2.6 GB", desc: "Enterprise Server Infrastructure", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Server/x86_64/iso/" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "556 MB", desc: "Pre-installed Fedora 43 Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Cloud/x86_64/images/Fedora-Cloud-Base-Generic-43-1.6.x86_64.qcow2" }
    ]
  },
  { 
    id: "pop", 
    name: "Pop!_OS 22.04", 
    category: "Linux", 
    isoUrl: "https://iso.pop-os.org/22.04/amd64/intel/36/pop-os_22.04_amd64_intel_36.iso", 
    officialSite: "https://pop.system76.com/", 
    frugalKernel: "/casper/vmlinuz.efi", 
    frugalInitrd: "/casper/initrd.gz", 
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "standard", name: "Intel / AMD Edition", size: "3.2 GB", desc: "For systems with Intel or AMD Graphics", isoUrl: "https://iso.pop-os.org/22.04/amd64/intel/58/pop-os_22.04_amd64_intel_58.iso", recommended: true },
      { id: "nvidia", name: "NVIDIA Dedicated Edition", size: "3.5 GB", desc: "Pre-packaged with Proprietary NVIDIA Drivers", isoUrl: "https://iso.pop-os.org/22.04/amd64/nvidia/36/pop-os_22.04_amd64_nvidia_36.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Pre-Installed Desktop • R2)", size: "2.4 GB", desc: "Pre-installed Pop!_OS 22.04 Desktop (.qcow2.tar.zst) hosted on OSwitch R2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://pub-d77d2e3bb24c4dd2936a1853d8c91b9f.r2.dev/images/pop-os-22.04.qcow2.tar.zst" }
    ]
  },
  { 
    id: "debian", 
    name: "Debian 12", 
    category: "Linux", 
    isoUrl: "https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/", 
    officialSite: "https://www.debian.org/distrib/", 
    frugalKernel: "/install.amd/vmlinuz", 
    frugalInitrd: "/install.amd/initrd.gz", 
    frugalAppend: "iso-scan/filename=__ISO_PATH__",
    editions: [
      { id: "netinst", name: "Netinst Minimal (Latest)", size: "630 MB", desc: "Recommended Standard Rock-Solid Installer", isoUrl: "https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/", recommended: true },
      { id: "gnome_live", name: "Live GNOME Desktop", size: "3.2 GB", desc: "Full Live Graphical Desktop", isoUrl: "https://cdimage.debian.org/debian-cd/current-live/amd64/iso-hybrid/" },
      { id: "kde_live", name: "Live KDE Plasma", size: "3.4 GB", desc: "Feature-rich Plasma Desktop", isoUrl: "https://cdimage.debian.org/debian-cd/current-live/amd64/iso-hybrid/" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "332 MB", desc: "Pre-installed Debian 12 Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://cloud.debian.org/images/cloud/bookworm/latest/debian-12-genericcloud-amd64.qcow2" },
      { id: "cloud13", name: "⚡ 0-Click Ready OS (Debian 13 Trixie • CLI)", size: "326 MB", desc: "Pre-installed Debian 13 Trixie Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://cloud.debian.org/images/cloud/trixie/latest/debian-13-genericcloud-amd64.qcow2" }
    ]
  },
  { 
    id: "arch", 
    name: "Arch Linux", 
    category: "Linux", 
    isoUrl: "https://geo.mirror.pkgbuild.com/iso/latest/archlinux-x86_64.iso", 
    officialSite: "https://archlinux.org/download/", 
    frugalKernel: "/arch/boot/x86_64/vmlinuz-linux", 
    frugalInitrd: "/arch/boot/x86_64/initramfs-linux.img", 
    frugalAppend: "archisobasedir=arch img_loop=__ISO_PATH__",
    editions: [
      { id: "standard", name: "Official Standard Live", size: "1.1 GB", desc: "Latest Rolling Release with archinstall automated installer", isoUrl: "https://geo.mirror.pkgbuild.com/iso/latest/archlinux-x86_64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "543 MB", desc: "Pre-installed official Arch Cloud qcow2 — auto-resizes & auto-creates user with 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://geo.mirror.pkgbuild.com/images/latest/Arch-Linux-x86_64-cloudimg.qcow2" },
      { id: "bootstrap", name: "Arch Bootstrap Core", size: "250 MB", desc: "Minimal RootFS Container Image", isoUrl: "https://geo.mirror.pkgbuild.com/iso/latest/archlinux-bootstrap-x86_64.tar.gz" }
    ]
  },
  { 
    id: "mint", 
    name: "Linux Mint 22", 
    category: "Linux", 
    isoUrl: "https://mirrors.kernel.org/linuxmint/stable/22/linuxmint-22-cinnamon-64bit.iso", 
    officialSite: "https://linuxmint.com/download.php", 
    frugalKernel: "/casper/vmlinuz", 
    frugalInitrd: "/casper/initrd.lz", 
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "cinnamon", name: "Cinnamon Edition", size: "2.9 GB", desc: "Flagship Modern Desktop (Recommended)", isoUrl: "https://mirrors.kernel.org/linuxmint/stable/22/linuxmint-22-cinnamon-64bit.iso", recommended: true },
      { id: "mate", name: "MATE Edition", size: "2.8 GB", desc: "Classic Traditional Lightweight Desktop", isoUrl: "https://mirrors.kernel.org/linuxmint/stable/22/linuxmint-22-mate-64bit.iso" },
      { id: "xfce", name: "XFCE Edition", size: "2.7 GB", desc: "Ultra-Lightweight Resource Saver", isoUrl: "https://mirrors.kernel.org/linuxmint/stable/22/linuxmint-22-xfce-64bit.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Pre-Installed Cinnamon • R2)", size: "2.4 GB", desc: "Pre-installed Linux Mint 22 Cinnamon (.qcow2.tar.zst) hosted on OSwitch R2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://pub-d77d2e3bb24c4dd2936a1853d8c91b9f.r2.dev/images/mint-22-cinnamon.qcow2.tar.zst" }
    ]
  },
  { 
    id: "manjaro", 
    name: "Manjaro 26.1 KDE", 
    category: "Linux", 
    isoUrl: "https://download.manjaro.org/kde/26.1.0/manjaro-kde-26.1.0-260812-linux71.iso", 
    officialSite: "https://manjaro.org/download/",
    editions: [
      { id: "kde", name: "KDE Plasma Edition", size: "3.6 GB", desc: "Modern Wayland Experience (Recommended)", isoUrl: "https://download.manjaro.org/kde/26.1.0/manjaro-kde-26.1.0-260812-linux71.iso", recommended: true },
      { id: "xfce", name: "XFCE Edition", size: "3.4 GB", desc: "Lightweight Flagship Edition", isoUrl: "https://download.manjaro.org/xfce/26.1.0/manjaro-xfce-26.1.0-260812-linux71.iso" },
      { id: "gnome", name: "GNOME Edition", size: "3.5 GB", desc: "Gesture-Driven Clean Desktop", isoUrl: "https://download.manjaro.org/gnome/26.1.0/manjaro-gnome-26.1.0-260812-linux71.iso" }
    ]
  },
  { 
    id: "centos", 
    name: "CentOS Stream 9", 
    category: "Server", 
    isoUrl: "https://mirror.stream.centos.org/9-stream/BaseOS/x86_64/iso/CentOS-Stream-9-latest-x86_64-dvd1.iso", 
    officialSite: "https://www.centos.org/download/",
    editions: [
      { id: "dvd", name: "Full Binary DVD", size: "9.5 GB", desc: "Complete Enterprise BaseOS & AppStream Packages", isoUrl: "https://mirror.stream.centos.org/9-stream/BaseOS/x86_64/iso/CentOS-Stream-9-latest-x86_64-dvd1.iso", recommended: true },
      { id: "boot", name: "Network Boot ISO", size: "980 MB", desc: "Lightweight Minimal Network Installer", isoUrl: "https://mirror.stream.centos.org/9-stream/BaseOS/x86_64/iso/CentOS-Stream-9-latest-x86_64-boot.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "1.2 GB", desc: "Pre-installed CentOS Stream 9 Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://cloud.centos.org/centos/9-stream/x86_64/images/CentOS-Stream-GenericCloud-9-latest.x86_64.qcow2" },
      { id: "cloud10", name: "⚡ 0-Click Ready OS (CentOS Stream 10 • CLI)", size: "1.0 GB", desc: "Pre-installed CentOS Stream 10 Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://cloud.centos.org/centos/10-stream/x86_64/images/CentOS-Stream-GenericCloud-10-latest.x86_64.qcow2" }
    ]
  },
  { 
    id: "rocky", 
    name: "Rocky Linux 9", 
    category: "Server", 
    isoUrl: "https://download.rockylinux.org/pub/rocky/9/isos/x86_64/Rocky-9-latest-x86_64-dvd.iso", 
    officialSite: "https://rockylinux.org/download",
    editions: [
      { id: "dvd", name: "Rocky 9 Latest Full DVD", size: "10.2 GB", desc: "1:1 Bug-for-Bug Compatible Enterprise Server", isoUrl: "https://download.rockylinux.org/pub/rocky/9/isos/x86_64/Rocky-9-latest-x86_64-dvd.iso", recommended: true },
      { id: "minimal", name: "Rocky 9 Latest Minimal", size: "1.8 GB", desc: "Clean Headless Server Core", isoUrl: "https://download.rockylinux.org/pub/rocky/9/isos/x86_64/Rocky-9-latest-x86_64-minimal.iso" },
      { id: "boot", name: "Rocky 9 Latest Boot", size: "1.0 GB", desc: "Network Installation Boot", isoUrl: "https://download.rockylinux.org/pub/rocky/9/isos/x86_64/Rocky-9-latest-x86_64-boot.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "619 MB", desc: "Pre-installed Rocky 9 GenericCloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://dl.rockylinux.org/pub/rocky/9/images/x86_64/Rocky-9-GenericCloud-Base.latest.x86_64.qcow2" },
      { id: "cloud10", name: "⚡ 0-Click Ready OS (Rocky 10 • CLI)", size: "542 MB", desc: "Pre-installed Rocky 10 GenericCloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://dl.rockylinux.org/pub/rocky/10/images/x86_64/Rocky-10-GenericCloud-Base.latest.x86_64.qcow2" }
    ]
  },
  { 
    id: "almalinux", 
    name: "AlmaLinux 9", 
    category: "Server", 
    isoUrl: "https://repo.almalinux.org/almalinux/9/isos/x86_64/AlmaLinux-9-latest-x86_64-dvd.iso", 
    officialSite: "https://almalinux.org/get-almalinux/",
    editions: [
      { id: "dvd", name: "AlmaLinux 9 Latest Full DVD", size: "10.0 GB", desc: "Community-driven Enterprise Linux Distribution", isoUrl: "https://repo.almalinux.org/almalinux/9/isos/x86_64/AlmaLinux-9-latest-x86_64-dvd.iso", recommended: true },
      { id: "minimal", name: "AlmaLinux 9 Latest Minimal", size: "1.8 GB", desc: "Fast Minimal Server Base", isoUrl: "https://repo.almalinux.org/almalinux/9/isos/x86_64/AlmaLinux-9-latest-x86_64-minimal.iso" },
      { id: "boot", name: "AlmaLinux 9 Latest Boot", size: "1.0 GB", desc: "Network Boot ISO", isoUrl: "https://repo.almalinux.org/almalinux/9/isos/x86_64/AlmaLinux-9-latest-x86_64-boot.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "558 MB", desc: "Pre-installed AlmaLinux 9 GenericCloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://repo.almalinux.org/almalinux/9/cloud/x86_64/images/AlmaLinux-9-GenericCloud-latest.x86_64.qcow2" },
      { id: "cloud10", name: "⚡ 0-Click Ready OS (AlmaLinux 10 • CLI)", size: "497 MB", desc: "Pre-installed AlmaLinux 10 GenericCloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://repo.almalinux.org/almalinux/10/cloud/x86_64/images/AlmaLinux-10-GenericCloud-latest.x86_64.qcow2" }
    ]
  },
  { 
    id: "opensuse", 
    name: "openSUSE Tumbleweed", 
    category: "Linux", 
    isoUrl: "https://ftp.gwdg.de/pub/opensuse/tumbleweed/iso/openSUSE-Tumbleweed-DVD-x86_64-Current.iso", 
    officialSite: "https://get.opensuse.org/tumbleweed/",
    editions: [
      { id: "tumbleweed", name: "Tumbleweed (Rolling)", size: "4.4 GB", desc: "Latest Bleeding-Edge Rolling Release", isoUrl: "https://ftp.gwdg.de/pub/opensuse/tumbleweed/iso/openSUSE-Tumbleweed-DVD-x86_64-Current.iso", recommended: true },
      { id: "leap", name: "Leap 15.6 (Enterprise LTS)", size: "4.0 GB", desc: "Rock-Solid Long Term Stability", isoUrl: "https://mirror.fcix.net/opensuse/distribution/leap/15.6/iso/openSUSE-Leap-15.6-DVD-x86_64-Current.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "304 MB", desc: "Pre-installed openSUSE Tumbleweed Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://ftp.gwdg.de/pub/opensuse/tumbleweed/appliances/openSUSE-Tumbleweed-Minimal-VM.x86_64-Cloud.qcow2" }
    ]
  },
  { 
    id: "chromeos", 
    name: "ChromeOS Flex", 
    category: "Linux", 
    isoUrl: "https://dl.google.com/chromeos-flex/images/latest.bin.zip", 
    officialSite: "https://chromeenterprise.google/os/chromeosflex/",
    editions: [
      { id: "flex", name: "ChromeOS Flex Official Bin", size: "2.1 GB", desc: "Official Google Cloud-First CloudReady OS", isoUrl: "https://dl.google.com/chromeos-flex/images/latest.bin.zip", recommended: true }
    ]
  },
  { 
    id: "oracle", 
    name: "Oracle Linux", 
    category: "Server", 
    isoUrl: "https://yum.oracle.com/ISOS/OracleLinux/OL9/u3/x86_64/OracleLinux-R9-U3-x86_64-dvd.iso", 
    officialSite: "https://www.oracle.com/linux/",
    editions: [
      { id: "dvd", name: "Oracle Linux 9.4 Full DVD", size: "10.5 GB", desc: "Enterprise Linux with Unbreakable Enterprise Kernel (UEK)", isoUrl: "https://yum.oracle.com/ISOS/OracleLinux/OL9/u3/x86_64/OracleLinux-R9-U3-x86_64-dvd.iso", recommended: true },
      { id: "boot", name: "Oracle Linux 9.4 Boot ISO", size: "1.0 GB", desc: "Minimal Network Installer", isoUrl: "https://yum.oracle.com/ISOS/OracleLinux/OL9/u3/x86_64/OracleLinux-R9-U3-x86_64-boot.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "596 MB", desc: "Pre-installed Oracle Linux 9.5 Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://yum.oracle.com/templates/OracleLinux/OL9/u5/x86_64/OL9U5_x86_64-kvm-b253.qcow2" }
    ]
  },
  { 
    id: "sles", 
    name: "SUSE Linux Enterprise", 
    category: "Server", 
    isoUrl: "",
    officialSite: "https://www.suse.com/download/sles/",
    locked: true,
    editions: [
      { id: "sles15", name: "SLES 15 SP6 Enterprise (Account / Local ISO)", size: "4.2 GB", desc: "Mission-Critical Enterprise Server (Download from SUSE Portal or Link Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "tails", 
    name: "Tails 7.19.1", 
    category: "Security", 
    isoUrl: "https://download.tails.net/tails/stable/tails-amd64-7.19.1/tails-amd64-7.19.1.iso",
    officialSite: "https://tails.net/install/",
    editions: [
      { id: "iso", name: "Tails 7.19.1 ISO (VM & DVD)", size: "1.8 GB", desc: "The Amnesic Incognito Live System (Tor Network)", isoUrl: "https://download.tails.net/tails/stable/tails-amd64-7.19.1/tails-amd64-7.19.1.iso", recommended: true },
      { id: "usb", name: "Tails 7.19.1 USB Direct Image", size: "1.8 GB", desc: "Flashable directly to Physical USB Drive", isoUrl: "https://download.tails.net/tails/stable/tails-amd64-7.19.1/tails-amd64-7.19.1.img" }
    ]
  },
  { 
    id: "parrot", 
    name: "Parrot Security 7.5", 
    category: "Security", 
    isoUrl: "https://mirrors.ocf.berkeley.edu/parrot/iso/7.5/Parrot-security-7.5_amd64.iso",
    officialSite: "https://www.parrotsec.org/download/",
    editions: [
      { id: "security", name: "Security Edition 7.5 (Pentest)", size: "7.2 GB", desc: "Full Pentest & Vulnerability Assessment Suite", isoUrl: "https://mirrors.ocf.berkeley.edu/parrot/iso/7.5/Parrot-security-7.5_amd64.iso", recommended: true },
      { id: "cloud_home", name: "⚡ 0-Click Ready OS (Parrot Home 7.5 • VM Disk)", size: "3.3 GB", desc: "Official Parrot Home 7.5 pre-built qcow2.xz (auto-unpacks, skips installer; uses cloud-init if enabled)", isoUrl: "https://deb.parrot.sh/parrot/iso/7.5/Parrot-home-7.5_amd64.qcow2.xz" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Parrot Security 7.5 • VM Disk)", size: "8.9 GB", desc: "Official Parrot Security 7.5 pre-built qcow2.xz (full pentest suite, auto-unpacks, skips installer)", isoUrl: "https://deb.parrot.sh/parrot/iso/7.5/Parrot-security-7.5_amd64.qcow2.xz" }
    ]
  },
  { 
    id: "blackarch", 
    name: "BlackArch Linux", 
    category: "Security", 
    isoUrl: "https://mirrors.dotsrc.org/blackarch/iso/blackarch-linux-slim-2023.05.01-x86_64.iso",
    editions: [
      { id: "slim", name: "Slim Edition (XFCE GUI)", size: "5.5 GB", desc: "Recommended • Fast Download & Top Pentesting Tools", isoUrl: "https://mirrors.dotsrc.org/blackarch/iso/blackarch-linux-slim-2023.05.01-x86_64.iso", recommended: true },
      { id: "full", name: "Full ISO (Complete Suite)", size: "22.0 GB", desc: "All 2,800+ Offensive Tools Offline Pre-installed", isoUrl: "https://mirrors.dotsrc.org/blackarch/iso/blackarch-linux-full-2023.04.01-x86_64.iso" },
      { id: "netinst", name: "Netinstaller (Minimal)", size: "815 MB", desc: "Lightweight Base Network Installer", isoUrl: "https://mirrors.dotsrc.org/blackarch/iso/blackarch-linux-netinst-2023.04.01-x86_64.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Arch + BlackArch Strap)", size: "543 MB", desc: "Official Arch Cloud qcow2 + auto-runs BlackArch official strap.sh repo setup on first boot (0 installer clicks)", isoUrl: "https://geo.mirror.pkgbuild.com/images/latest/Arch-Linux-x86_64-cloudimg.qcow2" }
    ]
  },
  { 
    id: "win10", 
    name: "Windows 10 Pro", 
    category: "Windows", 
    isoUrl: "https://software.download.prss.microsoft.com/db/Win10_English_x64.iso", 
    locked: true,
    editions: [
      { id: "pro", name: "Windows 10 Pro 64-bit", size: "5.8 GB", desc: "Official Multi-Edition ISO (Pro / Home / Ent)", isoUrl: "https://software.download.prss.microsoft.com/db/Win10_English_x64.iso", recommended: true }
    ]
  },
  { 
    id: "winserver", 
    name: "Windows Server 2022", 
    category: "Server", 
    isoUrl: "https://go.microsoft.com/fwlink/p/?LinkID=2164993", 
    locked: true,
    editions: [
      { id: "std", name: "Server 2022 Standard", size: "5.4 GB", desc: "Physical or Minimally Virtualized Environments", isoUrl: "https://go.microsoft.com/fwlink/p/?LinkID=2164993", recommended: true },
      { id: "dc", name: "Server 2022 Datacenter", size: "5.4 GB", desc: "Highly Virtualized Datacenter & Cloud Environments", isoUrl: "https://go.microsoft.com/fwlink/p/?LinkID=2164993" }
    ]
  },
  { 
    id: "ubuntu-server", 
    name: "Ubuntu Server 24.04", 
    category: "Server", 
    isoUrl: "https://releases.ubuntu.com/24.04/ubuntu-24.04.3-live-server-amd64.iso",
    editions: [
      { id: "live", name: "Ubuntu Server 24.04 LTS Live", size: "2.6 GB", desc: "Headless High-Performance Server OS", isoUrl: "https://releases.ubuntu.com/24.04/ubuntu-24.04.3-live-server-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "580 MB", desc: "Pre-installed Ubuntu 24.04 Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  { 
    id: "alpine", 
    name: "Alpine Linux", 
    category: "Linux", 
    isoUrl: "https://dl-cdn.alpinelinux.org/alpine/v3.19/releases/x86_64/alpine-standard-3.19.1-x86_64.iso",
    editions: [
      { id: "standard", name: "Alpine Standard", size: "200 MB", desc: "Minimal General Purpose Linux Core", isoUrl: "https://dl-cdn.alpinelinux.org/alpine/v3.19/releases/x86_64/alpine-standard-3.19.1-x86_64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "150 MB", desc: "Pre-installed Alpine 3.21.10 cloud-init qcow2 — verified hands-free boot in QEMU/VBox/VMware", isoUrl: "https://dl-cdn.alpinelinux.org/alpine/v3.21/releases/cloud/alpine-3.21.10-x86_64-bios-cloudinit-r0.qcow2" },
      { id: "extended", name: "Alpine Extended", size: "800 MB", desc: "Includes Extra Firmware & Drivers", isoUrl: "https://dl-cdn.alpinelinux.org/alpine/v3.19/releases/x86_64/alpine-extended-3.19.1-x86_64.iso" }
    ]
  },
  { 
    id: "nixos", 
    name: "NixOS 24.05", 
    category: "Linux", 
    isoUrl: "https://channels.nixos.org/nixos-24.05/latest-nixos-gnome-x86_64-linux.iso",
    editions: [
      { id: "gnome", name: "NixOS GNOME Graphical", size: "2.6 GB", desc: "Reproducible Desktop with GNOME", isoUrl: "https://channels.nixos.org/nixos-24.05/latest-nixos-gnome-x86_64-linux.iso", recommended: true },
      { id: "plasma", name: "NixOS Plasma Graphical", size: "2.7 GB", desc: "Reproducible Desktop with KDE Plasma", isoUrl: "https://channels.nixos.org/nixos-24.05/latest-nixos-plasma5-x86_64-linux.iso" },
      { id: "minimal", name: "NixOS Minimal (CLI)", size: "1.0 GB", desc: "Minimal Headless Command Line", isoUrl: "https://channels.nixos.org/nixos-24.05/latest-nixos-minimal-x86_64-linux.iso" }
    ]
  },
  { 
    id: "elementary", 
    name: "elementary OS 8.1", 
    category: "Linux", 
    isoUrl: "",
    officialSite: "https://elementary.io/",
    locked: true,
    editions: [
      { id: "pantheon", name: "elementary OS 8.1 (Expiring Token / Local ISO)", size: "3.2 GB", desc: "Elegant macOS-Inspired Pantheon Desktop (Download via Site & Link Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "zorin", 
    name: "Zorin OS 17.3", 
    category: "Linux", 
    isoUrl: "https://mirrors.edge.kernel.org/zorinos-isos/17/Zorin-OS-17.3-Core-64-bit-r2.iso",
    officialSite: "https://zorin.com/os/download/",
    editions: [
      { id: "core", name: "Zorin OS 17.3 Core", size: "3.5 GB", desc: "Full Windows-like Desktop", isoUrl: "https://mirrors.edge.kernel.org/zorinos-isos/17/Zorin-OS-17.3-Core-64-bit-r2.iso", recommended: true },
      { id: "lite", name: "Zorin OS 17.3 Lite", size: "2.8 GB", desc: "For Lower Spec / Older Hardware", isoUrl: "https://mirrors.edge.kernel.org/zorinos-isos/17/Zorin-OS-17.3-Lite-64-bit-r2.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Pre-Installed Desktop • R2)", size: "2.5 GB", desc: "Pre-installed Zorin OS 17.3 Core (.qcow2.tar.zst) hosted on OSwitch R2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://pub-d77d2e3bb24c4dd2936a1853d8c91b9f.r2.dev/images/zorin-17.3-core.qcow2.tar.zst" }
    ]
  },
  { 
    id: "deepin", 
    name: "Deepin 20.9", 
    category: "Linux", 
    isoUrl: "https://cdimage.deepin.com/releases/20.9/deepin-desktop-community-20.9-amd64.iso",
    editions: [
      { id: "dde", name: "Deepin Desktop Environment", size: "3.8 GB", desc: "Sleek Aesthetics with Deepin UI Suite", isoUrl: "https://cdimage.deepin.com/releases/20.9/deepin-desktop-community-20.9-amd64.iso", recommended: true }
    ]
  },
  { 
    id: "garuda", 
    name: "Garuda Linux Dr460nized", 
    category: "Linux", 
    isoUrl: "https://iso.builds.garudalinux.org/iso/latest/garuda/dr460nized/latest.iso",
    editions: [
      { id: "dr460nized", name: "Garuda Dr460nized", size: "3.2 GB", desc: "Ultimate Neon Gaming & Performance UI", isoUrl: "https://iso.builds.garudalinux.org/iso/latest/garuda/dr460nized/latest.iso", recommended: true },
      { id: "mokka", name: "Garuda Mokka KDE", size: "2.8 GB", desc: "Clean Modern Performance Arch Desktop", isoUrl: "https://iso.builds.garudalinux.org/iso/latest/garuda/mokka/latest.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Arch + Chaotic-AUR + KDE)", size: "543 MB", desc: "Official Arch Cloud qcow2 + auto-adds Chaotic-AUR repo & KDE Plasma on first boot (0 installer clicks)", isoUrl: "https://geo.mirror.pkgbuild.com/images/latest/Arch-Linux-x86_64-cloudimg.qcow2" }
    ]
  },
  { 
    id: "endeavouros", 
    name: "EndeavourOS", 
    category: "Linux", 
    isoUrl: "https://mirror.alpix.eu/endeavouros/iso/",
    editions: [
      { id: "calamares", name: "EndeavourOS Live (Auto-Latest)", size: "2.7 GB", desc: "Arch-Based Friendly Installer with Calamares", isoUrl: "https://mirror.alpix.eu/endeavouros/iso/", recommended: true }
    ]
  },
  { 
    id: "mxlinux", 
    name: "MX Linux 23.2", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/mx-linux/files/Final/MX-23.2_x64.iso/download",
    editions: [
      { id: "xfce", name: "MX Linux 23.2 XFCE Flagship", size: "2.2 GB", desc: "Midweight Performance Champion (Recommended)", isoUrl: "https://sourceforge.net/projects/mx-linux/files/Final/MX-23.2_x64.iso/download", recommended: true },
      { id: "kde", name: "MX Linux 23.2 KDE Advanced", size: "2.6 GB", desc: "Feature-Packed Plasma Desktop", isoUrl: "https://sourceforge.net/projects/mx-linux/files/Final/MX-23.2_KDE_x64.iso/download" },
      { id: "fluxbox", name: "MX Linux 23.2 Fluxbox", size: "1.9 GB", desc: "Ultra-Lightweight Minimalist Edition", isoUrl: "https://sourceforge.net/projects/mx-linux/files/Final/MX-23.2_fluxbox_x64.iso/download" }
    ]
  },
  { 
    id: "linuxlite", 
    name: "Linux Lite 6.8", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/linux-lite/files/latest/download",
    officialSite: "https://www.linuxliteos.com/download.php",
    editions: [
      { id: "xfce", name: "Linux Lite 6.8 XFCE", size: "2.4 GB", desc: "Fast, Simple, and Free Windows Alternative", isoUrl: "https://sourceforge.net/projects/linux-lite/files/latest/download", recommended: true }
    ]
  },
  { 
    id: "peppermint", 
    name: "Peppermint OS", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/peppermintos/files/latest/download",
    officialSite: "https://peppermintos.com/",
    editions: [
      { id: "debian", name: "Peppermint Debian Base", size: "1.6 GB", desc: "Rock-Solid Debian Core (Recommended)", isoUrl: "https://sourceforge.net/projects/peppermintos/files/latest/download", recommended: true }
    ]
  },
  { 
    id: "kubuntu", 
    name: "Kubuntu 24.04", 
    category: "Linux", 
    isoUrl: "https://cdimage.ubuntu.com/kubuntu/releases/24.04/release/kubuntu-24.04.5-desktop-amd64.iso",
    editions: [
      { id: "kde", name: "Kubuntu 24.04 Desktop (KDE)", size: "4.2 GB", desc: "Ubuntu with KDE Plasma Desktop Experience", isoUrl: "https://cdimage.ubuntu.com/kubuntu/releases/24.04/release/kubuntu-24.04.5-desktop-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto KDE Plasma VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs kubuntu-desktop (KDE) on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  { 
    id: "xubuntu", 
    name: "Xubuntu 24.04", 
    category: "Linux", 
    isoUrl: "https://cdimage.ubuntu.com/xubuntu/releases/24.04/release/xubuntu-24.04.5-desktop-amd64.iso",
    editions: [
      { id: "xfce", name: "Xubuntu 24.04 Desktop (XFCE)", size: "3.1 GB", desc: "Lightweight and Stable Ubuntu Flavor", isoUrl: "https://cdimage.ubuntu.com/xubuntu/releases/24.04/release/xubuntu-24.04.5-desktop-amd64.iso", recommended: true },
      { id: "minimal", name: "Xubuntu Minimal", size: "1.8 GB", desc: "Lean Base with Essential Apps Only", isoUrl: "https://cdimage.ubuntu.com/xubuntu/releases/24.04/release/" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto XFCE VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs xubuntu-desktop (XFCE) on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  { 
    id: "lubuntu", 
    name: "Lubuntu 24.04", 
    category: "Linux", 
    isoUrl: "https://cdimage.ubuntu.com/lubuntu/releases/24.04/release/lubuntu-24.04.5-desktop-amd64.iso",
    editions: [
      { id: "lxqt", name: "Lubuntu 24.04 Desktop (LXQt)", size: "3.0 GB", desc: "Fast & Energy Efficient LXQt Environment", isoUrl: "https://cdimage.ubuntu.com/lubuntu/releases/24.04/release/lubuntu-24.04.5-desktop-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto LXQt VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs lubuntu-desktop (LXQt) on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  { 
    id: "bodhi", 
    name: "Bodhi Linux 7.0", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/bodhilinux/files/7.0.0/bodhi-7.0.0-64.iso/download",
    officialSite: "https://www.bodhilinux.com/download/",
    editions: [
      { id: "standard", name: "Bodhi 7.0 Standard", size: "1.3 GB", desc: "Moksha Desktop Lightweight Environment", isoUrl: "https://sourceforge.net/projects/bodhilinux/files/7.0.0/bodhi-7.0.0-64.iso/download", recommended: true },
      { id: "hwe", name: "Bodhi 7.0 HWE (Newer Kernels)", size: "1.4 GB", desc: "With Hardware Enablement Drivers for Modern PCs", isoUrl: "https://sourceforge.net/projects/bodhilinux/files/7.0.0/bodhi-7.0.0-64-hwe.iso/download" }
    ]
  },
  { 
    id: "puppy", 
    name: "Puppy Linux", 
    category: "Linux", 
    isoUrl: "https://distro.ibiblio.org/puppylinux/puppy-fossa/fossapup64-9.5.iso",
    editions: [
      { id: "fossapup", name: "FossaPup64 9.5", size: "409 MB", desc: "Runs Entirely in RAM (Ubuntu 20.04 Binary Base)", isoUrl: "https://distro.ibiblio.org/puppylinux/puppy-fossa/fossapup64-9.5.iso", recommended: true },
      { id: "bookwormpup", name: "BookwormPup64 10.0", size: "580 MB", desc: "Debian 12 Bookworm Binary Compatible", isoUrl: "https://distro.ibiblio.org/puppylinux/puppy-bookworm/BookwormPup64_10.0.6.iso" }
    ]
  },
  { 
    id: "antiX", 
    name: "antiX 23.1", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/antix-linux/files/Final/antiX-23.1/antiX-23.1_x64-full.iso/download",
    editions: [
      { id: "full", name: "antiX 23.1 Full", size: "1.7 GB", desc: "Complete Systemd-Free Desktop with 4 Window Managers", isoUrl: "https://sourceforge.net/projects/antix-linux/files/Final/antiX-23.1/antiX-23.1_x64-full.iso/download", recommended: true },
      { id: "base", name: "antiX 23.1 Base", size: "1.0 GB", desc: "Lean Midweight Edition", isoUrl: "https://sourceforge.net/projects/antix-linux/files/Final/antiX-23.1/antiX-23.1_x64-base.iso/download" },
      { id: "core", name: "antiX 23.1 Core (CLI)", size: "520 MB", desc: "Minimal Command Line System", isoUrl: "https://sourceforge.net/projects/antix-linux/files/Final/antiX-23.1/antiX-23.1_x64-core.iso/download" }
    ]
  },
  { 
    id: "slax", 
    name: "Slax 12.2 (Debian)", 
    category: "Linux", 
    isoUrl: "https://ftp.sh.cvut.cz/slax/Slax-12.x/slax-64bit-debian-12.2.0.iso",
    officialSite: "https://www.slax.org/",
    editions: [
      { id: "debian", name: "Slax 12.2.0 Debian 64-bit", size: "416 MB", desc: "Pocket Operating System based on Debian 12 (Official University Mirror)", isoUrl: "https://ftp.sh.cvut.cz/slax/Slax-12.x/slax-64bit-debian-12.2.0.iso", recommended: true }
    ]
  },
  { 
    id: "tinycore", 
    name: "Tiny Core Linux", 
    category: "Linux", 
    isoUrl: "http://tinycorelinux.net/14.x/x86_64/release/CorePure64-14.0.iso",
    editions: [
      { id: "tinycore", name: "TinyCore GUI (64-bit)", size: "32 MB", desc: "Ultra Micro Modular Linux with FLTK Desktop", isoUrl: "http://tinycorelinux.net/14.x/x86_64/release/CorePure64-14.0.iso", recommended: true },
      { id: "coreplus", name: "CorePlus (Full Extras)", size: "160 MB", desc: "Includes Wi-Fi drivers & 7 Window Managers", isoUrl: "http://tinycorelinux.net/14.x/x86/release/CorePlus-current.iso" }
    ]
  },
  { 
    id: "qubes", 
    name: "Qubes OS 4.2.1", 
    category: "Security", 
    isoUrl: "https://mirrors.edge.kernel.org/qubes/iso/Qubes-R4.2.1-x86_64.iso",
    editions: [
      { id: "standard", name: "Qubes OS 4.2.1 Full Installer", size: "6.1 GB", desc: "Security by Compartmentalization (Xen Hypervisor)", isoUrl: "https://mirrors.edge.kernel.org/qubes/iso/Qubes-R4.2.1-x86_64.iso", recommended: true }
    ]
  },
  { 
    id: "whonix", 
    name: "Whonix XFCE", 
    category: "Security", 
    isoUrl: "",
    officialSite: "https://www.whonix.org/wiki/VirtualBox",
    locked: true,
    editions: [
      { id: "xfce", name: "Whonix OVA Appliance (Official Site / Local)", size: "2.2 GB", desc: "Full Anonymous Tor-Routed OVA for VirtualBox (Download from Whonix.org)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "truenas", 
    name: "TrueNAS SCALE", 
    category: "Server", 
    isoUrl: "https://download.truenas.com/TrueNAS-SCALE-Cobia/23.10.2/TrueNAS-SCALE-23.10.2.iso",
    editions: [
      { id: "scale", name: "TrueNAS SCALE (Linux / KVM)", size: "1.7 GB", desc: "Hyperconverged Infrastructure with Docker & KVM", isoUrl: "https://download.truenas.com/TrueNAS-SCALE-Cobia/23.10.2/TrueNAS-SCALE-23.10.2.iso", recommended: true },
      { id: "core", name: "TrueNAS CORE (FreeBSD / ZFS)", size: "1.1 GB", desc: "Enterprise Open-Source Storage Appliance", isoUrl: "https://download.truenas.com/TrueNAS-CORE-13.0/13.0-U6.1/TrueNAS-13.0-U6.1.iso" }
    ]
  },
  { 
    id: "freebsd", 
    name: "FreeBSD", 
    category: "Server", 
    isoUrl: "https://download.freebsd.org/releases/amd64/amd64/ISO-IMAGES/14.4/",
    editions: [
      { id: "disc1", name: "FreeBSD 14.4 DVD / Disc1", size: "4.5 GB", desc: "Complete Offline Packages & System Tools", isoUrl: "https://download.freebsd.org/releases/amd64/amd64/ISO-IMAGES/14.4/", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • ZFS)", size: "632 MB", desc: "Pre-installed FreeBSD 14.4 BASIC-CLOUDINIT (.qcow2.xz auto-unpacked) — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://download.freebsd.org/releases/VM-IMAGES/14.4-RELEASE/amd64/Latest/FreeBSD-14.4-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2.xz" }
    ]
  },
  { 
    id: "reactos", 
    name: "ReactOS 0.4.16", 
    category: "Windows", 
    isoUrl: "https://github.com/reactos/reactos/releases/download/0.4.16-release/ReactOS-0.4.16-i386.zip",
    officialSite: "https://reactos.org/download/",
    editions: [
      { id: "live", name: "ReactOS 0.4.16 Official (GitHub)", size: "189 MB", desc: "Free Open-Source Windows NT/XP Compatible OS (Direct GitHub Release)", isoUrl: "https://github.com/reactos/reactos/releases/download/0.4.16-release/ReactOS-0.4.16-i386.zip", recommended: true }
    ]
  },
  { 
    id: "haiku", 
    name: "Haiku OS", 
    category: "Linux", 
    isoUrl: "https://mirrors.rit.edu/haiku/r1beta5/haiku-r1beta5-x86_64-anyboot.iso",
    officialSite: "https://www.haiku-os.org/get-haiku/",
    editions: [
      { id: "anyboot", name: "Haiku R1/Beta5 Anyboot", size: "1.4 GB", desc: "Fast, Clean, and Elegant BeOS Successor", isoUrl: "https://mirrors.rit.edu/haiku/r1beta5/haiku-r1beta5-x86_64-anyboot.iso", recommended: true }
    ]
  },
  { 
    id: "openbsd", 
    name: "OpenBSD 8.0", 
    category: "Server", 
    isoUrl: "https://cdn.openbsd.org/pub/OpenBSD/8.0/amd64/install80.iso",
    editions: [
      { id: "install", name: "OpenBSD 8.0 Full Install", size: "794 MB", desc: "Ultra-Secure by Default Unix System", isoUrl: "https://cdn.openbsd.org/pub/OpenBSD/8.0/amd64/install80.iso", recommended: true }
    ]
  },
  { 
    id: "netbsd", 
    name: "NetBSD 10.2", 
    category: "Server", 
    isoUrl: "https://ftp.fau.de/netbsd/NetBSD-10.2/images/NetBSD-10.2-amd64.iso",
    officialSite: "https://www.netbsd.org/releases/",
    editions: [
      { id: "install", name: "NetBSD 10.2 Full ISO", size: "640 MB", desc: "Highly Portable Clean Architecture Unix", isoUrl: "https://ftp.fau.de/netbsd/NetBSD-10.2/images/NetBSD-10.2-amd64.iso", recommended: true }
    ]
  },
  { 
    id: "macos", 
    name: "macOS", 
    category: "macOS", 
    isoUrl: "", 
    officialSite: "https://support.apple.com/en-us/102662", 
    locked: true,
    editions: [
      { id: "sonoma", name: "macOS Sonoma (Apple Hardware Only)", size: "650 MB", desc: "Requires Genuine Apple Hardware / Local Recovery Image", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "omnios", 
    name: "OmniOS r151060", 
    category: "Server", 
    isoUrl: "https://downloads.omnios.org/media/stable/omnios-r151060.iso",
    editions: [
      { id: "ce", name: "OmniOS Community Edition", size: "314 MB", desc: "illumos-based Enterprise Server with ZFS & Bhyve", isoUrl: "https://downloads.omnios.org/media/stable/omnios-r151060.iso", recommended: true }
    ]
  },
  { 
    id: "gentoo", 
    name: "Gentoo", 
    category: "Linux", 
    isoUrl: "https://distfiles.gentoo.org/releases/amd64/autobuilds/current-install-amd64-minimal/",
    editions: [
      { id: "minimal", name: "Gentoo Minimal CD (Latest)", size: "500 MB", desc: "Source-based meta-distribution minimal installer", isoUrl: "https://distfiles.gentoo.org/releases/amd64/autobuilds/current-install-amd64-minimal/", recommended: true },
      { id: "livegui", name: "Gentoo LiveGUI", size: "4.8 GB", desc: "Full Graphical Live Environment for Gentoo", isoUrl: "https://distfiles.gentoo.org/releases/amd64/autobuilds/current-livegui-amd64/livegui-amd64-20240407T170428Z.iso" },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud-Init VM • CLI)", size: "1.1 GB", desc: "Official Gentoo Catalyst cloud-init qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://distfiles.gentoo.org/releases/amd64/autobuilds/current-di-amd64-cloudinit/di-amd64-cloudinit-20261220T170102Z.qcow2" }
    ]
  },
  { 
    id: "slackware", 
    name: "Slackware", 
    category: "Linux", 
    isoUrl: "https://mirrors.slackware.com/slackware/slackware-iso/slackware64-15.0-iso/slackware64-15.0-install-dvd.iso",
    editions: [
      { id: "dvd", name: "Slackware 15.0 64-bit DVD", size: "3.6 GB", desc: "The Oldest Active Unix-like Linux Distribution", isoUrl: "https://mirrors.slackware.com/slackware/slackware-iso/slackware64-15.0-iso/slackware64-15.0-install-dvd.iso", recommended: true }
    ]
  },
  { 
    id: "kdeneon", 
    name: "KDE Neon", 
    category: "Linux", 
    isoUrl: "https://files.kde.org/neon/images/desk/user/20261025-1825/neon-user-desk-20261025-1825.iso",
    officialSite: "https://neon.kde.org/download",
    editions: [
      { id: "user", name: "KDE Neon User Edition", size: "2.7 GB", desc: "Latest Bleeding-Edge Official KDE Software", isoUrl: "https://files.kde.org/neon/images/desk/user/20261025-1825/neon-user-desk-20261025-1825.iso", recommended: true }
    ]
  },
  { 
    id: "nobara", 
    name: "Nobara Linux", 
    category: "Linux", 
    isoUrl: "https://nobara-images.nobaraproject.org/Nobara-44-Desktop-2026-12-11.iso",
    officialSite: "https://nobaraproject.org/download-nobara/",
    editions: [
      { id: "official", name: "Nobara 44 Desktop Official", size: "4.0 GB", desc: "Gaming-Optimized Kernel with Proton & Wine Patches", isoUrl: "https://nobara-images.nobaraproject.org/Nobara-44-Desktop-2026-12-11.iso", recommended: true },
      { id: "steamdeck", name: "Nobara 44 Steam HTPC", size: "4.1 GB", desc: "Couch Gaming Console Experience", isoUrl: "https://nobara-images.nobaraproject.org/Nobara-44-Steam-HTPC-2026-12-11.iso" }
    ]
  },
  { 
    id: "vanillaos", 
    name: "Vanilla OS", 
    category: "Linux", 
    isoUrl: "https://github.com/Vanilla-OS/live-iso/releases/download/3.0/Vanilla-OS-3-stable-amd64.20261106.iso",
    officialSite: "https://vanillaos.org/",
    editions: [
      { id: "orchid", name: "Vanilla OS 3 Stable", size: "2.6 GB", desc: "Immutable On-Demand OCI Subsystem Container OS", isoUrl: "https://github.com/Vanilla-OS/live-iso/releases/download/3.0/Vanilla-OS-3-stable-amd64.20261106.iso", recommended: true }
    ]
  },
  { 
    id: "blissos", 
    name: "Bliss OS", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/blissos-dev/files/BlissOS/BlissOS-16/BlissOS-16.iso",
    editions: [
      { id: "bliss16", name: "Bliss OS 16 (Android 13 PC)", size: "2.1 GB", desc: "Native Android for PC with Keymapping & Gaming Tools", isoUrl: "https://sourceforge.net/projects/blissos-dev/files/BlissOS/BlissOS-16/BlissOS-16.iso", recommended: true },
      { id: "bliss15", name: "Bliss OS 15 (Android 12 PC)", size: "1.9 GB", desc: "Stable Legacy Compatibility Edition", isoUrl: "https://sourceforge.net/projects/blissos-dev/files/BlissOS/BlissOS-15/BlissOS-15.iso" }
    ]
  },
  { 
    id: "templeos", 
    name: "TempleOS", 
    category: "Server", 
    isoUrl: "https://templeos.org/Downloads/TempleOS.ISO",
    editions: [
      { id: "standard", name: "TempleOS Standard ISO", size: "17 MB", desc: "64-bit Non-preemptive HolyC Operating System", isoUrl: "https://templeos.org/Downloads/TempleOS.ISO", recommended: true }
    ]
  },
  { 
    id: "kolibrios", 
    name: "KolibriOS", 
    category: "Linux", 
    isoUrl: "https://builds.kolibrios.org/ci/0.7.7.0-9286-g3bab28f5/en_US/kolibrios-0.7.7.0-9286-g3bab28f5-en_US.iso",
    officialSite: "https://kolibrios.org/en/",
    editions: [
      { id: "standard", name: "KolibriOS 0.7.7 Live", size: "5 MB", desc: "100% Written in Assembly (Boots in 1 Second)", isoUrl: "https://builds.kolibrios.org/ci/0.7.7.0-9286-g3bab28f5/en_US/kolibrios-0.7.7.0-9286-g3bab28f5-en_US.iso", recommended: true }
    ]
  },
  { 
    id: "rhel", 
    name: "Red Hat Enterprise Linux", 
    category: "Server", 
    isoUrl: "", 
    officialSite: "https://developers.redhat.com/products/rhel/download", 
    locked: true,
    editions: [
      { id: "dvd", name: "RHEL 9.4 Binary DVD (Red Hat Account / Local ISO)", size: "9.8 GB", desc: "Industry Standard Enterprise Server OS (Free Developer Account or Local ISO)", isoUrl: "", recommended: true },
      { id: "boot", name: "RHEL 9.4 Boot ISO", size: "950 MB", desc: "Network Installation Media", isoUrl: "" }
    ]
  },
  { 
    id: "tens", 
    name: "TENS (NSA/DoD)", 
    category: "Security", 
    isoUrl: "",
    officialSite: "https://www.tens.af.mil/",
    locked: true,
    editions: [
      { id: "public", name: "TENS Public (Discontinued / Local ISO)", size: "650 MB", desc: "US Air Force / DoD Trusted End System (Provide Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "kodachi", 
    name: "Linux Kodachi", 
    category: "Security", 
    isoUrl: "https://sourceforge.net/projects/linuxkodachi/files/latest/download",
    editions: [
      { id: "standard", name: "Linux Kodachi 8.27", size: "3.5 GB", desc: "Secure Anti-Forensic Anonymous OS", isoUrl: "https://sourceforge.net/projects/linuxkodachi/files/latest/download", recommended: true }
    ]
  },
  { 
    id: "hardenedbsd", 
    name: "HardenedBSD", 
    category: "Security", 
    isoUrl: "",
    officialSite: "https://installers.hardenedbsd.org/",
    locked: true,
    editions: [
      { id: "disc1", name: "HardenedBSD (Manual Mirror / Local ISO)", size: "1.2 GB", desc: "Exploit Mitigation & PaX ASLR Hardened Unix (Select Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "integrity", 
    name: "Green Hills INTEGRITY", 
    category: "Server", 
    isoUrl: "", 
    officialSite: "https://www.ghs.com/products/rtos/integrity.html", 
    locked: true,
    editions: [
      { id: "rtos", name: "INTEGRITY 178B RTOS (Commercial License)", size: "150 MB", desc: "DO-178C / EAL 6+ Certified Safety Critical OS", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "subgraph", 
    name: "Subgraph OS", 
    category: "Security", 
    isoUrl: "",
    officialSite: "https://subgraph.com/",
    locked: true,
    editions: [
      { id: "alpha", name: "Subgraph OS (Archived / Local ISO)", size: "1.8 GB", desc: "Adversary-Resistant Sandbox Computing (Select Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "pureos", 
    name: "PureOS 11", 
    category: "Linux", 
    isoUrl: "https://storage.puri.sm/pureos/images/crimson/2026.05/gnome/pureos-11-gnome-live-20260515_amd64.iso",
    officialSite: "https://pureos.net/download/",
    editions: [
      { id: "gnome", name: "PureOS 11 GNOME Live", size: "2.6 GB", desc: "FSF Endorsed 100% Free Software OS", isoUrl: "https://storage.puri.sm/pureos/images/crimson/2026.05/gnome/pureos-11-gnome-live-20260515_amd64.iso", recommended: true }
    ]
  },
  { 
    id: "sel4", 
    name: "seL4 Microkernel", 
    category: "Security", 
    isoUrl: "", 
    officialSite: "https://sel4.systems/", 
    locked: true,
    editions: [
      { id: "x86", name: "seL4 Microkernel (Source / Local Image)", size: "50 MB", desc: "Formally Verified High-Assurance Security Kernel", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "clearlinux", 
    name: "Clear Linux", 
    category: "Linux", 
    isoUrl: "",
    officialSite: "https://clearlinux.org/",
    locked: true,
    editions: [
      { id: "desktop", name: "Clear Linux Desktop (Discontinued / Local ISO)", size: "3.2 GB", desc: "Intel Optimized AVX-512 Performance OS (Provide Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "septor", 
    name: "Septor Linux", 
    category: "Security", 
    isoUrl: "https://sourceforge.net/projects/septor/files/latest/download",
    editions: [
      { id: "kde", name: "Septor Linux KDE", size: "2.4 GB", desc: "Tor-Routed Privacy Focused Debian System", isoUrl: "https://sourceforge.net/projects/septor/files/latest/download", recommended: true }
    ]
  },
  { 
    id: "alpine-extended", 
    name: "Alpine Extended", 
    category: "Server", 
    isoUrl: "https://dl-cdn.alpinelinux.org/alpine/v3.19/releases/x86_64/alpine-extended-3.19.1-x86_64.iso",
    editions: [
      { id: "extended", name: "Alpine Extended Drivers", size: "800 MB", desc: "Includes Extra Firmware and Networking Packages", isoUrl: "https://dl-cdn.alpinelinux.org/alpine/v3.19/releases/x86_64/alpine-extended-3.19.1-x86_64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "150 MB", desc: "Pre-installed Alpine 3.21.10 cloud-init qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://dl-cdn.alpinelinux.org/alpine/v3.21/releases/cloud/alpine-3.21.10-x86_64-bios-cloudinit-r0.qcow2" }
    ]
  },
  { 
    id: "grapheneos", 
    name: "GrapheneOS", 
    category: "Security", 
    isoUrl: "", 
    officialSite: "https://grapheneos.org/install", 
    locked: true,
    editions: [
      { id: "factory", name: "GrapheneOS (Pixel Mobile Only)", size: "1.8 GB", desc: "Hardened Privacy Android OS for Pixel Devices", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "cachyos", 
    name: "CachyOS", 
    category: "Linux", 
    isoUrl: "https://iso.cachyos.org/desktop/261123/cachyos-desktop-linux-261123.iso", 
    officialSite: "https://cachyos.org/",
    editions: [
      { id: "kde", name: "CachyOS Desktop (x86-64-v3)", size: "2.8 GB", desc: "Optimized BORE / EEVDF Kernels with CPU Specific Instructions", isoUrl: "https://iso.cachyos.org/desktop/261123/cachyos-desktop-linux-261123.iso", recommended: true }
    ]
  },
  { 
    id: "bazzite", 
    name: "Bazzite Gaming OS", 
    category: "Linux", 
    isoUrl: "https://download.bazzite.gg/bazzite-gnome-stable-amd64.iso", 
    officialSite: "https://bazzite.gg/",
    editions: [
      { id: "gnome", name: "Bazzite GNOME Edition", size: "4.2 GB", desc: "Steam Gaming Ready with GameMode & Proton (Recommended)", isoUrl: "https://download.bazzite.gg/bazzite-gnome-stable-amd64.iso", recommended: true },
      { id: "kde", name: "Bazzite KDE Plasma", size: "4.3 GB", desc: "Steam Big Picture & Desktop Hybrid", isoUrl: "https://download.bazzite.gg/bazzite-stable-amd64.iso" }
    ]
  },
  { 
    id: "athena", 
    name: "Athena OS", 
    category: "Security", 
    isoUrl: "https://github.com/Athena-OS/athena/releases/download/v26.03/athenaos-live-x86_64.iso", 
    officialSite: "https://athenaos.org/",
    editions: [
      { id: "cyber", name: "Athena OS v26.03 Cyber Security", size: "3.5 GB", desc: "InfoSec & Pentesting with Role Selection (Red/Blue Team)", isoUrl: "https://github.com/Athena-OS/athena/releases/download/v26.03/athenaos-live-x86_64.iso", recommended: true }
    ]
  },
  { 
    id: "proxmox", 
    name: "Proxmox VE", 
    category: "Server", 
    isoUrl: "https://enterprise.proxmox.com/iso/proxmox-ve_9.3-1.iso", 
    officialSite: "https://www.proxmox.com/en/downloads",
    editions: [
      { id: "ve", name: "Proxmox VE 9.3 ISO Installer", size: "1.5 GB", desc: "Enterprise Virtualization Platform (KVM & LXC)", isoUrl: "https://enterprise.proxmox.com/iso/proxmox-ve_9.3-1.iso", recommended: true }
    ]
  },
  { 
    id: "ghostbsd", 
    name: "GhostBSD", 
    category: "BSD", 
    isoUrl: "https://download.ghostbsd.org/releases/amd64/26.3.R15.1p6/GhostBSD-26.3.R15.1p6.iso", 
    officialSite: "https://ghostbsd.org/download",
    editions: [
      { id: "mate", name: "GhostBSD MATE Desktop", size: "2.9 GB", desc: "User-friendly FreeBSD for Everyday Desktop Computing", isoUrl: "https://download.ghostbsd.org/releases/amd64/26.3.R15.1p6/GhostBSD-26.3.R15.1p6.iso", recommended: true }
    ]
  },
  { 
    id: "freedos", 
    name: "FreeDOS 1.4", 
    category: "Other", 
    isoUrl: "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/FD14-FullUSB.zip", 
    officialSite: "https://www.freedos.org/",
    editions: [
      { id: "full", name: "FreeDOS 1.4 Full Live USB", size: "638 MB", desc: "Complete 16-bit DOS Environment with Legacy Tools & Games", isoUrl: "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/FD14-FullUSB.zip", recommended: true },
      { id: "lite", name: "FreeDOS 1.4 Live CD", size: "280 MB", desc: "Base DOS Kernel & Live CD", isoUrl: "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/FD14-LiveCD.zip" }
    ]
  },
  { 
    id: "commandovm", 
    name: "Commando VM", 
    category: "Security", 
    isoUrl: "", 
    officialSite: "https://github.com/mandiant/commando-vm",
    locked: true,
    editions: [
      { id: "full", name: "Commando VM (Requires Windows Host Script / Local ISO)", size: "4.5 GB", desc: "Mandiant Complete Windows Red Team Suite (Install script via GitHub)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "eurolinux", 
    name: "EuroLinux 9", 
    category: "Server", 
    isoUrl: "", 
    officialSite: "https://euro-linux.com/",
    locked: true,
    editions: [
      { id: "dvd", name: "EuroLinux 9 (Vendor Portal / Local ISO)", size: "9.2 GB", desc: "Enterprise Server with Commercial Grade Support (Select Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "pop-cosmic", 
    name: "Pop!_OS 24.04 COSMIC", 
    category: "Linux", 
    isoUrl: "https://iso.pop-os.org/24.04/amd64/intel/20/pop-os_24.04_amd64_intel_20.iso", 
    officialSite: "https://system76.com/pop/",
    editions: [
      { id: "intel", name: "COSMIC Intel / AMD Edition", size: "2.8 GB", desc: "Rust-Powered Modern COSMIC Desktop Experience", isoUrl: "https://iso.pop-os.org/24.04/amd64/intel/20/pop-os_24.04_amd64_intel_20.iso", recommended: true },
      { id: "nvidia", name: "COSMIC NVIDIA Dedicated Edition", size: "3.4 GB", desc: "Preconfigured with Proprietary NVIDIA Drivers", isoUrl: "https://iso.pop-os.org/24.04/amd64/nvidia/29/pop-os_24.04_amd64_nvidia_29.iso" }
    ]
  },
  { 
    id: "asahi", 
    name: "Asahi Linux (Apple Silicon)", 
    category: "Linux", 
    isoUrl: "", 
    officialSite: "https://asahilinux.org/",
    locked: true,
    editions: [
      { id: "remix", name: "Fedora Asahi Remix (Apple Silicon Only)", size: "2.2 GB", desc: "Flagship Distribution for Apple M1/M2/M3 Macs (Not x86_64 PC)", isoUrl: "", recommended: true }
    ]
  },
  
  // PHASE 1: SPECIALIZED WORKSTATION & RECOVERY OSES
  { 
    id: "garuda-dragonfly", 
    name: "Garuda Linux Sway", 
    category: "Linux", 
    isoUrl: "https://iso.builds.garudalinux.org/iso/latest/garuda/sway/latest.iso", 
    officialSite: "https://garudalinux.org/",
    editions: [
      { id: "sway", name: "Garuda Sway Wayland", size: "2.5 GB", desc: "Ultra-Clean Wayland Tiling Compositor", isoUrl: "https://iso.builds.garudalinux.org/iso/latest/garuda/sway/latest.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Arch + Chaotic-AUR + Sway)", size: "543 MB", desc: "Official Arch Cloud qcow2 + auto-adds Chaotic-AUR repo & Sway Wayland on first boot (0 installer clicks)", isoUrl: "https://geo.mirror.pkgbuild.com/images/latest/Arch-Linux-x86_64-cloudimg.qcow2" }
    ]
  },
  { 
    id: "fedora-kinoite", 
    name: "Fedora Kinoite 43", 
    category: "Linux", 
    isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Kinoite/x86_64/iso/Fedora-Kinoite-ostree-x86_64-43-1.6.iso", 
    officialSite: "https://fedoraproject.org/kinoite/",
    editions: [
      { id: "kinoite", name: "Fedora Kinoite 43 (KDE Immutable)", size: "3.0 GB", desc: "Atomic Desktop with KDE Plasma & Flatpak", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Kinoite/x86_64/iso/Fedora-Kinoite-ostree-x86_64-43-1.6.iso", recommended: true }
    ]
  },
  { 
    id: "fedora-silverblue", 
    name: "Fedora Silverblue 43", 
    category: "Linux", 
    isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Silverblue/x86_64/iso/Fedora-Silverblue-ostree-x86_64-43-1.6.iso", 
    officialSite: "https://fedoraproject.org/silverblue/",
    editions: [
      { id: "silverblue", name: "Fedora Silverblue 43 (GNOME Immutable)", size: "2.9 GB", desc: "Atomic Container-Centric Desktop OS", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Silverblue/x86_64/iso/Fedora-Silverblue-ostree-x86_64-43-1.6.iso", recommended: true }
    ]
  },
  { 
    id: "opensuse-leap", 
    name: "openSUSE Leap 15.6", 
    category: "Server", 
    isoUrl: "https://mirror.fcix.net/opensuse/distribution/leap/15.6/iso/openSUSE-Leap-15.6-DVD-x86_64-Current.iso", 
    officialSite: "https://get.opensuse.org/leap/",
    editions: [
      { id: "dvd", name: "openSUSE Leap 15.6 Full DVD", size: "4.0 GB", desc: "Enterprise Grade Stable Release built alongside SLE", isoUrl: "https://mirror.fcix.net/opensuse/distribution/leap/15.6/iso/openSUSE-Leap-15.6-DVD-x86_64-Current.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "697 MB", desc: "Pre-installed openSUSE Leap 15.6 NoCloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://ftp.gwdg.de/pub/opensuse/repositories/Cloud:/Images:/Leap_15.6/images/openSUSE-Leap-15.6.x86_64-NoCloud.qcow2" }
    ]
  },
  { 
    id: "systemrescue", 
    name: "SystemRescue 11.01", 
    category: "Security", 
    isoUrl: "https://sourceforge.net/projects/systemrescuecd/files/sysresccd-x86/11.01/systemrescue-11.01-amd64.iso/download", 
    officialSite: "https://www.system-rescue.org/",
    editions: [
      { id: "standard", name: "SystemRescue 11.01 Admin Suite", size: "850 MB", desc: "Essential Bootable Toolset for System Recovery & Repair", isoUrl: "https://sourceforge.net/projects/systemrescuecd/files/sysresccd-x86/11.01/systemrescue-11.01-amd64.iso/download", recommended: true }
    ]
  },
  { 
    id: "clonezilla", 
    name: "Clonezilla Live 3.3", 
    category: "Security", 
    isoUrl: "https://free.nchc.org.tw/clonezilla-live/stable/clonezilla-live-3.3.5-12-amd64.iso", 
    officialSite: "https://clonezilla.org/",
    editions: [
      { id: "debian", name: "Clonezilla Live 3.3.5-12 (NCHC)", size: "503 MB", desc: "High Performance Partition & Disk Imaging (Direct Mirror)", isoUrl: "https://free.nchc.org.tw/clonezilla-live/stable/clonezilla-live-3.3.5-12-amd64.iso", recommended: true }
    ]
  },
  { 
    id: "gparted-live", 
    name: "GParted Live 1.8", 
    category: "Other", 
    isoUrl: "https://free.nchc.org.tw/gparted-live/stable/gparted-live-1.8.1-3-amd64.iso", 
    officialSite: "https://gparted.org/",
    editions: [
      { id: "standard", name: "GParted Live 1.8.1-3 (NCHC)", size: "619 MB", desc: "Dedicated Partition Management & Disk Formatting (Direct Mirror)", isoUrl: "https://free.nchc.org.tw/gparted-live/stable/gparted-live-1.8.1-3-amd64.iso", recommended: true }
    ]
  },
  { 
    id: "endlessos", 
    name: "Endless OS 6", 
    category: "Linux", 
    isoUrl: "", 
    officialSite: "https://endlessos.org/",
    locked: true,
    editions: [
      { id: "basic", name: "Endless OS 6 (Official Installer / Local ISO)", size: "3.5 GB", desc: "Clean Desktop OS for Learning & Creativity (Download via Site or Select Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "kaos", 
    name: "KaOS 2024", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/kaosx/files/ISO/KaOS-2024.05-x86_64.iso/download", 
    officialSite: "https://kaosx.us/",
    editions: [
      { id: "kde", name: "KaOS 2024.05 KDE Plasma 6", size: "3.2 GB", desc: "Pure, Focused KDE & Qt Rolling Release", isoUrl: "https://sourceforge.net/projects/kaosx/files/ISO/KaOS-2024.05-x86_64.iso/download", recommended: true }
    ]
  },
  { 
    id: "easyos", 
    name: "EasyOS 6.6", 
    category: "Linux", 
    isoUrl: "https://distro.ibiblio.org/easyos/amd64/releases/scarthgap/2025/6.6.10/easy-6.6.10-amd64.img", 
    officialSite: "https://easyos.org/",
    editions: [
      { id: "scarthgap", name: "EasyOS 6.6.10 Scarthgap", size: "980 MB", desc: "Containerized Desktop by the Creator of Puppy Linux", isoUrl: "https://distro.ibiblio.org/easyos/amd64/releases/scarthgap/2025/6.6.10/easy-6.6.10-amd64.img", recommended: true }
    ]
  },
  
  // PHASE 2: ENTERPRISE, GAMING & SPECIALIZED UNIX OSES
  { 
    id: "miraclelinux", 
    name: "Miracle Linux 9", 
    category: "Server", 
    isoUrl: "", 
    officialSite: "https://www.miraclelinux.com/",
    locked: true,
    editions: [
      { id: "dvd", name: "Miracle Linux 9 (Vendor Portal / Local ISO)", size: "9.4 GB", desc: "Japanese Enterprise Red Hat Compatible Server OS (Select Local ISO)", isoUrl: "", recommended: true }
    ]
  },
  { 
    id: "springdale", 
    name: "Springdale Linux 8.8", 
    category: "Server", 
    isoUrl: "https://springdale.princeton.edu/data/springdale/8/x86_64/iso/Springdale%20Linux-8.8-x86_64-netinst.iso", 
    officialSite: "https://springdale.princeton.edu/",
    editions: [
      { id: "boot", name: "Springdale 8.8 Netinstall ISO", size: "871 MB", desc: "Princeton University / Institute for Advanced Study Enterprise Linux", isoUrl: "https://springdale.princeton.edu/data/springdale/8/x86_64/iso/Springdale%20Linux-8.8-x86_64-netinst.iso", recommended: true }
    ]
  },
  { 
    id: "solus", 
    name: "Solus Budgie", 
    category: "Linux", 
    isoUrl: "https://downloads.getsol.us/isos/2026-04-18/Solus-Budgie-Release-2026-04-18.iso", 
    officialSite: "https://getsol.us/",
    editions: [
      { id: "budgie", name: "Solus Budgie Flagship (2026-04-18)", size: "4.0 GB", desc: "Modern, Elegant & Intuitive Desktop", isoUrl: "https://downloads.getsol.us/isos/2026-04-18/Solus-Budgie-Release-2026-04-18.iso", recommended: true },
      { id: "gnome", name: "Solus GNOME Desktop", size: "3.9 GB", desc: "Refined Pure GNOME Experience", isoUrl: "https://downloads.getsol.us/isos/2026-04-18/" },
      { id: "plasma", name: "Solus KDE Plasma", size: "4.1 GB", desc: "Rich Customizability with KDE Plasma", isoUrl: "https://downloads.getsol.us/isos/2026-04-18/" },
      { id: "xfce", name: "Solus XFCE Lightweight", size: "3.7 GB", desc: "Optimized for Lightweight Responsiveness", isoUrl: "https://downloads.getsol.us/isos/2026-04-18/" }
    ]
  },
  { 
    id: "void", 
    name: "Void Linux", 
    category: "Linux", 
    isoUrl: "https://repo-default.voidlinux.org/live/current/void-live-x86_64-20250202-xfce.iso", 
    officialSite: "https://voidlinux.org/",
    editions: [
      { id: "xfce_glibc", name: "Void Linux XFCE Live (x86_64)", size: "1.4 GB", desc: "General Purpose with XBPS and runit init (Recommended)", isoUrl: "https://repo-default.voidlinux.org/live/current/void-live-x86_64-20250202-xfce.iso", recommended: true },
      { id: "base_glibc", name: "Void Linux Base Live (x86_64)", size: "650 MB", desc: "Minimal Console Installer with XBPS", isoUrl: "https://repo-default.voidlinux.org/live/current/void-live-x86_64-20250202-base.iso" }
    ]
  },
  { 
    id: "devuan", 
    name: "Devuan GNU/Linux 5", 
    category: "Linux", 
    isoUrl: "https://files.devuan.org/devuan_daedalus/desktop-live/devuan_daedalus_5.0.0_amd64_desktop-live.iso", 
    officialSite: "https://www.devuan.org/",
    editions: [
      { id: "desktop", name: "Devuan 5 Daedalus Desktop Live", size: "3.8 GB", desc: "Debian without systemd init freedom", isoUrl: "https://files.devuan.org/devuan_daedalus/desktop-live/devuan_daedalus_5.0.0_amd64_desktop-live.iso", recommended: true },
      { id: "minimal", name: "Devuan 5 Netinstall", size: "450 MB", desc: "Minimal Network Boot Installer", isoUrl: "https://files.devuan.org/devuan_daedalus/netinstall/devuan_daedalus_5.0.0_amd64_netinst.iso" }
    ]
  },
  { 
    id: "q4os", 
    name: "Q4OS 5.4 Aquarius", 
    category: "Linux", 
    isoUrl: "https://sourceforge.net/projects/q4os/files/stable/q4os-5.4-x64.r1.iso", 
    officialSite: "https://q4os.org/",
    editions: [
      { id: "plasma", name: "Q4OS 5.4 KDE Plasma", size: "1.4 GB", desc: "Fast & Powerful Debian Based Desktop", isoUrl: "https://sourceforge.net/projects/q4os/files/stable/q4os-5.4-x64.r1.iso", recommended: true },
      { id: "trinity", name: "Q4OS 5.4 Trinity Desktop (TDE)", size: "1.1 GB", desc: "Classic Windows-like Ultra Low Hardware Footprint", isoUrl: "https://sourceforge.net/projects/q4os/files/stable/q4os-5.4-x64-tde.r1.iso" }
    ]
  },
  { 
    id: "zorin-lite", 
    name: "Zorin OS 17.3 Lite", 
    category: "Linux", 
    isoUrl: "https://mirrors.edge.kernel.org/zorinos-isos/17/Zorin-OS-17.3-Lite-64-bit-r2.iso", 
    officialSite: "https://zorin.com/os/",
    editions: [
      { id: "lite", name: "Zorin OS 17.3 Lite XFCE", size: "2.8 GB", desc: "Optimized for PCs up to 15 years old", isoUrl: "https://mirrors.edge.kernel.org/zorinos-isos/17/Zorin-OS-17.3-Lite-64-bit-r2.iso", recommended: true }
    ]
  },
  { 
    id: "lakka", 
    name: "LAKKA Retrogaming OS", 
    category: "Other", 
    isoUrl: "https://le.builds.lakka.tv/Generic.x86_64/Lakka-Generic.x86_64-5.0.img.gz", 
    officialSite: "https://www.lakka.tv/",
    editions: [
      { id: "generic", name: "LAKKA 5.0 Generic PC x86_64", size: "720 MB", desc: "Turns any PC into a dedicated RetroArch console", isoUrl: "https://le.builds.lakka.tv/Generic.x86_64/Lakka-Generic.x86_64-5.0.img.gz", recommended: true }
    ]
  },
  { 
    id: "batocera", 
    name: "Batocera.linux 44", 
    category: "Other", 
    isoUrl: "https://sour-silent-prune.6fcff5d8.katapult.cloud/images/batocera-x86_64-44-20261116.img.gz", 
    officialSite: "https://batocera.org/",
    editions: [
      { id: "standard", name: "Batocera.linux 44 Full x86_64", size: "3.4 GB", desc: "Plug & Play Retrogaming Suite with EmulationStation", isoUrl: "https://sour-silent-prune.6fcff5d8.katapult.cloud/images/batocera-x86_64-44-20261116.img.gz", recommended: true }
    ]
  },
  { 
    id: "arcaos", 
    name: "ArcaOS 5.1 (OS/2 Warp)", 
    category: "Other", 
    isoUrl: "", 
    locked: true, 
    officialSite: "https://www.arcanoae.com/",
    editions: [
      { id: "commercial", name: "ArcaOS 5.1 Commercial Edition (Local ISO Required)", size: "800 MB", desc: "Modernized OS/2 Warp 4 for Modern Hardware", isoUrl: "", recommended: true }
    ]
  },
  {
    id: "ubuntu-mate",
    name: "Ubuntu MATE 24.04 LTS",
    category: "Linux",
    isoUrl: "https://cdimage.ubuntu.com/ubuntu-mate/releases/24.04/release/ubuntu-mate-24.04.5-desktop-amd64.iso",
    officialSite: "https://ubuntu-mate.org/",
    frugalKernel: "/casper/vmlinuz",
    frugalInitrd: "/casper/initrd",
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "desktop", name: "Ubuntu MATE 24.04.5 LTS", size: "4.8 GB", desc: "Classic Fast MATE Desktop on Ubuntu LTS Base", isoUrl: "https://cdimage.ubuntu.com/ubuntu-mate/releases/24.04/release/ubuntu-mate-24.04.5-desktop-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto MATE VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs ubuntu-mate-desktop on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  {
    id: "ubuntu-budgie",
    name: "Ubuntu Budgie 24.04 LTS",
    category: "Linux",
    isoUrl: "https://cdimage.ubuntu.com/ubuntu-budgie/releases/24.04/release/ubuntu-budgie-24.04.5-desktop-amd64.iso",
    officialSite: "https://ubuntubudgie.org/",
    frugalKernel: "/casper/vmlinuz",
    frugalInitrd: "/casper/initrd",
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "desktop", name: "Ubuntu Budgie 24.04.5 LTS", size: "4.8 GB", desc: "Modern Polished Budgie Desktop on Ubuntu LTS Base", isoUrl: "https://cdimage.ubuntu.com/ubuntu-budgie/releases/24.04/release/ubuntu-budgie-24.04.5-desktop-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto Budgie VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs ubuntu-budgie-desktop on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  {
    id: "ubuntu-studio",
    name: "Ubuntu Studio 24.04 LTS",
    category: "Linux",
    isoUrl: "https://cdimage.ubuntu.com/ubuntustudio/releases/24.04/release/ubuntustudio-24.04.5-dvd-amd64.iso",
    officialSite: "https://ubuntustudio.org/",
    frugalKernel: "/casper/vmlinuz",
    frugalInitrd: "/casper/initrd",
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "dvd", name: "Ubuntu Studio 24.04.5 DVD", size: "8.0 GB", desc: "Audio, Video, Graphics & Creator Production Workstation", isoUrl: "https://cdimage.ubuntu.com/ubuntustudio/releases/24.04/release/ubuntustudio-24.04.5-dvd-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto Studio VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs ubuntustudio-desktop on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  {
    id: "ubuntu-cinnamon",
    name: "Ubuntu Cinnamon 24.04 LTS",
    category: "Linux",
    isoUrl: "https://cdimage.ubuntu.com/ubuntucinnamon/releases/24.04/release/ubuntucinnamon-24.04.5-desktop-amd64.iso",
    officialSite: "https://ubuntucinnamon.org/",
    frugalKernel: "/casper/vmlinuz",
    frugalInitrd: "/casper/initrd",
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "desktop", name: "Ubuntu Cinnamon 24.04.5 LTS", size: "6.5 GB", desc: "Official Ubuntu Flavor with Cinnamon Desktop", isoUrl: "https://cdimage.ubuntu.com/ubuntucinnamon/releases/24.04/release/ubuntucinnamon-24.04.5-desktop-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto Cinnamon VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs ubuntucinnamon-desktop on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  {
    id: "ubuntu-unity",
    name: "Ubuntu Unity 24.04 LTS",
    category: "Linux",
    isoUrl: "https://cdimage.ubuntu.com/ubuntu-unity/releases/24.04/release/ubuntu-unity-24.04.5-desktop-amd64.iso",
    officialSite: "https://ubuntuunity.org/",
    frugalKernel: "/casper/vmlinuz",
    frugalInitrd: "/casper/initrd",
    frugalAppend: "boot=casper iso-scan/filename=__ISO_PATH__ noprompt noeject",
    editions: [
      { id: "desktop", name: "Ubuntu Unity 24.04.5 LTS", size: "4.0 GB", desc: "Classic Unity 7 Desktop Reborn on Ubuntu LTS", isoUrl: "https://cdimage.ubuntu.com/ubuntu-unity/releases/24.04/release/ubuntu-unity-24.04.5-desktop-amd64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto Unity VM)", size: "580 MB", desc: "Ubuntu 24.04 Cloud qcow2 + auto-installs ubuntu-unity-desktop on first boot — 0 installer clicks", isoUrl: "https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img" }
    ]
  },
  {
    id: "lmde",
    name: "LMDE 7 (Mint Debian)",
    category: "Linux",
    isoUrl: "https://mirrors.edge.kernel.org/linuxmint/debian/lmde-7-cinnamon-64bit.iso",
    officialSite: "https://linuxmint.com/download_lmde.php",
    editions: [
      { id: "cinnamon", name: "LMDE 7 Cinnamon 64-bit", size: "2.8 GB", desc: "Linux Mint Powered Directly by Debian Stable", isoUrl: "https://mirrors.edge.kernel.org/linuxmint/debian/lmde-7-cinnamon-64bit.iso", recommended: true }
    ]
  },
  {
    id: "fedora-kde",
    name: "Fedora KDE Plasma 43",
    category: "Linux",
    isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/KDE/x86_64/iso/Fedora-KDE-Desktop-Live-43-1.6.x86_64.iso",
    officialSite: "https://fedoraproject.org/kde/",
    frugalKernel: "/images/pxeboot/vmlinuz",
    frugalInitrd: "/images/pxeboot/initrd.img",
    frugalAppend: "root=live:CDLABEL=Fedora iso-scan/filename=__ISO_PATH__",
    editions: [
      { id: "live", name: "Fedora KDE Desktop Live 43", size: "3.0 GB", desc: "Cutting-Edge Wayland KDE Plasma Flagship Spin", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/KDE/x86_64/iso/Fedora-KDE-Desktop-Live-43-1.6.x86_64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto KDE Plasma VM)", size: "556 MB", desc: "Fedora 43 Cloud qcow2 + auto-installs KDE Plasma Workspaces on first boot — 0 installer clicks", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Cloud/x86_64/images/Fedora-Cloud-Base-Generic-43-1.6.x86_64.qcow2" }
    ]
  },
  {
    id: "fedora-xfce",
    name: "Fedora Xfce Spin 43",
    category: "Linux",
    isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Spins/x86_64/iso/Fedora-Xfce-Live-43-1.6.x86_64.iso",
    officialSite: "https://fedoraproject.org/spins/xfce/",
    frugalKernel: "/images/pxeboot/vmlinuz",
    frugalInitrd: "/images/pxeboot/initrd.img",
    frugalAppend: "root=live:CDLABEL=Fedora iso-scan/filename=__ISO_PATH__",
    editions: [
      { id: "live", name: "Fedora Xfce Live 43", size: "2.6 GB", desc: "Fast Lightweight Fedora Desktop for Any PC", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Spins/x86_64/iso/Fedora-Xfce-Live-43-1.6.x86_64.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Auto Xfce VM)", size: "556 MB", desc: "Fedora 43 Cloud qcow2 + auto-installs Xfce Desktop on first boot — 0 installer clicks", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Cloud/x86_64/images/Fedora-Cloud-Base-Generic-43-1.6.x86_64.qcow2" }
    ]
  },
  {
    id: "fedora-server",
    name: "Fedora Server 43",
    category: "Server",
    isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Server/x86_64/iso/Fedora-Server-dvd-x86_64-43-1.6.iso",
    officialSite: "https://fedoraproject.org/server/",
    editions: [
      { id: "dvd", name: "Fedora Server 43 DVD", size: "3.2 GB", desc: "Modern Enterprise Linux Server with Cockpit Web UI", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Server/x86_64/iso/Fedora-Server-dvd-x86_64-43-1.6.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (Cloud VM • CLI)", size: "556 MB", desc: "Pre-installed Fedora 43 Cloud qcow2 — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://download.fedoraproject.org/pub/fedora/linux/releases/43/Cloud/x86_64/images/Fedora-Cloud-Base-Generic-43-1.6.x86_64.qcow2" }
    ]
  },
  {
    id: "artix",
    name: "Artix Linux (No-systemd)",
    category: "Linux",
    isoUrl: "https://download.artixlinux.org/iso/artix-base-dinit-20261102-x86_64.iso",
    officialSite: "https://artixlinux.org/",
    editions: [
      { id: "dinit", name: "Artix Base (dinit)", size: "1.2 GB", desc: "Arch-based systemd-free Rolling Release (dinit init)", isoUrl: "https://download.artixlinux.org/iso/artix-base-dinit-20261102-x86_64.iso", recommended: true },
      { id: "openrc", name: "Artix Base (OpenRC)", size: "1.2 GB", desc: "Arch-based systemd-free Rolling Release (OpenRC init)", isoUrl: "https://mirror3.artixlinux.org/iso/artix-base-openrc-20261102-x86_64.iso" }
    ]
  },
  {
    id: "opnsense",
    name: "OPNsense Firewall 26.7",
    category: "Security",
    isoUrl: "https://mirror.ams1.nl.leaseweb.net/opnsense/releases/mirror/OPNsense-26.7-dvd-amd64.iso.bz2",
    officialSite: "https://opnsense.org/",
    editions: [
      { id: "dvd", name: "OPNsense 26.7 DVD (bz2)", size: "471 MB", desc: "Enterprise Open-Source FreeBSD Firewall & Router", isoUrl: "https://mirror.ams1.nl.leaseweb.net/opnsense/releases/mirror/OPNsense-26.7-dvd-amd64.iso.bz2", recommended: true }
    ]
  },
  {
    id: "proxmox-pbs",
    name: "Proxmox Backup Server 4.2",
    category: "Server",
    isoUrl: "https://enterprise.proxmox.com/iso/proxmox-backup-server_4.2-1.iso",
    officialSite: "https://www.proxmox.com/en/proxmox-backup-server",
    editions: [
      { id: "iso", name: "Proxmox Backup Server 4.2-1", size: "1.4 GB", desc: "Deduplicated Enterprise VM & Host Backup Appliance", isoUrl: "https://enterprise.proxmox.com/iso/proxmox-backup-server_4.2-1.iso", recommended: true }
    ]
  },
  {
    id: "xcpng",
    name: "XCP-ng 8.3 Hypervisor",
    category: "Server",
    isoUrl: "https://updates.xcp-ng.org/isos/8.3/xcp-ng-8.3.0-20260806.iso",
    officialSite: "https://xcp-ng.org/",
    editions: [
      { id: "iso", name: "XCP-ng 8.3.0 LTS ISO", size: "648 MB", desc: "Turnkey Open-Source Type-1 Xen Hypervisor Platform", isoUrl: "https://updates.xcp-ng.org/isos/8.3/xcp-ng-8.3.0-20260806.iso", recommended: true }
    ]
  },
  {
    id: "flatcar",
    name: "Flatcar Container Linux",
    category: "Server",
    isoUrl: "https://stable.release.flatcar-linux.net/amd64-usr/current/flatcar_production_iso_image.iso",
    officialSite: "https://www.flatcar.org/",
    editions: [
      { id: "stable", name: "Flatcar Stable Live ISO", size: "475 MB", desc: "Immutable Minimal Container & Cloud Host OS", isoUrl: "https://stable.release.flatcar-linux.net/amd64-usr/current/flatcar_production_iso_image.iso", recommended: true },
      { id: "cloud", name: "⚡ 0-Click Ready OS (QEMU Image • CLI)", size: "559 MB", desc: "Pre-installed Flatcar Stable QEMU image (.img.bz2 auto-unpacked) — 0 installer clicks in QEMU/VBox/VMware", isoUrl: "https://stable.release.flatcar-linux.net/amd64-usr/current/flatcar_production_qemu_image.img.bz2" }
    ]
  },
  {
    id: "talos",
    name: "Talos Linux (Kubernetes OS)",
    category: "Server",
    isoUrl: "https://github.com/siderolabs/talos/releases/download/v1.15.0/metal-amd64.iso",
    officialSite: "https://www.talos.dev/",
    editions: [
      { id: "metal", name: "Talos v1.15.0 Bare-Metal ISO", size: "344 MB", desc: "API-Driven Immutable Kubernetes Operating System", isoUrl: "https://github.com/siderolabs/talos/releases/download/v1.15.0/metal-amd64.iso", recommended: true }
    ]
  },
  {
    id: "trisquel",
    name: "Trisquel 12.0 GNU/Linux",
    category: "Linux",
    isoUrl: "https://mirrors.ocf.berkeley.edu/trisquel-images/trisquel_12.0_amd64.iso",
    officialSite: "https://trisquel.info/",
    editions: [
      { id: "standard", name: "Trisquel 12.0 Standard amd64", size: "3.4 GB", desc: "FSF-Endorsed 100% Free Software Linux Distribution", isoUrl: "https://mirrors.ocf.berkeley.edu/trisquel-images/trisquel_12.0_amd64.iso", recommended: true }
    ]
  },
  {
    id: "guix",
    name: "GNU Guix System 1.5",
    category: "Linux",
    isoUrl: "https://mirrors.kernel.org/gnu/guix/guix-system-install-1.5.0.x86_64-linux.iso",
    officialSite: "https://guix.gnu.org/",
    editions: [
      { id: "install", name: "GNU Guix 1.5.0 Installer ISO", size: "1.1 GB", desc: "Transactional Declarative OS Managed with GNU Guile", isoUrl: "https://mirrors.kernel.org/gnu/guix/guix-system-install-1.5.0.x86_64-linux.iso", recommended: true }
    ]
  },
  {
    id: "chimera-linux",
    name: "Chimera Linux",
    category: "Linux",
    isoUrl: "https://repo.chimera-linux.org/live/latest/chimera-linux-x86_64-LIVE-20261103-gnome.iso",
    officialSite: "https://chimera-linux.org/",
    editions: [
      { id: "gnome", name: "Chimera Live GNOME (musl)", size: "1.8 GB", desc: "LLVM/Clang, musl libc & FreeBSD Userland Linux OS", isoUrl: "https://repo.chimera-linux.org/live/latest/chimera-linux-x86_64-LIVE-20261103-gnome.iso", recommended: true }
    ]
  },
  {
    id: "rescuezilla",
    name: "Rescuezilla 2.6.2",
    category: "Other",
    isoUrl: "https://github.com/rescuezilla/rescuezilla/releases/download/2.6.2/rescuezilla-2.6.2-64bit.noble.iso",
    officialSite: "https://rescuezilla.com/",
    editions: [
      { id: "noble", name: "Rescuezilla 2.6.2 (Ubuntu Noble)", size: "1.5 GB", desc: "Graphical Disk Cloning, Backup & Recovery Live Tool", isoUrl: "https://github.com/rescuezilla/rescuezilla/releases/download/2.6.2/rescuezilla-2.6.2-64bit.noble.iso", recommended: true }
    ]
  },
  {
    id: "shredos",
    name: "ShredOS Disk Eraser",
    category: "Security",
    isoUrl: "https://github.com/PartialVolume/shredos.x86_64/releases/download/v2025.11_32_x86-64_0.43.1/shredos-2025.11_32_i686_v0.43.1_20261010_lite.iso",
    officialSite: "https://github.com/PartialVolume/shredos.x86_64",
    editions: [
      { id: "lite", name: "ShredOS Lite ISO (nwipe)", size: "99 MB", desc: "Lightweight Bootable Secure Drive Eraser (DBAN Successor)", isoUrl: "https://github.com/PartialVolume/shredos.x86_64/releases/download/v2025.11_32_x86-64_0.43.1/shredos-2025.11_32_i686_v0.43.1_20261010_lite.iso", recommended: true }
    ]
  },
  {
    id: "9front",
    name: "9front (Modern Plan 9)",
    category: "Other",
    isoUrl: "https://9front.org/iso/9front-11952.amd64.iso.gz",
    officialSite: "https://9front.org/",
    editions: [
      { id: "amd64", name: "9front amd64 ISO (gz)", size: "239 MB", desc: "Active Community Fork of Bell Labs Plan 9 OS", isoUrl: "https://9front.org/iso/9front-11952.amd64.iso.gz", recommended: true }
    ]
  }
];

export interface SoftwareItem {
  id: string;
  name: string;
  defaultSelected: boolean;
}

export interface BundleConfig {
  id: string;
  name: string;
  icon: string;
  description: string;
  items: SoftwareItem[];
}

export const BUNDLES: BundleConfig[] = [
  {
    id: "dev", name: "End-to-End Developer", icon: "💻", description: "Everything you need to write, build, and run code.",
    items: [
      { id: "Microsoft.VisualStudioCode", name: "VS Code", defaultSelected: true },
      { id: "Git.Git", name: "Git", defaultSelected: true },
      { id: "Python.Python.3.12", name: "Python 3.12", defaultSelected: true },
      { id: "OpenJS.NodeJS", name: "Node.js", defaultSelected: true },
      { id: "Docker.DockerDesktop", name: "Docker Desktop", defaultSelected: false },
      { id: "Postman.Postman", name: "Postman", defaultSelected: false },
      { id: "Microsoft.WindowsTerminal", name: "Windows Terminal", defaultSelected: true },
      { id: "Microsoft.VisualStudio.2022.Community", name: "Visual Studio Community", defaultSelected: false },
      { id: "JetBrains.IntelliJIDEA.Community", name: "IntelliJ IDEA", defaultSelected: false },
      { id: "JetBrains.PyCharm.Community", name: "PyCharm", defaultSelected: false },
      { id: "JetBrains.WebStorm", name: "WebStorm", defaultSelected: false },
      { id: "Neovim.Neovim", name: "Neovim", defaultSelected: false },
      { id: "GoLang.Go", name: "Go Language", defaultSelected: false },
      { id: "Rustlang.Rustup", name: "Rust (Rustup)", defaultSelected: false },
      { id: "GitHub.GitHubDesktop", name: "GitHub Desktop", defaultSelected: false }
    ]
  },
  {
    id: "devops", name: "Cloud & DevOps", icon: "☁️", description: "Infrastructure as code, containers, and cloud CLI tools.",
    items: [
      { id: "Amazon.AWSCLI", name: "AWS CLI", defaultSelected: true },
      { id: "Microsoft.AzureCLI", name: "Azure CLI", defaultSelected: false },
      { id: "Google.CloudSDK", name: "Google Cloud SDK", defaultSelected: false },
      { id: "Hashicorp.Terraform", name: "Terraform", defaultSelected: true },
      { id: "Kubernetes.kubectl", name: "Kubernetes CLI", defaultSelected: true },
      { id: "Helm.Helm", name: "Helm", defaultSelected: false },
      { id: "RedHat.Ansible", name: "Ansible", defaultSelected: false }
    ]
  },
  {
    id: "mobile_dev", name: "Mobile Development", icon: "📱", description: "Android, iOS, and cross-platform app development.",
    items: [
      { id: "Google.AndroidStudio", name: "Android Studio", defaultSelected: true },
      { id: "Google.Flutter", name: "Flutter SDK", defaultSelected: false },
      { id: "Appium.Appium", name: "Appium Server", defaultSelected: false },
      { id: "Genymobile.Genymotion", name: "Genymotion Emulator", defaultSelected: false }
    ]
  },
  {
    id: "creator", name: "End-to-End Creator", icon: "🎨", description: "World-class tools for 3D, Video, and Audio production.",
    items: [
      { id: "OBSProject.OBSStudio", name: "OBS Studio", defaultSelected: true },
      { id: "BlenderFoundation.Blender", name: "Blender", defaultSelected: true },
      { id: "EpicGames.UnrealEngine", name: "Unreal Engine", defaultSelected: false },
      { id: "Unity.UnityHub", name: "Unity Hub", defaultSelected: false },
      { id: "GIMP.GIMP", name: "GIMP", defaultSelected: true },
      { id: "Audacity.Audacity", name: "Audacity", defaultSelected: true },
      { id: "Figma.Figma", name: "Figma", defaultSelected: false },
      { id: "HandBrake.HandBrake", name: "HandBrake", defaultSelected: false },
      { id: "KDE.Kdenlive", name: "Kdenlive Video Editor", defaultSelected: false },
      { id: "KDE.Krita", name: "Krita", defaultSelected: false },
      { id: "Inkscape.Inkscape", name: "Inkscape", defaultSelected: false }
    ]
  },
  {
    id: "gaming", name: "Ultimate Gaming", icon: "🎮", description: "All the launchers, comms, and drivers for gamers.",
    items: [
      { id: "Valve.Steam", name: "Steam", defaultSelected: true },
      { id: "Discord.Discord", name: "Discord", defaultSelected: true },
      { id: "EpicGames.EpicGamesLauncher", name: "Epic Games Launcher", defaultSelected: false },
      { id: "Blizzard.BattleNet", name: "Battle.net", defaultSelected: false },
      { id: "RiotGames.RiotClient", name: "Riot Client", defaultSelected: false },
      { id: "Microsoft.XboxApp", name: "Xbox App", defaultSelected: false },
      { id: "GOG.Galaxy", name: "GOG Galaxy", defaultSelected: false },
      { id: "Nvidia.GeForceNow", name: "GeForce NOW", defaultSelected: false },
      { id: "ElectronicArts.EADesktop", name: "EA app", defaultSelected: false },
      { id: "Ubisoft.Connect", name: "Ubisoft Connect", defaultSelected: false },
      { id: "Razer.Synapse", name: "Razer Synapse", defaultSelected: false },
      { id: "Logitech.GHUB", name: "Logitech G HUB", defaultSelected: false },
      { id: "TeamSpeakSystems.TeamSpeakClient", name: "TeamSpeak 3", defaultSelected: false }
    ]
  },
  {
    id: "office", name: "Office & Productivity", icon: "💼", description: "Docs, spreadsheets, and seamless teamwork tools.",
    items: [
      { id: "Microsoft.Office", name: "Microsoft Office 365", defaultSelected: false },
      { id: "TheDocumentFoundation.LibreOffice", name: "LibreOffice", defaultSelected: true },
      { id: "SlackTechnologies.Slack", name: "Slack", defaultSelected: true },
      { id: "Zoom.Zoom", name: "Zoom", defaultSelected: true },
      { id: "Microsoft.Teams", name: "Microsoft Teams", defaultSelected: false },
      { id: "Adobe.Acrobat.Reader.64-bit", name: "Acrobat Reader", defaultSelected: true },
      { id: "Obsidian.Obsidian", name: "Obsidian", defaultSelected: false },
      { id: "Notion.Notion", name: "Notion", defaultSelected: false },
      { id: "Atlassian.Trello", name: "Trello", defaultSelected: false },
      { id: "Evernote.Evernote", name: "Evernote", defaultSelected: false },
      { id: "AnyDesk.AnyDesk", name: "AnyDesk", defaultSelected: false }
    ]
  },
  {
    id: "essentials", name: "PC Essentials", icon: "🛠️", description: "The must-haves for a clean and efficient PC experience.",
    items: [
      { id: "Google.Chrome", name: "Google Chrome", defaultSelected: true },
      { id: "VideoLAN.VLC", name: "VLC Player", defaultSelected: true },
      { id: "7zip.7zip", name: "7-Zip", defaultSelected: true },
      { id: "RARLab.WinRAR", name: "WinRAR", defaultSelected: false },
      { id: "9NKSQGP7F2NH", name: "WhatsApp", defaultSelected: true },
      { id: "Spotify.Spotify", name: "Spotify", defaultSelected: false },
      { id: "AgileBits.1Password", name: "1Password", defaultSelected: false },
      { id: "Microsoft.PowerToys", name: "PowerToys", defaultSelected: false },
      { id: "Bitwarden.Bitwarden", name: "Bitwarden", defaultSelected: false },
      { id: "ShareX.ShareX", name: "ShareX", defaultSelected: true },
      { id: "qBittorrent.qBittorrent", name: "qBittorrent", defaultSelected: false },
      { id: "voidtools.Everything", name: "Everything Search", defaultSelected: true }
    ]
  },
  {
    id: "security", name: "Cyber Security & Privacy", icon: "🔐", description: "VPNs, crypto tools, and network analysis.",
    items: [
      { id: "TorProject.TorBrowser", name: "Tor Browser", defaultSelected: true },
      { id: "Proton.ProtonVPN", name: "ProtonVPN", defaultSelected: true },
      { id: "OpenVPN.OpenVPN", name: "OpenVPN Connect", defaultSelected: false },
      { id: "Malwarebytes.Malwarebytes", name: "Malwarebytes", defaultSelected: true },
      { id: "WiresharkFoundation.Wireshark", name: "Wireshark", defaultSelected: false },
      { id: "Npcap.Npcap", name: "Npcap", defaultSelected: false },
      { id: "PortSwigger.BurpSuite.Community", name: "Burp Suite Community", defaultSelected: false },
      { id: "Hashcat.Hashcat", name: "Hashcat", defaultSelected: false },
      { id: "IDRIX.VeraCrypt", name: "VeraCrypt", defaultSelected: false },
      { id: "KeePassXCTeam.KeePassXC", name: "KeePassXC", defaultSelected: false },
      { id: "Insecure.Nmap", name: "Nmap", defaultSelected: false }
    ]
  },
  {
    id: "system", name: "System Tweaking", icon: "⚙️", description: "Hardware diagnostics and OS-level utilities.",
    items: [
      { id: "CPUID.CPU-Z", name: "CPU-Z", defaultSelected: true },
      { id: "Rufus.Rufus", name: "Rufus", defaultSelected: true },
      { id: "CrystalDewWorld.CrystalDiskInfo", name: "CrystalDiskInfo", defaultSelected: true },
      { id: "REALiX.HWiNFO", name: "HWiNFO", defaultSelected: false },
      { id: "TechPowerUp.GPU-Z", name: "GPU-Z", defaultSelected: false },
      { id: "Balena.Etcher", name: "BalenaEtcher", defaultSelected: false },
      { id: "WinsiderSS.SystemInformer", name: "System Informer", defaultSelected: false }
    ]
  },
  {
    id: "webdev", name: "Web Dev & Design", icon: "🌐", description: "Servers, FTP, and specialized web browsers.",
    items: [
      { id: "Mozilla.Firefox.DeveloperEdition", name: "Firefox Developer", defaultSelected: true },
      { id: "WinSCP.WinSCP", name: "WinSCP", defaultSelected: true },
      { id: "TimKosse.FileZillaClient", name: "FileZilla", defaultSelected: false },
      { id: "Cyberduck.Cyberduck", name: "Cyberduck", defaultSelected: false },
      { id: "Figma.Figma", name: "Figma", defaultSelected: true },
      { id: "ApacheFriends.Xampp.8.2", name: "XAMPP", defaultSelected: false },
      { id: "Insomnia.Insomnia", name: "Insomnia", defaultSelected: false }
    ]
  },
  {
    id: "data", name: "Data Science & Local AI", icon: "🧠", description: "Heavy lifters for analytics and local LLMs.",
    items: [
      { id: "Anaconda.Anaconda3", name: "Anaconda3", defaultSelected: true },
      { id: "Ollama.Ollama", name: "Ollama (Local AI)", defaultSelected: true },
      { id: "LMStudio.LMStudio", name: "LM Studio", defaultSelected: false },
      { id: "RProject.R", name: "R Language", defaultSelected: true },
      { id: "Posit.RStudio", name: "RStudio", defaultSelected: true },
      { id: "dbeaver.dbeaver", name: "DBeaver Community", defaultSelected: true },
      { id: "Oracle.MySQLWorkbench", name: "MySQL Workbench", defaultSelected: false },
      { id: "DBBrowserForSQLite.DBBrowserForSQLite", name: "DB Browser for SQLite", defaultSelected: false },
      { id: "Microsoft.PowerBI", name: "PowerBI Desktop", defaultSelected: false },
      { id: "MongoDB.Compass.Community", name: "MongoDB Compass", defaultSelected: false }
    ]
  },
  {
    id: "media", name: "Media & Entertainment", icon: "🎬", description: "Media servers, players, and streaming.",
    items: [
      { id: "Plex.Plex", name: "Plex Media Player", defaultSelected: true },
      { id: "Jellyfin.Jellyfin", name: "Jellyfin Media Player", defaultSelected: false },
      { id: "Kodi.Kodi", name: "Kodi", defaultSelected: false },
      { id: "Apple.iTunes", name: "Apple iTunes", defaultSelected: false }
    ]
  },
  {
    id: "comms", name: "Communication & Social", icon: "💬", description: "Stay connected across all major networks.",
    items: [
      { id: "Telegram.TelegramDesktop", name: "Telegram", defaultSelected: true },
      { id: "OpenWhisperSystems.Signal", name: "Signal", defaultSelected: true },
      { id: "WhatsApp.WhatsApp", name: "WhatsApp", defaultSelected: true },
      { id: "Element.Element", name: "Element (Matrix)", defaultSelected: false },
      { id: "Rakuten.Viber", name: "Viber", defaultSelected: false },
      { id: "Discord.Discord", name: "Discord", defaultSelected: false }
    ]
  }
];