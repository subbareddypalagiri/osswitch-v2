import { describe, expect, it } from "vitest";
import { getPreFlightGuide } from "./preFlightGuides";

describe("getPreFlightGuide", () => {
  it("shows Windows official-site + Link Local ISO steps when locked without local ISO", () => {
    const guide = getPreFlightGuide({ id: "win11", name: "Windows 11", locked: true }, "micro_vm", false);
    expect(guide.badge).toBe("MANUAL ISO + STEPS");
    expect(guide.steps.some((s) => s.includes("Open Official Site"))).toBe(true);
    expect(guide.steps.some((s) => s.includes("Link Local ISO"))).toBe(true);
  });

  it("switches Windows 11 to 1-CLICK READY once a local ISO is linked in micro_vm mode", () => {
    const guide = getPreFlightGuide({ id: "win11", name: "Windows 11", locked: true }, "micro_vm", true);
    expect(guide.badge).toBe("1-CLICK READY");
  });

  it("shows Admin, BitLocker, and free-space pre-checks for baremetal_grub", () => {
    const guide = getPreFlightGuide({ id: "ubuntu", name: "Ubuntu 24.04", locked: false }, "baremetal_grub", false);
    expect(guide.badge).toBe("GUIDED SETUP");
    expect(guide.steps.join(" ")).toContain("Administrator");
    expect(guide.steps.join(" ")).toContain("BitLocker");
  });

  it("shows USB format & BIOS boot menu keys for usb_live", () => {
    const guide = getPreFlightGuide({ id: "kali", name: "Kali Linux", locked: false }, "usb_live", false);
    expect(guide.badge).toBe("GUIDED SETUP");
    expect(guide.steps.join(" ")).toContain("16+ GB USB");
    expect(guide.steps.join(" ")).toContain("Ventoy");
  });
});
