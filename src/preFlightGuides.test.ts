import { describe, expect, it } from "vitest";
import { getPreFlightGuide } from "./preFlightGuides";

const ALL_MODES = ["micro_vm", "vbox_vm", "vmware_vm", "baremetal_grub", "usb_live", "usb_installer"] as const;

describe("getPreFlightGuide", () => {
  it("keeps step counts honest and consistent across all OS families and all modes", () => {
    const sampleOses = [
      { id: "win11", name: "Windows 11 Pro", locked: true },
      { id: "ubuntu", name: "Ubuntu 24.04", locked: false },
      { id: "kali", name: "Kali Linux", locked: false },
      { id: "arch", name: "Arch Linux", locked: false },
      { id: "fedora", name: "Fedora 43", locked: false },
      { id: "haiku", name: "Haiku", locked: false },
      { id: "netboot", name: "netboot.xyz", locked: false },
    ];

    for (const os of sampleOses) {
      for (const mode of ALL_MODES) {
        const guide = getPreFlightGuide(os, mode, os.locked ? true : false);
        expect(guide.autoCount).toBe(guide.appSteps.length);
        expect(guide.userCount).toBe(guide.userSteps.length);
        expect(guide.totalCount).toBe(guide.appSteps.length + guide.userSteps.length);
        expect(guide.badge).toBe(`${guide.autoCount}/${guide.totalCount} AUTO • ${guide.userCount} BY YOU`);
        expect(guide.userCount).toBeGreaterThan(0);
      }
    }
  });

  it("shows Windows official-site + Link Local ISO steps when locked without local ISO", () => {
    const guide = getPreFlightGuide({ id: "win11", name: "Windows 11", locked: true }, "micro_vm", false);
    expect(guide.badge).toBe("2/5 AUTO • 3 BY YOU");
    expect(guide.userSteps.some((s) => s.includes("Open Official Site"))).toBe(true);
    expect(guide.userSteps.some((s) => s.includes("Link Local ISO"))).toBe(true);
  });

  it("honestly lists Arch manual partitioning & Secure Boot requirements instead of fake 1-click", () => {
    const micro = getPreFlightGuide({ id: "arch", name: "Arch Linux", locked: false }, "micro_vm", false);
    expect(micro.badge).toContain("BY YOU");
    expect(micro.userSteps.join(" ")).toContain("archinstall");

    const bm = getPreFlightGuide({ id: "arch", name: "Arch Linux", locked: false }, "baremetal_grub", false);
    expect(bm.userSteps.join(" ")).toContain("Secure Boot");
    expect(bm.userSteps.join(" ")).toContain("Live Loopback");

    const usbInst = getPreFlightGuide({ id: "arch", name: "Arch Linux", locked: false }, "usb_installer", false);
    expect(usbInst.userSteps.join(" ")).toContain("Ventoy");
    expect(usbInst.userSteps.join(" ")).toContain("iwctl");
  });

  it("never pretends Windows ISOs boot via GRUB2 bare-metal loopback", () => {
    const guide = getPreFlightGuide({ id: "win11", name: "Windows 11", locked: true }, "baremetal_grub", true);
    expect(guide.userSteps.join(" ")).toContain("do NOT boot via Linux GRUB2");
  });

  it("shows Pixel WebUSB and Apple hardware restrictions clearly", () => {
    const pixel = getPreFlightGuide({ id: "grapheneos", name: "GrapheneOS", locked: true }, "micro_vm", false);
    expect(pixel.userSteps.join(" ")).toContain("WebUSB");

    const mac = getPreFlightGuide({ id: "macos", name: "macOS", locked: true }, "micro_vm", false);
    expect(mac.userSteps.join(" ")).toContain("Apple Silicon");
  });

  it("reflects VMware slider support and VirtualBox disk automation accurately", () => {
    const vmware = getPreFlightGuide({ id: "ubuntu", name: "Ubuntu 24.04", locked: false }, "vmware_vm", false);
    expect(vmware.appSteps.join(" ")).toContain("20–200 GB slider");

    const vbox = getPreFlightGuide({ id: "win11", name: "Windows 11", locked: true }, "vbox_vm", true);
    expect(vbox.badge).toBe("6/8 AUTO • 2 BY YOU");
    expect(vbox.appSteps.join(" ")).toContain("VirtualBox");
  });

  it("maps newly added distros to the right honest OS family guidance", () => {
    const artix = getPreFlightGuide({ id: "artix", name: "Artix Linux", locked: false }, "micro_vm", false);
    expect(artix.userSteps.join(" ")).toContain("archinstall");

    const lmde = getPreFlightGuide({ id: "lmde", name: "LMDE 7", locked: false }, "baremetal_grub", false);
    expect(lmde.userSteps.join(" ")).toContain("Live ISO Loopback");

    const fkde = getPreFlightGuide({ id: "fedora-kde", name: "Fedora KDE Plasma 43", locked: false }, "baremetal_grub", false);
    expect(fkde.userSteps.join(" ")).toContain("CDLABEL=Fedora");
  });

  it("reports true 6/6 AUTO • 1-CLICK for Zero-Click Cloud Images in Modes 1, 2, and 3", () => {
    const archCloudUrl = "https://geo.mirror.pkgbuild.com/images/latest/Arch-Linux-x86_64-cloudimg.qcow2";
    for (const mode of ["micro_vm", "vbox_vm", "vmware_vm"] as const) {
      const guide = getPreFlightGuide({ id: "arch", name: "Arch Linux", locked: false }, mode, false, archCloudUrl);
      expect(guide.badge).toBe("6/6 AUTO • 1-CLICK");
      expect(guide.userCount).toBe(0);
      expect(guide.tone).toBe("emerald");
    }
    const bm = getPreFlightGuide({ id: "arch", name: "Arch Linux", locked: false }, "baremetal_grub", false, archCloudUrl);
    expect(bm.userCount).toBeGreaterThan(0);
  });

  it("honestly reports Ventoy auto_install wiring for Windows/Fedora/Debian/Ubuntu and manual steps for Arch", () => {
    const winInst = getPreFlightGuide({ id: "win11", name: "Windows 11", locked: true }, "usb_installer", true);
    expect(winInst.appSteps.join(" ")).toContain("ventoy/ventoy.json auto_install");
    expect(winInst.userSteps.join(" ")).toContain("Boot Menu key");

    const ubInst = getPreFlightGuide({ id: "ubuntu", name: "Ubuntu 24.04", locked: false }, "usb_installer", false);
    expect(ubInst.userSteps.join(" ")).toContain("/nocloud/user-data");
  });
});
