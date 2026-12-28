# OSwitch Physical Hardware Test Checklist (Spare Laptop + USB)

> Do **not** run Bare-Metal / USB wipe tests on your primary personal laptop until you have verified them on a spare test machine and backed up all data.

## Prerequisites
- Spare x86_64 UEFI laptop (with Intel VT-x / AMD-V enabled in BIOS)
- Empty 16+ GB USB 3.x flash drive (will be erased in Mode 5)
- Latest GitHub Release installer: `OSwitch_1.0.8_x64-setup.exe` (or `.msi`) from the `v1.0.8` Release workflow (`Artifacts → oswitch-windows-installers`) — **tip:** if Windows Smart App Control blocks `.exe`, try `.msi` first.
- Charger plugged in (AC power connected)

## 1. Mode 1 — QEMU Micro-VM (Zero-Click `.qcow2`)
- [ ] Select **Arch Linux** (or **Ubuntu / Alpine**) → Edition **`⚡ 0-CLICK VM`**
- [ ] Keep **Auto-install XFCE Desktop GUI** OFF first → verify direct CLI login (`OSWITCH_ZERO_CLICK_READY`)
- [ ] Repeat with **XFCE Desktop GUI** ON (internet required, wait 2–5 min) → verify graphical LightDM login screen appears

## 2. Mode 2 — Oracle VirtualBox VM
- [ ] Select **Debian 12** → **`⚡ 0-CLICK VM`** → slider `30 GB`
- [ ] Verify `qemu-img` converts `.qcow2` → `.vdi`, VM launches in VirtualBox, root auto-expands to `30 GB`

## 3. Mode 3 — VMware Workstation Pro VM
- [ ] Select **Fedora 43** → **`⚡ 0-CLICK VM`** → slider `30 GB`
- [ ] Verify `.vmdk` matches `30 GB`, `.vmx` opens cleanly, guest boots straight to login

## 4. Mode 4 — Bare-Metal Live Loopback & Rollback
- [ ] Run OSwitch as **Administrator**
- [ ] Verify `C:\OSwitch_BCD_Backup\bcd_backup` is created before boot edits
- [ ] Confirm BIOS Key card matches your laptop brand (`HP: F9/F10`, `Dell/Lenovo: F12/F2`, etc.)
- [ ] Restart → disable Secure Boot in BIOS → boot `OSwitch` entry → confirm Live ISO loads
- [ ] Reboot to Windows → open **Boot Switcher** → click **`Restore BCD Backup`** → verify Windows boots normally

## 5. Mode 5a — Live USB Portable (Raw DD)
- [ ] Connect empty 16+ GB USB → select **Alpine** or **Linux Mint** → **Live USB**
- [ ] Confirm raw write succeeds → restart → Boot Menu key → UEFI USB → verify OS boots without touching internal SSD

## 6. Mode 5b — USB Dual-Boot Installer (Ventoy GPT + `auto_install`)
- [ ] Connect empty 16+ GB USB → set slider (e.g. `40 GB`) → select **Ubuntu Server**, **Fedora Server**, **Debian**, or **Windows 11 (Local ISO)**
- [ ] Confirm `ventoy/ventoy.json` contains `/oswitch_isos/...` and real `auto_install` template paths (no demo entries)
- [ ] Confirm `C:` shrink succeeds OR displays the visible **Partition Pre-Shrink Notice** banner
- [ ] Reboot → Boot Menu key → UEFI USB → select ISO & template in Ventoy → confirm target free space safely
- [ ] For **Arch Linux**: verify `oswitch_config.json`, `oswitch_creds.json`, and `OSWITCH_ARCH_STEPS.txt` exist on USB root; connect Wi-Fi via `iwctl`, run `archinstall --config ... --creds ...`, and select the carved free space manually (Windows partition untouched).
