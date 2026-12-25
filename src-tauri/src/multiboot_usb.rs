use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::process::Command;
use tauri::{AppHandle, Emitter, Manager};

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

const CREATE_NO_WINDOW: u32 = 0x08000000;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UsbIsoItem {
    pub file_name: String,
    pub path: String,
    pub size_mb: u64,
    pub detected_distro: String,
    pub glyph: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MultiBootUsbStatus {
    pub is_oswitch_multiboot: bool,
    pub drive_letter: String,
    pub total_gb: f64,
    pub free_gb: f64,
    pub iso_count: usize,
    pub isos: Vec<UsbIsoItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MultiBootProgress {
    pub stage: String,
    pub percent: u8,
    pub speed_mbps: f64,
    pub message: String,
}

fn create_silent_cmd(program: &str) -> Command {
    let mut cmd = Command::new(program);
    #[cfg(target_os = "windows")]
    cmd.creation_flags(CREATE_NO_WINDOW);
    cmd
}

#[cfg(target_os = "windows")]
fn create_silent_powershell() -> Command {
    let mut cmd = Command::new("powershell");
    cmd.creation_flags(CREATE_NO_WINDOW);
    cmd
}

/// Detects distro name and icon glyph from ISO file name
pub fn detect_distro_meta(filename: &str) -> (String, String) {
    let f = filename.to_lowercase();
    if f.contains("ubuntu") {
        ("Ubuntu Linux".into(), "🟠".into())
    } else if f.contains("kali") {
        ("Kali Linux".into(), "🛡️".into())
    } else if f.contains("arch") {
        ("Arch Linux".into(), "🏔️".into())
    } else if f.contains("fedora") {
        ("Fedora".into(), "🎩".into())
    } else if f.contains("debian") {
        ("Debian".into(), "🎯".into())
    } else if f.contains("mint") {
        ("Linux Mint".into(), "🌿".into())
    } else if f.contains("tails") {
        ("Tails Amnesic OS".into(), "🕵️".into())
    } else if f.contains("pop") {
        ("Pop!_OS".into(), "🚀".into())
    } else if f.contains("manjaro") {
        ("Manjaro".into(), "🌀".into())
    } else if f.contains("win") || f.contains("11") || f.contains("10") {
        ("Windows 11 / 10 Installer".into(), "🪟".into())
    } else if f.contains("proxmox") {
        ("Proxmox VE".into(), "⚡".into())
    } else if f.contains("netboot") {
        ("netboot.xyz Universal Cloud OS".into(), "🌐".into())
    } else {
        ("Generic Operating System".into(), "💿".into())
    }
}

pub fn resolve_usb_root(drive_str: &str) -> PathBuf {
    #[cfg(target_os = "windows")]
    {
        PathBuf::from(format!("{}:\\", drive_str.trim_end_matches([':', '\\', '/'])))
    }
    #[cfg(not(target_os = "windows"))]
    {
        let p = PathBuf::from(drive_str);
        if p.is_dir() {
            return p;
        }
        if let Ok(mounts) = std::fs::read_to_string("/proc/mounts") {
            for line in mounts.lines() {
                let parts: Vec<&str> = line.split_whitespace().collect();
                if parts.len() >= 2 && (parts[0] == drive_str || parts[0].starts_with(drive_str)) {
                    let mountpoint = PathBuf::from(parts[1]);
                    if mountpoint.is_dir() {
                        return mountpoint;
                    }
                }
            }
        }
        let user = std::env::var("USER").unwrap_or_default();
        let candidates = [
            PathBuf::from(format!("/media/{}/OSWITCHDATA", user)),
            PathBuf::from(format!("/media/{}/Ventoy", user)),
            PathBuf::from(format!("/run/media/{}/OSWITCHDATA", user)),
            PathBuf::from(format!("/run/media/{}/Ventoy", user)),
            PathBuf::from("/mnt/OSWITCHDATA"),
            PathBuf::from("/tmp/oswitch_usb_mnt"),
        ];
        for c in &candidates {
            if c.exists() && c.is_dir() {
                return c.clone();
            }
        }
        candidates[0].clone()
    }
}

/// Resolves a bundled resource path across dev workspace and packaged Tauri resource_dir
fn resolve_bundled_path(app: &AppHandle, candidates: &[&str]) -> Option<PathBuf> {
    if let Ok(res_dir) = app.path().resource_dir() {
        for c in candidates {
            let p = res_dir.join(c);
            if p.exists() {
                return Some(p);
            }
            let p_res = res_dir.join("resources").join(c);
            if p_res.exists() {
                return Some(p_res);
            }
        }
    }
    for c in candidates {
        let direct = PathBuf::from(c);
        if direct.exists() {
            return Some(direct);
        }
        let src_tauri_rel = PathBuf::from("src-tauri").join("resources").join(c);
        if src_tauri_rel.exists() {
            return Some(src_tauri_rel);
        }
    }
    None
}

/// Verifies on Windows that disk_number is strictly a removable USB drive (never an internal OS disk)
#[cfg(target_os = "windows")]
fn verify_disk_is_usb(disk_number: u32) -> Result<(), String> {
    if disk_number == 0 {
        return Err("Safety Guard: Refusing to format Disk 0 (Primary System Drive).".into());
    }
    let ps = format!(
        "$d = Get-Disk -Number {} -ErrorAction SilentlyContinue; if (-not $d) {{ 'MISSING' }} elseif ($d.BusType -eq 'USB') {{ 'USB' }} else {{ $d.BusType }}",
        disk_number
    );
    let out = create_silent_powershell()
        .args(["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", &ps])
        .output()
        .map_err(|e| format!("Failed to verify target disk bus type: {}", e))?;
    let status = String::from_utf8_lossy(&out.stdout).trim().to_string();
    if status != "USB" {
        return Err(format!(
            "Safety Guard: Disk {} is '{}' (not USB). Only physical USB drives may be formatted.",
            disk_number, status
        ));
    }
    Ok(())
}

/// Scans a USB drive to check if it has the OSwitch / Ventoy Multi-Boot structure and lists all ISOs
#[tauri::command]
pub async fn get_multiboot_usb_status(drive_letter: String) -> Result<MultiBootUsbStatus, String> {
    let root = resolve_usb_root(&drive_letter);
    let iso_dir = root.join("oswitch_isos");
    let ventoy_marker = root.join("ventoy");
    let grub_marker = root.join("boot").join("grub").join("grub.cfg");

    let mut is_multiboot = iso_dir.is_dir() || ventoy_marker.is_dir() || grub_marker.is_file();
    let mut isos = Vec::new();

    for scan_dir in [&iso_dir, &root] {
        if scan_dir.exists() && scan_dir.is_dir() {
            if scan_dir == &iso_dir {
                is_multiboot = true;
            }
            if let Ok(entries) = std::fs::read_dir(scan_dir) {
                for entry in entries.flatten() {
                    let p = entry.path();
                    if p.is_file() {
                        let ext = p.extension().and_then(|s| s.to_str()).unwrap_or("").to_lowercase();
                        if ext == "iso" || ext == "img" {
                            let fname = p.file_name().and_then(|s| s.to_str()).unwrap_or("").to_string();
                            if isos.iter().any(|i: &UsbIsoItem| i.file_name == fname) {
                                continue;
                            }
                            let meta = p.metadata().ok();
                            let size_mb = meta.map(|m| m.len() / (1024 * 1024)).unwrap_or(0);
                            let (distro, glyph) = detect_distro_meta(&fname);

                            isos.push(UsbIsoItem {
                                file_name: fname,
                                path: p.to_string_lossy().to_string(),
                                size_mb,
                                detected_distro: distro,
                                glyph,
                            });
                        }
                    }
                }
            }
        }
    }

    let mut total_gb = 0.0;
    let mut free_gb = 0.0;

    let disks = sysinfo::Disks::new_with_refreshed_list();
    for d in disks.list() {
        let mp = d.mount_point();
        #[cfg(target_os = "windows")]
        let matches = mp.to_string_lossy().to_uppercase().starts_with(
            &drive_letter.to_uppercase().chars().take(1).collect::<String>(),
        );
        #[cfg(not(target_os = "windows"))]
        let matches = mp == root.as_path() || d.name().to_string_lossy().contains(&drive_letter);

        if matches {
            free_gb = (d.available_space() as f64) / (1024.0 * 1024.0 * 1024.0);
            total_gb = (d.total_space() as f64) / (1024.0 * 1024.0 * 1024.0);
            break;
        }
    }

    if total_gb == 0.0 {
        #[cfg(target_os = "windows")]
        {
            let clean_letter: String = drive_letter.chars().filter(|c| c.is_ascii_alphabetic()).take(1).collect();
            if !clean_letter.is_empty() {
                let ps = format!(
                    "Get-PSDrive -Name '{}' -ErrorAction SilentlyContinue | Select-Object -Property @{{Name='Free';Expression={{[math]::Round($_.Free/1GB, 2)}}}}, @{{Name='Total';Expression={{[math]::Round(($_.Used + $_.Free)/1GB, 2)}}}} | ConvertTo-Json -Compress",
                    clean_letter
                );
                if let Ok(out) = create_silent_cmd("powershell")
                    .args(["-NoProfile", "-NonInteractive", "-Command", &ps])
                    .output()
                {
                    let s = String::from_utf8_lossy(&out.stdout).trim().to_string();
                    if let Ok(v) = serde_json::from_str::<serde_json::Value>(&s) {
                        free_gb = v["Free"].as_f64().unwrap_or(0.0);
                        total_gb = v["Total"].as_f64().unwrap_or(0.0);
                    }
                }
            }
        }
    }

    Ok(MultiBootUsbStatus {
        is_oswitch_multiboot: is_multiboot,
        drive_letter,
        total_gb: (total_gb * 10.0).round() / 10.0,
        free_gb: (free_gb * 10.0).round() / 10.0,
        iso_count: isos.len(),
        isos,
    })
}

/// Builds the dynamic Ventoy configuration (`ventoy/ventoy.json`) mapping each ISO under
/// `/oswitch_isos/` to its officially supported Ventoy `auto_install` template when present on USB.
/// Arch Linux is intentionally omitted because Ventoy does not natively auto-inject `archinstall` JSON.
pub fn build_ventoy_config_json(root: &Path, isos: &[UsbIsoItem]) -> serde_json::Value {
    let mut auto_install_rules = Vec::new();
    for iso in isos {
        let lower = iso.file_name.to_lowercase();
        let iso_rel = format!("/oswitch_isos/{}", iso.file_name);
        if lower.contains("win") && root.join("autounattend.xml").exists() {
            auto_install_rules.push(serde_json::json!({
                "image": iso_rel,
                "template": ["/autounattend.xml"]
            }));
        } else if (lower.contains("fedora")
            || lower.contains("rhel")
            || lower.contains("centos")
            || lower.contains("rocky")
            || lower.contains("alma")
            || lower.contains("nobara")
            || lower.contains("oracle"))
            && root.join("ks.cfg").exists()
        {
            auto_install_rules.push(serde_json::json!({
                "image": iso_rel,
                "template": ["/ks.cfg"]
            }));
        } else if (lower.contains("debian")
            || lower.contains("kali")
            || lower.contains("parrot")
            || lower.contains("devuan")
            || lower.contains("lmde"))
            && root.join("preseed.cfg").exists()
        {
            auto_install_rules.push(serde_json::json!({
                "image": iso_rel,
                "template": ["/preseed.cfg"]
            }));
        } else if (lower.contains("ubuntu") || lower.contains("mint") || lower.contains("pop"))
            && root.join("nocloud").join("user-data").exists()
        {
            auto_install_rules.push(serde_json::json!({
                "image": iso_rel,
                "template": ["/nocloud/user-data"]
            }));
        }
    }

    serde_json::json!({
        "control": [
            { "VTOY_DEFAULT_SEARCH_ROOT": "/oswitch_isos" },
            { "VTOY_MENU_TIMEOUT": "15" },
            { "VTOY_DEFAULT_MENU_MODE": "0" }
        ],
        "auto_memdisk": [
            "/oswitch_isos/netboot.xyz.iso"
        ],
        "auto_install": auto_install_rules
    })
}

/// Generates Ventoy configuration (`ventoy/ventoy.json`) for clean /oswitch_isos menu, netboot memdisk, and auto-install
fn write_ventoy_config(root: &Path, isos: &[UsbIsoItem]) -> Result<(), String> {
    let ventoy_dir = root.join("ventoy");
    std::fs::create_dir_all(&ventoy_dir).map_err(|e| format!("Failed to create ventoy config dir: {}", e))?;

    let cfg = build_ventoy_config_json(root, isos);
    let serialized = serde_json::to_string_pretty(&cfg).map_err(|e| e.to_string())?;
    std::fs::write(ventoy_dir.join("ventoy.json"), serialized)
        .map_err(|e| format!("Failed to write ventoy.json: {}", e))?;
    Ok(())
}

/// Refreshes `ventoy/ventoy.json` and fallback `grub.cfg` on a target USB drive after
/// custom user unattended files (`autounattend.xml`, `ks.cfg`, `preseed.cfg`, `nocloud/user-data`) are written.
pub async fn refresh_multiboot_usb_configs(drive_letter: String) -> Result<(), String> {
    let root = resolve_usb_root(&drive_letter);
    let status = get_multiboot_usb_status(drive_letter).await?;
    sync_usb_boot_configs(&root, &status.isos)
}

/// Generates a comprehensive dynamic GRUB2 fallback configuration matching all ISOs on the USB drive
pub fn generate_grub_config(isos: &[UsbIsoItem]) -> String {
    let mut cfg = String::from(
        r#"# OSwitch Multi-Boot Master GRUB2 Configuration
set timeout=15
set default=0

insmod part_gpt
insmod fat
insmod exfat
insmod ntfs
insmod iso9660
insmod loopback
insmod search_label
insmod chain
insmod efi_gop
insmod efi_uga
insmod font
insmod gfxterm
set gfxmode=auto
terminal_output gfxterm

set menu_color_normal=white/black
set menu_color_highlight=black/light-gray
set color_normal=light-gray/black
set color_highlight=white/blue

menuentry "OSwitch Boot Switcher (Back to Windows)" --class windows {
    search --no-floppy --file /EFI/Microsoft/Boot/bootmgfw.efi --set=root
    chainloader /EFI/Microsoft/Boot/bootmgfw.efi
}

"#,
    );

    for iso in isos {
        let name = &iso.detected_distro;
        let fname = &iso.file_name;
        let lower = fname.to_lowercase();

        if lower.contains("ubuntu") || lower.contains("mint") || lower.contains("pop") {
            cfg.push_str(&format!(
                r#"menuentry "{} [{}]" --class ubuntu {{
    set isofile="/oswitch_isos/{}"
    search --no-floppy --label OSWITCHDATA --set=root
    loopback loop "$isofile"
    linux (loop)/casper/vmlinuz boot=casper "iso-scan/filename=$isofile" quiet splash noeject ---
    initrd (loop)/casper/initrd
}}
"#,
                name, fname, fname
            ));
        } else if lower.contains("kali") {
            cfg.push_str(&format!(
                r#"menuentry "{} [{}]" --class kali {{
    set isofile="/oswitch_isos/{}"
    search --no-floppy --label OSWITCHDATA --set=root
    loopback loop "$isofile"
    linux (loop)/live/vmlinuz boot=live "findiso=$isofile" components quiet splash noeject
    initrd (loop)/live/initrd.img
}}
"#,
                name, fname, fname
            ));
        } else if lower.contains("arch") {
            cfg.push_str(&format!(
                r#"menuentry "{} [{}]" --class arch {{
    set isofile="/oswitch_isos/{}"
    search --no-floppy --label OSWITCHDATA --set=root
    loopback loop "$isofile"
    linux (loop)/arch/boot/x86_64/vmlinuz-linux archisobasedir=arch img_dev=/dev/disk/by-label/OSWITCHDATA "img_loop=$isofile" copytoram=n
    initrd (loop)/arch/boot/x86_64/initramfs-linux.img
}}
"#,
                name, fname, fname
            ));
        } else if lower.contains("fedora") || lower.contains("nobara") {
            cfg.push_str(&format!(
                r#"menuentry "{} [{}]" --class fedora {{
    set isofile="/oswitch_isos/{}"
    search --no-floppy --label OSWITCHDATA --set=root
    loopback loop "$isofile"
    linux (loop)/images/pxeboot/vmlinuz "iso-scan/filename=$isofile" rd.live.image quiet
    initrd (loop)/images/pxeboot/initrd.img
}}
"#,
                name, fname, fname
            ));
        } else if lower.contains("win") || lower.contains("windows") {
            cfg.push_str(&format!(
                r#"menuentry "{} [{}] (Requires Ventoy / Extracted Media)" --class windows {{
    set isofile="/oswitch_isos/{}"
    search --no-floppy --label OSWITCHDATA --set=root
    loopback loop "$isofile"
    chainloader (loop)/efi/boot/bootx64.efi
}}
"#,
                name, fname, fname
            ));
        } else if lower.contains("netboot") {
            cfg.push_str(&format!(
                r#"menuentry "{} [{}] (UEFI Cloud Boot)" --class gnu-linux {{
    set isofile="/oswitch_isos/{}"
    search --no-floppy --label OSWITCHDATA --set=root
    loopback loop "$isofile"
    if [ -f (loop)/efi/boot/bootx64.efi ]; then
        chainloader (loop)/efi/boot/bootx64.efi
    elif [ -f /EFI/BOOT/netboot.xyz.efi ]; then
        chainloader /EFI/BOOT/netboot.xyz.efi
    fi
}}
"#,
                name, fname, fname
            ));
        } else {
            cfg.push_str(&format!(
                r#"menuentry "{} [{}]" --class generic {{
    set isofile="/oswitch_isos/{}"
    search --no-floppy --label OSWITCHDATA --set=root
    loopback loop "$isofile"
    linux (loop)/boot/vmlinuz "iso-scan/filename=$isofile" quiet splash
    initrd (loop)/boot/initrd.img
}}
"#,
                name, fname, fname
            ));
        }
    }

    cfg.push_str(
        r#"
menuentry "Reboot Computer" {
    reboot
}
menuentry "Power Off" {
    halt
}
"#,
    );

    cfg
}

fn sync_usb_boot_configs(root: &Path, isos: &[UsbIsoItem]) -> Result<(), String> {
    let cfg = generate_grub_config(isos);
    let boot_dir = root.join("boot").join("grub");
    let efi_boot_dir = root.join("EFI").join("BOOT");
    let _ = std::fs::create_dir_all(&boot_dir);
    let _ = std::fs::create_dir_all(&efi_boot_dir);

    std::fs::write(boot_dir.join("grub.cfg"), &cfg)
        .map_err(|e| format!("Failed to write /boot/grub/grub.cfg: {}", e))?;
    let _ = std::fs::write(efi_boot_dir.join("grub.cfg"), &cfg);
    let _ = write_ventoy_config(root, isos);
    Ok(())
}

/// Prepares the USB drive: Verifies USB bus safety, deploys Ventoy GPT dual-partition (Data + FAT16 VTOYEFI)
/// with bundled netboot.xyz Cloud OS boot list, or falls back to GPT dual-partition (512MB FAT32 ESP + exFAT Data).
#[tauri::command]
pub async fn format_and_initialize_multiboot_usb(
    app: AppHandle,
    disk_number: u32,
    drive_letter: String,
) -> Result<String, String> {
    #[cfg(target_os = "windows")]
    {
        verify_disk_is_usb(disk_number)?;

        let _ = app.emit(
            "multiboot-progress",
            MultiBootProgress {
                stage: "Initializing USB Drive".into(),
                percent: 10,
                speed_mbps: 0.0,
                message: format!("Preparing USB disk {} for GPT Multi-Boot deployment...", disk_number),
            },
        );

        let clean_letter: String = drive_letter
            .chars()
            .filter(|c| c.is_ascii_alphabetic())
            .take(1)
            .collect();
        let mut used_ventoy = false;

        // 1. Primary Engine: Official Ventoy CLI (Creates genuine dual-partition GPT: exFAT Data + 32MB FAT16 VTOYEFI ESP)
        if let Some(ventoy_exe) = resolve_bundled_path(
            &app,
            &[
                "ventoy/Ventoy2Disk.exe",
                "scratch_ventoy/ventoy-1.1.17/Ventoy2Disk.exe",
            ],
        ) {
            let _ = app.emit(
                "multiboot-progress",
                MultiBootProgress {
                    stage: "Deploying Ventoy UEFI Engine".into(),
                    percent: 30,
                    speed_mbps: 0.0,
                    message: format!("Flashing Ventoy GPT + VTOYEFI Secure Boot bootloader to Disk {}...", disk_number),
                },
            );

            let ventoy_dir = ventoy_exe.parent().unwrap_or_else(|| Path::new("."));
            let phy_arg = format!("/PhyDrive:{}", disk_number);
            let out = create_silent_cmd(&ventoy_exe.to_string_lossy())
                .current_dir(ventoy_dir)
                .args(["VTOYCLI", "/I", &phy_arg, "/GPT", "/FS:EXFAT"])
                .output();

            if let Ok(o) = out {
                if o.status.success() {
                    used_ventoy = true;
                }
            }
        }

        // 2. Fallback Engine: Dual-Partition GPT (512MB FAT32 EFI System Partition + exFAT OSWITCHDATA)
        let mut target_root = resolve_usb_root(&drive_letter);
        if !used_ventoy {
            let _ = app.emit(
                "multiboot-progress",
                MultiBootProgress {
                    stage: "Partitioning Disk (GPT Dual-Partition)".into(),
                    percent: 35,
                    speed_mbps: 0.0,
                    message: "Creating 512MB FAT32 EFI System Partition + exFAT OSWITCHDATA partition...".into(),
                },
            );

            let script = format!(
                "select disk {}\n\
                clean\n\
                convert gpt\n\
                create partition primary size=512\n\
                format fs=fat32 quick label=\"OSWITCH_EFI\"\n\
                set id=c12a7328-f81f-11d2-ba4b-00a0c93ec93b override\n\
                create partition primary\n\
                format fs=exfat quick label=\"OSWITCHDATA\"\n\
                assign letter={}\n\
                exit\n",
                disk_number, clean_letter
            );

            let temp_dir = std::env::temp_dir();
            let script_file = temp_dir.join("oswitch_multiboot_diskpart.txt");
            std::fs::write(&script_file, script)
                .map_err(|e| format!("Failed to write diskpart script: {}", e))?;

            let out = create_silent_cmd("diskpart")
                .args(["/s", &script_file.to_string_lossy()])
                .output()
                .map_err(|e| format!("Failed to execute diskpart: {}", e))?;
            let _ = std::fs::remove_file(&script_file);

            if !out.status.success() {
                let err = String::from_utf8_lossy(&out.stderr);
                let stdout = String::from_utf8_lossy(&out.stdout);
                return Err(format!("Diskpart formatting failed: {} {}", err, stdout));
            }
        } else {
            // Ensure Ventoy partition 1 is mounted and find its drive letter
            tokio::time::sleep(tokio::time::Duration::from_secs(3)).await;
            let find_ps = format!(
                "$p = Get-Partition -DiskNumber {} -PartitionNumber 1 -ErrorAction SilentlyContinue; \
                if ($p -and -not $p.DriveLetter -and '{}') {{ Set-Partition -InputObject $p -NewDriveLetter '{}' -ErrorAction SilentlyContinue; $p = Get-Partition -DiskNumber {} -PartitionNumber 1; }} \
                if ($p -and $p.DriveLetter) {{ $p.DriveLetter }}",
                disk_number, clean_letter, clean_letter, disk_number
            );
            if let Ok(out) = create_silent_powershell()
                .args(["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", &find_ps])
                .output()
            {
                let dl = String::from_utf8_lossy(&out.stdout).trim().to_string();
                if dl.len() == 1 {
                    target_root = PathBuf::from(format!("{}:\\", dl));
                }
            }
        }

        tokio::time::sleep(tokio::time::Duration::from_secs(2)).await;

        let iso_dir = target_root.join("oswitch_isos");
        std::fs::create_dir_all(&iso_dir)
            .map_err(|e| format!("Failed to create oswitch_isos directory at {}: {}", iso_dir.display(), e))?;

        // 3. Pre-seed netboot.xyz.iso (Universal Compressed Cloud OS Boot List)
        let _ = app.emit(
            "multiboot-progress",
            MultiBootProgress {
                stage: "Staging Cloud Netboot List".into(),
                percent: 75,
                speed_mbps: 0.0,
                message: "Pre-loading netboot.xyz (50+ Live Cloud OSes) onto Multi-Boot USB...".into(),
            },
        );

        if let Some(nb) = resolve_bundled_path(
            &app,
            &[
                "netboot.xyz.iso",
                "scratch_netboot.iso",
                "C:\\OSwitch\\netboot.xyz.iso",
                "C:\\OSwitch\\scratch_netboot.iso",
            ],
        ) {
            let target_nb = iso_dir.join("netboot.xyz.iso");
            let _ = std::fs::copy(&nb, &target_nb);
        }

        let detected_letter = target_root
            .to_string_lossy()
            .chars()
            .next()
            .map(|c| c.to_string())
            .unwrap_or(drive_letter);
        let current_isos = get_multiboot_usb_status(detected_letter)
            .await
            .map(|st| st.isos)
            .unwrap_or_default();
        sync_usb_boot_configs(&target_root, &current_isos)?;

        let _ = app.emit(
            "multiboot-progress",
            MultiBootProgress {
                stage: "Complete".into(),
                percent: 100,
                speed_mbps: 0.0,
                message: if used_ventoy {
                    "Ventoy GPT Multi-Boot USB + netboot.xyz Cloud List ready!".into()
                } else {
                    "Dual-Partition GPT Multi-Boot USB initialized!".into()
                },
            },
        );

        return Ok(if used_ventoy {
            "Ventoy Multi-Boot USB (UEFI + Secure Boot + Windows/Linux + netboot.xyz) initialized successfully!".into()
        } else {
            "Dual-Partition GPT Multi-Boot USB initialized successfully!".into()
        });
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = app.emit(
            "multiboot-progress",
            MultiBootProgress {
                stage: "Initializing USB Drive".into(),
                percent: 10,
                speed_mbps: 0.0,
                message: format!("Preparing Linux block device {} for GPT Dual-Partition layout...", drive_letter),
            },
        );

        let _ = crate::engine::run_elevated_linux_command("umount", &["-f", &format!("{}*", drive_letter)]);
        let _ = crate::engine::run_elevated_linux_command("wipefs", &["-a", &drive_letter]);

        // Create Dual Partition GPT: 512MB FAT32 ESP + Remaining exFAT Data
        let parted_out = crate::engine::run_elevated_linux_command(
            "parted",
            &[
                "-s",
                &drive_letter,
                "mklabel",
                "gpt",
                "mkpart",
                "ESP",
                "fat32",
                "1MiB",
                "513MiB",
                "set",
                "1",
                "esp",
                "on",
                "mkpart",
                "OSWITCHDATA",
                "exfat",
                "513MiB",
                "100%",
            ],
        )
        .map_err(|e| format!("Failed to run parted: {}. (Ensure parted is installed)", e))?;

        if !parted_out.status.success() {
            let err = String::from_utf8_lossy(&parted_out.stderr);
            return Err(format!("Parted formatting failed: {}", err));
        }

        let is_num = drive_letter.chars().last().unwrap_or(' ').is_numeric();
        let efi_part = if is_num { format!("{}p1", drive_letter) } else { format!("{}1", drive_letter) };
        let data_part = if is_num { format!("{}p2", drive_letter) } else { format!("{}2", drive_letter) };

        tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;

        let _ = app.emit(
            "multiboot-progress",
            MultiBootProgress {
                stage: "Formatting Partitions".into(),
                percent: 45,
                speed_mbps: 0.0,
                message: format!("Formatting {} (FAT32 ESP) and {} (exFAT Data)...", efi_part, data_part),
            },
        );

        let efi_mkfs = crate::engine::run_elevated_linux_command("mkfs.vfat", &["-F", "32", "-n", "OSWITCH_EFI", &efi_part])
            .map_err(|e| format!("Failed to format EFI partition: {}", e))?;
        if !efi_mkfs.status.success() {
            return Err(format!("EFI FAT32 format failed: {}", String::from_utf8_lossy(&efi_mkfs.stderr)));
        }

        let mkfs_out = crate::engine::run_elevated_linux_command("mkfs.exfat", &["-n", "OSWITCHDATA", &data_part])
            .or_else(|_| crate::engine::run_elevated_linux_command("mkfs.vfat", &["-F", "32", "-n", "OSWITCHDATA", &data_part]))
            .map_err(|e| format!("Failed to format data partition: {}", e))?;
        if !mkfs_out.status.success() {
            return Err(format!("Data filesystem creation failed: {}", String::from_utf8_lossy(&mkfs_out.stderr)));
        }

        // Install GRUB2 EFI bootloader to ESP if grub-install is present
        let efi_mnt = PathBuf::from("/tmp/oswitch_usb_efi");
        let data_mnt = PathBuf::from("/tmp/oswitch_usb_mnt");
        let _ = std::fs::create_dir_all(&efi_mnt);
        let _ = std::fs::create_dir_all(&data_mnt);

        let _ = crate::engine::run_elevated_linux_command("mount", &[&efi_part, "/tmp/oswitch_usb_efi"]);
        let _ = crate::engine::run_elevated_linux_command(
            "grub-install",
            &[
                "--target=x86_64-efi",
                "--removable",
                "--no-nvram",
                "--efi-directory=/tmp/oswitch_usb_efi",
                "--boot-directory=/tmp/oswitch_usb_efi/boot",
            ],
        );

        let _ = crate::engine::run_elevated_linux_command("mount", &[&data_part, "/tmp/oswitch_usb_mnt"]);
        let iso_dir = data_mnt.join("oswitch_isos");
        let _ = std::fs::create_dir_all(&iso_dir);
        if let Some(nb) = resolve_bundled_path(&app, &["netboot.xyz.iso", "scratch_netboot.iso"]) {
            let _ = std::fs::copy(&nb, iso_dir.join("netboot.xyz.iso"));
        }

        let _ = sync_usb_boot_configs(&data_mnt, &[]);
        let _ = std::fs::write(efi_mnt.join("boot/grub/grub.cfg"), generate_grub_config(&[]));
        let _ = crate::engine::run_elevated_linux_command("sync", &[]);
        let _ = crate::engine::run_elevated_linux_command("umount", &["/tmp/oswitch_usb_mnt"]);
        let _ = crate::engine::run_elevated_linux_command("umount", &["/tmp/oswitch_usb_efi"]);

        let _ = app.emit(
            "multiboot-progress",
            MultiBootProgress {
                stage: "Complete".into(),
                percent: 100,
                speed_mbps: 0.0,
                message: "OSwitch Dual-Partition Multi-Boot USB initialized on Linux!".into(),
            },
        );

        Ok("OSwitch Multi-Boot Master Drive initialized successfully on Linux!".into())
    }
}

/// Adds an ISO to the Multi-Boot USB and auto-updates Ventoy + GRUB2 boot menus
#[tauri::command]
pub async fn copy_iso_to_multiboot_usb(
    app: AppHandle,
    source_iso_path: String,
    drive_letter: String,
) -> Result<String, String> {
    let src = PathBuf::from(&source_iso_path);
    if !src.exists() {
        return Err(format!("Source ISO file does not exist: {}", source_iso_path));
    }

    let fname = src
        .file_name()
        .and_then(|s| s.to_str())
        .ok_or("Invalid source ISO filename")?
        .to_string();
    let root = resolve_usb_root(&drive_letter);
    let target_dir = root.join("oswitch_isos");
    let target_file = target_dir.join(&fname);

    if !target_dir.exists() {
        std::fs::create_dir_all(&target_dir)
            .map_err(|e| format!("Target directory cannot be created: {}", e))?;
    }

    let meta = std::fs::metadata(&src).map_err(|e| e.to_string())?;
    let total_bytes = meta.len();

    let _ = app.emit(
        "multiboot-progress",
        MultiBootProgress {
            stage: "Copying ISO".into(),
            percent: 0,
            speed_mbps: 0.0,
            message: format!("Starting fast transfer of {} ({} MB)...", fname, total_bytes / (1024 * 1024)),
        },
    );

    let mut reader = tokio::fs::File::open(&src).await.map_err(|e| e.to_string())?;
    let mut writer = tokio::fs::File::create(&target_file).await.map_err(|e| e.to_string())?;

    let mut buffer = vec![0u8; 8 * 1024 * 1024];
    let mut transferred: u64 = 0;
    let start_time = std::time::Instant::now();

    use tokio::io::{AsyncReadExt, AsyncWriteExt};

    loop {
        let n = reader.read(&mut buffer).await.map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        writer.write_all(&buffer[..n]).await.map_err(|e| e.to_string())?;
        transferred += n as u64;

        let elapsed = start_time.elapsed().as_secs_f64();
        let speed = if elapsed > 0.1 {
            (transferred as f64 / (1024.0 * 1024.0)) / elapsed
        } else {
            0.0
        };
        let pct = if total_bytes > 0 {
            ((transferred as f64 / total_bytes as f64) * 100.0) as u8
        } else {
            0
        };

        let _ = app.emit(
            "multiboot-progress",
            MultiBootProgress {
                stage: "Copying ISO".into(),
                percent: pct,
                speed_mbps: (speed * 10.0).round() / 10.0,
                message: format!(
                    "Transferring {}: {} MB / {} MB ({:.1} MB/s)",
                    fname,
                    transferred / (1024 * 1024),
                    total_bytes / (1024 * 1024),
                    speed
                ),
            },
        );
    }

    writer.flush().await.map_err(|e| e.to_string())?;

    // Stage fallback unattended configs only when missing (custom user credentials overwrite these in usb_installer mode)
    let fname_lower = fname.to_lowercase();
    if fname_lower.contains("win") && !root.join("autounattend.xml").exists() {
        let xml = crate::unattended::generate_autounattend_xml("oswitch", "oswitch123", "oswitch-workstation");
        let _ = std::fs::write(root.join("autounattend.xml"), xml);
    } else if (fname_lower.contains("fedora")
        || fname_lower.contains("rhel")
        || fname_lower.contains("centos")
        || fname_lower.contains("rocky")
        || fname_lower.contains("alma")
        || fname_lower.contains("nobara")
        || fname_lower.contains("oracle"))
        && !root.join("ks.cfg").exists()
    {
        let ks = crate::unattended::generate_kickstart_cfg("oswitch", "oswitch123", "oswitch-workstation");
        let _ = std::fs::write(root.join("ks.cfg"), ks);
    } else if (fname_lower.contains("ubuntu") || fname_lower.contains("mint") || fname_lower.contains("pop"))
        && !root.join("nocloud").join("user-data").exists()
    {
        let nocloud_dir = root.join("nocloud");
        let _ = std::fs::create_dir_all(&nocloud_dir);
        let user_data = crate::unattended::generate_cloud_init_user_data("oswitch", "oswitch123", "oswitch-workstation");
        let meta_data = crate::unattended::generate_cloud_init_meta_data("oswitch-workstation");
        let _ = std::fs::write(nocloud_dir.join("user-data"), user_data);
        let _ = std::fs::write(nocloud_dir.join("meta-data"), meta_data);
    }

    // Refresh Ventoy & GRUB configs
    let status = get_multiboot_usb_status(drive_letter.clone()).await?;
    sync_usb_boot_configs(&root, &status.isos)?;

    let _ = app.emit(
        "multiboot-progress",
        MultiBootProgress {
            stage: "Complete".into(),
            percent: 100,
            speed_mbps: 0.0,
            message: format!("Successfully installed {} onto Multi-Boot USB! Boot menu updated.", fname),
        },
    );

    Ok(format!("Successfully deployed {} to Multi-Boot USB drive.", fname))
}

/// Deletes a specific ISO from the USB drive and auto-regenerates Ventoy & GRUB bootloader menus
#[tauri::command]
pub async fn remove_iso_from_multiboot_usb(
    iso_filename: String,
    drive_letter: String,
) -> Result<String, String> {
    let root = resolve_usb_root(&drive_letter);
    let target_in_dir = root.join("oswitch_isos").join(&iso_filename);
    let target_in_root = root.join(&iso_filename);

    if target_in_dir.exists() {
        std::fs::remove_file(&target_in_dir).map_err(|e| format!("Failed to delete ISO: {}", e))?;
    } else if target_in_root.exists() {
        std::fs::remove_file(&target_in_root).map_err(|e| format!("Failed to delete ISO: {}", e))?;
    }

    let status = get_multiboot_usb_status(drive_letter.clone()).await?;
    sync_usb_boot_configs(&root, &status.isos)?;

    Ok(format!("Removed {} from Multi-Boot USB. Boot menu updated.", iso_filename))
}
