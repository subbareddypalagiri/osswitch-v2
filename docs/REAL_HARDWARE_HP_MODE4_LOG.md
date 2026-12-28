# Real Hardware Test Log — Mode 4 (`No USB`) on HP Laptop `15-dy5xxx`

- **Date:** 2026-12-28 / 2026-12-29
- **Machine:** HP Laptop `15-dy5xxx` (12th Gen Intel Core `i3-1215U`, `8 GB` RAM, `238.46 GB` NVMe, BIOS `F.21`, Windows 11)
- **Target:** `Kali Linux 2026.4` (`OSwitch v1.0.7`, Mode 4 `baremetal_grub`)
- **Partition Layout:** `p1` EFI (`260 MB`, `177 MB` free), `p2` MSR, `p3` `C:` Windows (`176.5 GB`, NTFS), `p4` Recovery (`1.04 GB`), `p5` `R:` (`59.76 GB` → resized to `53.8 GB`), `p6` `K:` `KALIINST` (`6 GB`, FAT32)

## What Worked 100% on First Try ✅
1. **HP `Secure Boot OFF` flow:** `F10 → Boot Options → Secure Boot → Disabled → F10 Save` + HP 4-digit confirmation code (`021`).
2. **BCD Safety Backup:** `C:\OSwitch_BCD_Backup\bcd_backup` created and verified.
3. **EFI Bootloader Staging:** `EFI\OSwitch\bootx64.efi` + `grub.cfg` staged cleanly on HP `EFI` (`177 MB` free).
4. **Automatic 1-Time Boot:** `bcdedit /set {fwbootmgr} bootsequence {guid}` booted straight into `OSwitch` GRUB menu with **zero USB** and **zero `F9`**, and returned cleanly to Windows after exit/reboot.
5. **FAT32 `hd-media` Auto-Detect:** Placing `kali-netinst.iso` (`730 MB`, `< 4 GB`) at root of `FAT32 K:` was auto-detected in `0.5s` with zero manual console commands.

## All 17 Real-World Issues Caught & Exact Fixes for `OSwitch v1.0.8+`

| # | Category | Real Hardware Finding | Planned Automation / Fix |
|---|---|---|---|
| 1 | UX / Safety | BitLocker / Device Encryption was ON on both `C:` and `R:` | Pre-flight card detects BitLocker per-volume, explains recovery key backup, and opens `control /name Microsoft.BitLockerDriveEncryption` directly. |
| 2 | Storage | `C:` only had `4.29 GB` free while `R:` had `55.8 GB` free | Add alternate staging drive selector (auto-pick largest free drive instead of hardcoding `C:\OSwitch`). |
| 3 | UX | Windows Start search opens Edge instead of system tools | Add 1-click native tool buttons (`control /name Microsoft.BitLockerDriveEncryption`, `diskmgmt.msc`, `cleanmgr`, `windowsdefender://appbrowser/`). |
| 4 | Windows Trust | Smart App Control blocked unsigned NSIS `.exe` | Obtain EV/OV Code Signing Certificate for public releases (and Azure/SignPath OSS evaluation). |
| 5 | Windows Trust | Smart App Control warning UX & permanent-OFF risk | Recommend `.msi` fallback honestly and display clear notice that disabling Smart App Control requires a Windows reset to re-enable. |
| 6 | UI | Execution Method dropdown clipped off right edge on right-column cards | Flip-align / widen dropdown or use a centered picker popover in `StepChooseOS.tsx`. |
| 7 | UI | Minimum `50 GB` disk slider locked too high for split-drive laptops | Compute slider min dynamically from target drive & clarify ISO download size vs OS install size. |
| 8 | UI | Run Console `Start / Install` button sat below fold under guide card | Make primary `Start / Install` CTA sticky/visible above the fold in `StepInstall.tsx`. |
| 9 | GRUB / Boot | Entry 0 searched `--label OSWITCHDATA` even when staging partition wasn't created | Always fall back to `--file /OSwitch/<os>.iso` (or boot straight from `EFI` FAT32 kernel+initrd). |
| 10 | Kernel FS | Stock Kali EFI GRUB lacks `ntfs.mod`, and Kali `hd-media` (`7.3.7`) only has `ext2/3/4`, `vfat`, `iso9660` (no `ntfs`, `ntfs3`, `exfat`) | Never rely on `NTFS`/`exFAT` for Kali/Debian `hd-media` ISO loopback — use `FAT32` (`<= 4 GB` ISO) or `netboot` directly inside `EFI`. |
| 11 | FAT32 / Scan | `4.58 GB` Kali installer ISO exceeds `4 GB` FAT32 limit & subfolder `/OSwitch/kali.iso` missed quick scan | For `hd-media`, place `< 4 GB` ISO at root `/` of `FAT32` partition; for full offline, prefer USB or `ext4` helper. |
| 12 | Installer | Unpacked ISO folder on `FAT32` (`K:\`) rejected by `cdrom-detect` (unmounted `/cdrom` and retried `/dev/nvme0n1`) | Never use raw extracted ISO folder for `debian-installer` without custom `preseed`/initrd hook. |
| 13 | File Copy | Files copied from mounted ISOs keep Windows `Read-Only` attribute (`Permission denied` on overwrite) | Always run `attrib -r` (clear `FileAttributes::ReadOnly`) before overwriting `EFI\OSwitch\vmlinuz` / `initrd.gz`. |
| 14 | Version Skew | Rolling `hd-media` kernel (`7.3.7`) mismatched dated `kali-netinst.iso` (Dec 9), dropping `nvme` & Wi-Fi modules | **Use matching `59 MB` `netboot` (`linux` + `initrd.gz`) directly inside `EFI` (`FAT32`)** — zero `ISO`, zero `K:` partition, zero version skew! |
| 15 | Wi-Fi Firmware | HP `15-dy5xxx` Wi-Fi (`Realtek RTL8822C`) requested `rtw88/rtw8822c_fw.bin` & `rtw8822c_wow_fw.bin` | Detect host Wi-Fi chipset in Windows (`Get-NetAdapter`) and either auto-inject firmware into initrd/EFI or guide phone USB tethering up front. |
| 16 | Zero-Touch UX | User re-entered hostname/username/password already entered in OSwitch Step 4 | Append a tiny cpio overlay containing `preseed.cfg` (locale, timezone, hostname, user, password hash — keeping disk partitioning safe/manual by default!) straight onto `EFI\OSwitch\initrd.gz`. |
| 17 | Mirror / Network | `http.kali.org` redirector & phone USB tethering drop caused `Debootstrap Error` | Default mirror hostname to `kali.download` (Cloudflare CDN) in `preseed.cfg`, set `netcfg/link_wait_timeout=10`, and warn users to keep USB tethering/Ethernet active during `netboot`. |

## Final Real-Hardware Result ✅ (2026-12-29T03:50+05:30)
- **PERMANENT `Windows 11 + Kali Linux 2026.4` Dual-Boot VERIFIED on real `HP Laptop 15-dy5xxx`!**
- Zero USB pendrive, zero `F9` boot menu needed to launch installer.
- Booted cleanly to **Kali Linux graphical LightDM login screen** on `#5` (`57.7 GB` `ext4 /`) + `#6` (`6.4 GB` `swap`), while `#1` (`272.6 MB` `ESP`), `#3` (`189.5 GB` `Windows C:`), and `#4` (`1.2 GB` `Recovery`) remained intact.
- **Wi-Fi verified in Kali desktop:** Realtek `rtw88_8822ce` (`Firmware version 9.9.15`) detected and scanned `15+` networks (`user` 5 GHz at `100%` signal) after `rfkill unblock all` + `nmcli device wifi list`.
- Next verification: confirm **Windows Boot Manager** dual-boot entry boots Windows 11 cleanly on reboot.

## Recommended Architecture for `OSwitch v1.0.8` Mode 4 (`No USB`)
1. Pre-flight: Check AC power, BitLocker OFF, `ESP_FREE_MB >= 80`, Secure Boot OFF (with brand-specific BIOS key + HP 4-digit PIN note), and detect host Wi-Fi chipset (`Realtek`/`Intel`/`MediaTek`).
2. Download **matching official `netboot`** (`linux` + `initrd.gz` — `~59 MB` for Kali/Debian, no `4.6 GB` ISO needed!) straight into `EFI\OSwitch\` (`attrib -r` before write).
3. Append early `cpio` `preseed.cfg` overlay containing the user's OSwitch Step 4 hostname/username/password/locale/timezone (leaving partition selection **explicit/safe** so `C:` is never silently wiped!).
4. Stage `grub.cfg` pointing strictly to `EFI` (`FAT32`), arm 1-time `bcdedit bootsequence`, keep `C:\OSwitch_BCD_Backup\bcd_backup`.
5. Bonus: Add a 1-click **Clean up `K:` / `EFI\OSwitch` test files** button for spare-laptop testers.
