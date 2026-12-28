use crate::{engine, multiboot_usb, unattended};

#[test]
fn test_regex_guard_blocks_destructive_commands() {
    assert!(engine::validate_command_safety("echo hello").is_ok());
    assert!(engine::validate_command_safety("systeminfo").is_ok());
    assert!(engine::validate_command_safety("format C:").is_err());
    assert!(engine::validate_command_safety("rm -rf /").is_err());
    assert!(engine::validate_command_safety("diskpart /s wipe.txt").is_err());
}

#[test]
fn test_multiboot_distro_detection_and_uefi_grub() {
    let (name, _glyph) = multiboot_usb::detect_distro_meta("ubuntu-24.04.1-desktop-amd64.iso");
    assert!(name.contains("Ubuntu"));

    let isos = vec![
        multiboot_usb::UsbIsoItem {
            file_name: "netboot.xyz.iso".into(),
            path: "E:\\oswitch_isos\\netboot.xyz.iso".into(),
            size_mb: 2,
            detected_distro: "netboot.xyz Universal Cloud OS".into(),
            glyph: "🌐".into(),
        },
        multiboot_usb::UsbIsoItem {
            file_name: "ubuntu-24.04.iso".into(),
            path: "E:\\oswitch_isos\\ubuntu-24.04.iso".into(),
            size_mb: 5800,
            detected_distro: "Ubuntu Linux".into(),
            glyph: "🟠".into(),
        },
    ];

    let cfg = multiboot_usb::generate_grub_config(&isos);
    assert!(cfg.contains("insmod part_gpt"));
    assert!(cfg.contains("insmod exfat"));
    assert!(!cfg.contains("linux16"), "UEFI GRUB config must not emit 16-bit BIOS linux16");
    assert!(cfg.contains("\"$isofile\""));
}

#[test]
fn test_unattended_autounattend_generation() {
    let xml = unattended::generate_autounattend_xml("subba&test", "pass<123>", "oswitch-box");
    assert!(xml.contains("subba&amp;test"));
    assert!(xml.contains("pass&lt;123&gt;"));
    assert!(xml.contains("oswitch-box"));
}

#[test]
fn test_cidata_iso_ecma119_and_joliet_structure() {
    let tmp = std::env::temp_dir().join("oswitch_unit_cidata_test");
    let _ = std::fs::remove_dir_all(&tmp);
    std::fs::create_dir_all(&tmp).unwrap();

    let user_data_path = unattended::stage_unattended_media(&tmp, "ubuntu", "subba", "pass'123", "oswitch-vm")
        .expect("stage_unattended_media must succeed");
    assert!(user_data_path.exists());

    let iso_path = tmp.join("cidata.iso");
    assert!(iso_path.exists(), "cidata.iso must be generated");

    if let Ok(export_path) = std::env::var("OSWITCH_CIDATA_OUT") {
        let _ = std::fs::copy(&iso_path, export_path);
    }

    let bytes = std::fs::read(&iso_path).unwrap();
    assert!(bytes.len() >= 26 * 2048);
    // Sector 16: ECMA-119 PVD signature & volume ID
    assert_eq!(&bytes[16 * 2048 + 1..16 * 2048 + 6], b"CD001");
    assert_eq!(&bytes[16 * 2048 + 40..16 * 2048 + 46], b"CIDATA");
    // Sector 17: Joliet SVD signature & UCS-2 Level 3 escape sequence (%/E)
    assert_eq!(bytes[17 * 2048], 2);
    assert_eq!(&bytes[17 * 2048 + 1..17 * 2048 + 6], b"CD001");
    assert_eq!(&bytes[17 * 2048 + 88..17 * 2048 + 91], b"%/E");

    let _ = std::fs::remove_dir_all(&tmp);
}

#[test]
fn test_baremetal_grub_cfg_honors_frugal_and_quotes_nocloud() {
    let custom = engine::generate_baremetal_grub_cfg(
        "pop",
        "Pop!_OS",
        "pop.iso",
        40,
        "subba",
        "oswitch-pc",
        Some("/casper/vmlinuz.efi"),
        Some("/casper/initrd.gz"),
        Some("boot=casper iso-scan/filename=__ISO_PATH__ ds=nocloud;s=/OSwitch/nocloud/"),
    );
    assert!(custom.contains("linux (loop)/casper/vmlinuz.efi"));
    assert!(custom.contains("initrd (loop)/casper/initrd.gz"));
    assert!(custom.contains("iso-scan/filename=/OSwitch/pop.iso"));
    assert!(custom.contains("\"ds=nocloud;s=/OSwitch/nocloud/\""));
    assert!(!custom.contains("hd:LABEL=OSWITCH"));

    let fedora = engine::generate_baremetal_grub_cfg(
        "fedora",
        "Fedora 43",
        "fedora.iso",
        40,
        "subba",
        "oswitch-pc",
        None,
        None,
        None,
    );
    assert!(fedora.contains("/images/pxeboot/vmlinuz"));
    assert!(!fedora.contains("hd:LABEL=OSWITCH"));
}

#[test]
fn test_verify_image_magic_bytes_accepts_iso_archives_and_rejects_html() {
    let mut iso = vec![0u8; 0x8010];
    iso[0x8001..0x8006].copy_from_slice(b"CD001");
    assert_eq!(engine::verify_image_magic_bytes(&iso), Ok("iso9660"));

    let mut mbr = vec![0u8; 512];
    mbr[510] = 0x55;
    mbr[511] = 0xaa;
    assert_eq!(engine::verify_image_magic_bytes(&mbr), Ok("mbr_boot_image"));

    assert_eq!(engine::verify_image_magic_bytes(b"\x1f\x8b\x08\x00"), Ok("gzip"));
    assert_eq!(engine::verify_image_magic_bytes(b"BZh91AY"), Ok("bzip2"));
    assert_eq!(engine::verify_image_magic_bytes(b"PK\x03\x04test"), Ok("zip"));
    assert_eq!(engine::verify_image_magic_bytes(b"<!DOCTYPE html><html>err"), Err("html_error_page"));
    assert_eq!(engine::verify_image_magic_bytes(b"  <html><body>404</body>"), Err("html_error_page"));
    assert_eq!(engine::verify_image_magic_bytes(b"12"), Err("file_too_small"));
    assert_eq!(engine::verify_image_magic_bytes(b"QFI\xfb\x00\x00\x00\x03"), Ok("qcow2"));
}

#[test]
fn test_cloud_image_detection_and_zero_click_cidata() {
    assert!(engine::is_cloud_image_url("https://geo.mirror.pkgbuild.com/images/latest/Arch-Linux-x86_64-cloudimg.qcow2"));
    assert!(engine::is_cloud_image_url("https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img"));
    assert!(!engine::is_cloud_image_url("https://geo.mirror.pkgbuild.com/iso/latest/archlinux-x86_64.iso"));

    let tmp = std::env::temp_dir().join("oswitch_unit_zero_click_cidata");
    let _ = std::fs::remove_dir_all(&tmp);
    std::fs::create_dir_all(&tmp).unwrap();

    let iso_path = unattended::stage_cloud_image_cidata(&tmp, "subba", "pass'123", "oswitch-cloud")
        .expect("stage_cloud_image_cidata must succeed");
    assert!(iso_path.exists());

    let user_data = std::fs::read_to_string(tmp.join("unattended_cidata").join("user-data")).unwrap();
    assert!(user_data.starts_with("#cloud-config"));
    assert!(!user_data.contains("autoinstall:"));
    assert!(user_data.contains("OSWITCH_ZERO_CLICK_READY"));
    assert!(user_data.contains("resize_rootfs: true"));
    assert!(user_data.contains("ssh_pwauth: true"));

    let bytes = std::fs::read(&iso_path).unwrap();
    assert_eq!(&bytes[16 * 2048 + 40..16 * 2048 + 46], b"CIDATA");
    let _ = std::fs::remove_dir_all(&tmp);
}

#[test]
fn test_ventoy_config_wires_multi_os_auto_install_and_omits_arch() {
    let tmp = std::env::temp_dir().join("oswitch_unit_ventoy_cfg");
    let _ = std::fs::remove_dir_all(&tmp);
    std::fs::create_dir_all(tmp.join("nocloud")).unwrap();
    std::fs::write(tmp.join("autounattend.xml"), "<unattend/>").unwrap();
    std::fs::write(tmp.join("ks.cfg"), "#version=RHEL9").unwrap();
    std::fs::write(tmp.join("preseed.cfg"), "d-i").unwrap();
    std::fs::write(tmp.join("nocloud").join("user-data"), "#cloud-config").unwrap();

    let isos = vec![
        multiboot_usb::UsbIsoItem { file_name: "Win11_x64.iso".into(), path: "".into(), size_mb: 6000, detected_distro: "Windows".into(), glyph: "🪟".into() },
        multiboot_usb::UsbIsoItem { file_name: "Fedora-Server-43.iso".into(), path: "".into(), size_mb: 3200, detected_distro: "Fedora".into(), glyph: "🎩".into() },
        multiboot_usb::UsbIsoItem { file_name: "debian-12-netinst.iso".into(), path: "".into(), size_mb: 650, detected_distro: "Debian".into(), glyph: "🎯".into() },
        multiboot_usb::UsbIsoItem { file_name: "ubuntu-24.04-live-server.iso".into(), path: "".into(), size_mb: 2600, detected_distro: "Ubuntu".into(), glyph: "🟠".into() },
        multiboot_usb::UsbIsoItem { file_name: "archlinux-x86_64.iso".into(), path: "".into(), size_mb: 1100, detected_distro: "Arch".into(), glyph: "🏔️".into() },
    ];

    let cfg = multiboot_usb::build_ventoy_config_json(&tmp, &isos);
    let raw = cfg.to_string();
    assert!(raw.contains("/oswitch_isos"));
    assert!(!raw.contains("cn_windows_10"));
    assert!(!raw.contains("MX-19.1"));

    let rules = cfg["auto_install"].as_array().expect("auto_install must be array");
    assert_eq!(rules.len(), 4, "Windows, Fedora, Debian, Ubuntu must be wired; Arch must stay omitted");
    assert_eq!(rules[0]["template"][0], "/autounattend.xml");
    assert_eq!(rules[1]["template"][0], "/ks.cfg");
    assert_eq!(rules[2]["template"][0], "/preseed.cfg");
    assert_eq!(rules[3]["template"][0], "/nocloud/user-data");
    let _ = std::fs::remove_dir_all(&tmp);
}

#[test]
fn test_bios_boot_keys_vendor_mapping() {
    let hp = engine::map_vendor_to_bios_keys("Hewlett-Packard");
    assert_eq!(hp.vendor, "HP");
    assert!(hp.boot_menu_key.contains("F9"));
    assert!(hp.bios_setup_key.contains("F10"));

    let dell = engine::map_vendor_to_bios_keys("Dell Inc.");
    assert_eq!(dell.vendor, "Dell");
    assert!(dell.boot_menu_key.contains("F12"));

    let lenovo = engine::map_vendor_to_bios_keys("LENOVO");
    assert_eq!(lenovo.vendor, "Lenovo");
    assert!(lenovo.bios_setup_key.contains("F2"));

    let asus = engine::map_vendor_to_bios_keys("ASUSTeK COMPUTER INC.");
    assert_eq!(asus.vendor, "ASUS");
    assert!(asus.boot_menu_key.contains("Esc"));

    let generic = engine::map_vendor_to_bios_keys("");
    assert_eq!(generic.vendor, "Your PC");
    assert!(generic.boot_menu_key.contains("F12"));
}

#[test]
fn test_cloud_image_optional_xfce_desktop_gui_generation() {
    let ubuntu = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ub-box", "ubuntu", true);
    assert!(ubuntu.contains("xfce4"));
    assert!(ubuntu.contains("lightdm"));

    let arch = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "arch-box", "arch", true);
    assert!(arch.contains("pacman -Sy"));
    assert!(arch.contains("xfce4"));

    let fedora = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "fed-box", "fedora", true);
    assert!(fedora.contains("groupinstall"));

    let alpine = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "alp-box", "alpine", true);
    assert!(alpine.contains("setup-desktop xfce"));

    let cli = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "cli-box", "ubuntu", false);
    assert!(!cli.contains("xfce4"));

    let oracle = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ora-box", "oracle", true);
    assert!(oracle.contains("groupinstall"));

    let suse = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "suse-box", "opensuse-leap", true);
    assert!(suse.contains("zypper -n install -t pattern xfce"));

    // Official Ubuntu flavors & Fedora spins auto-install their native desktop even with install_desktop=false
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ku-box", "kubuntu", false).contains("kubuntu-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "xu-box", "xubuntu", false).contains("xubuntu-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "lu-box", "lubuntu", false).contains("lubuntu-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ma-box", "ubuntu-mate", false).contains("ubuntu-mate-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "bu-box", "ubuntu-budgie", false).contains("ubuntu-budgie-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "st-box", "ubuntu-studio", false).contains("ubuntustudio-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ci-box", "ubuntu-cinnamon", false).contains("ubuntucinnamon-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "un-box", "ubuntu-unity", false).contains("ubuntu-unity-desktop"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "fk-box", "fedora-kde", false).contains("KDE Plasma Workspaces"));
    assert!(unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "fx-box", "fedora-xfce", false).contains("Xfce Desktop"));
}

#[test]
fn test_cloud_archive_classification_and_extended_urls() {
    assert_eq!(engine::classify_cloud_archive("kali-linux-2026.4-cloud-genericcloud-amd64.tar.xz"), engine::CloudArchiveKind::TarXz);
    assert_eq!(engine::classify_cloud_archive("mint-22-cinnamon.qcow2.tar.zst"), engine::CloudArchiveKind::TarZst);
    assert_eq!(engine::classify_cloud_archive("mint-22-cinnamon.qcow2.zst"), engine::CloudArchiveKind::ZstSingle);
    assert_eq!(engine::classify_cloud_archive("FreeBSD-14.4-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2.xz"), engine::CloudArchiveKind::XzSingle);
    assert_eq!(engine::classify_cloud_archive("flatcar_production_qemu_image.img.bz2"), engine::CloudArchiveKind::Bz2Single);
    assert_eq!(engine::classify_cloud_archive("debian-12-genericcloud-amd64.qcow2"), engine::CloudArchiveKind::None);

    assert!(engine::is_cloud_image_url("https://kali.download/cloud-images/current/kali-linux-2026.4-cloud-genericcloud-amd64.tar.xz"));
    assert!(engine::is_cloud_image_url("https://pub-d77d2e3bb24c4dd2936a1853d8c91b9f.r2.dev/images/mint-22-cinnamon.qcow2.tar.zst"));
    assert!(engine::is_cloud_image_url("https://pub-d77d2e3bb24c4dd2936a1853d8c91b9f.r2.dev/images/mint-22-cinnamon.qcow2.zst"));
    assert!(engine::is_cloud_image_url("https://download.freebsd.org/releases/VM-IMAGES/14.4-RELEASE/amd64/Latest/FreeBSD-14.4-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2.xz"));
    assert!(engine::is_cloud_image_url("https://stable.release.flatcar-linux.net/amd64-usr/current/flatcar_production_qemu_image.img.bz2"));
}

#[test]
fn test_blackarch_strap_and_new_unattended_generators() {
    let ba_cli = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ba-box", "blackarch", false);
    assert!(ba_cli.contains("blackarch.org/strap.sh"));
    assert!(!ba_cli.contains("xfce4"));

    let ba_gui = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ba-gui", "blackarch", true);
    assert!(ba_gui.contains("blackarch.org/strap.sh"));
    assert!(ba_gui.contains("xfce4"));

    let ga_kde = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ga-kde", "garuda", false);
    assert!(ga_kde.contains("chaotic-aur"));
    assert!(ga_kde.contains("plasma-desktop"));

    let ga_sway = unattended::generate_cloud_image_user_data_with_desktop("subba", "pass123", "ga-sway", "garuda-dragonfly", false);
    assert!(ga_sway.contains("cdn-mirror.chaotic.cx"));
    assert!(ga_sway.contains("sway"));

    let preseed = unattended::generate_preseed_cfg("subba", "pass123", "kali-box");
    assert!(preseed.contains("d-i passwd/username string subba"));
    assert!(preseed.contains("partman/confirm boolean false"), "preseed must not blindly wipe Disk 0");

    let autoyast = unattended::generate_autoyast_xml("subba", "pass&123", "suse-box");
    assert!(autoyast.contains("<username>subba</username>"));
    assert!(autoyast.contains("pass&amp;123"));

    let pve = unattended::generate_proxmox_answer_toml("pass\"123", "pve-node");
    assert!(pve.contains("fqdn = \"pve-node.local\""));
    assert!(pve.contains("disk_list = []"), "Proxmox template must not force Disk 0 wipe");

    let plan = engine::build_mode4_partition_plan(80, 3_000_000_000).unwrap();
    let stage = engine::build_mode4_stage_partitions_script(&plan, "C:\\OSwitch\\fedora.iso", "C:\\OSwitch\\unattended_cidata");
    assert!(stage.contains("Get-PartitionSupportedSize"));
    assert!(stage.contains("OSWITCHBOOT"));
    assert!(stage.contains("OSWITCHDATA"));
    assert!(stage.contains("FAT32"));
    assert!(stage.contains("exFAT"));
    assert!(stage.contains("Suspend-BitLocker"));
    assert!(!stage.contains("Clear-Disk"));
}

#[test]
fn test_mode4_partition_plan_respects_fat32_limit_and_min_size() {
    assert!(engine::build_mode4_partition_plan(20, 2_500_000_000).is_err(), "20 GB total must be rejected");
    let small = engine::build_mode4_partition_plan(30, 2_500_000_000).expect("30 GB Linux plan must succeed");
    assert_eq!(small.boot_gb, 1);
    assert_eq!(small.data_gb, 7);
    assert_eq!(small.os_free_gb, 22);
    assert!(!small.needs_data_partition);
    assert_eq!(small.boot_label, "OSWITCHBOOT");
    assert_eq!(small.data_label, "OSWITCHDATA");
    assert!(small.boot_label.len() <= 11, "FAT32 volume label max is 11 chars");
    assert!(small.data_label.len() <= 11, "exFAT/FAT32 volume label max is 11 chars");

    let large = engine::build_mode4_partition_plan(100, 5_500_000_000).expect("100 GB big ISO plan must succeed");
    assert_eq!(large.boot_gb, 1);
    assert_eq!(large.data_gb, 8);
    assert_eq!(large.os_free_gb, 91);
    assert!(large.needs_data_partition, "ISO > 3.8 GB must flag exFAT data partition");
}

#[test]
fn test_mode4_unattended_grub_bcd_and_cleanup_safety() {
    let plan = engine::build_mode4_partition_plan(60, 2_900_000_000).unwrap();

    let fed = engine::generate_baremetal_unattended_grub_cfg(
        "fedora", "Fedora 43", "fedora.iso", 60, "subba", "fed-box", &plan, None, None, None
    ).expect("fedora unattended grub must succeed");
    assert!(fed.contains("inst.ks=hd:LABEL=OSWITCHBOOT:/ks.cfg"));
    assert!(fed.contains("inst.stage2=hd:LABEL=OSWITCHDATA:/OSwitch/fedora.iso"));
    assert_eq!(fed.matches("set timeout=10").count(), 1, "must not duplicate GRUB header");
    assert!(fed.contains("menuentry \"OSwitch - Reboot to UEFI Firmware Setup\""));

    let ubu = engine::generate_baremetal_unattended_grub_cfg(
        "ubuntu", "Ubuntu 24.04", "ubuntu.iso", 60, "subba", "ub-box", &plan, None, None, None
    ).unwrap();
    assert!(ubu.contains("autoinstall \"ds=nocloud;s=/cdrom/nocloud/\""));
    assert_eq!(ubu.matches("set timeout=10").count(), 1);

    let kali = engine::generate_baremetal_unattended_grub_cfg(
        "kali", "Kali 2026.4", "kali.iso", 60, "subba", "kali-box", &plan, None, None, None
    ).unwrap();
    assert!(kali.contains("preseed/file=/cdrom/preseed.cfg"));
    assert!(kali.contains("search --no-floppy --file --set=root /OSwitch/kali.iso"), "Finding #9: must fall back to file search when OSWITCHDATA isn't staged");

    let suse = engine::generate_baremetal_unattended_grub_cfg(
        "opensuse", "openSUSE Tumbleweed", "opensuse.iso", 60, "subba", "suse-box", &plan, None, None, None
    ).unwrap();
    assert!(suse.contains("autoyast=device://disk/by-label/OSWITCHBOOT/autoinst.xml"));

    let arch = engine::generate_baremetal_unattended_grub_cfg(
        "arch", "Arch Linux", "arch.iso", 60, "subba", "arch-box", &plan, None, None, None
    ).unwrap();
    assert!(arch.contains("OSWITCH_ARCH_STEPS.txt"));
    assert!(!arch.contains("\"wipe\": true"));

    assert!(
        engine::generate_baremetal_unattended_grub_cfg(
            "win11", "Windows 11", "win11.iso", 60, "subba", "win-box", &plan, None, None, None
        ).is_err(),
        "Windows ISO must be rejected from Linux GRUB2 unattended loopback"
    );

    let bcd = engine::build_mode4_bcd_script("OSwitch - Subba's Test");
    assert!(bcd.contains("bootsequence $guid"));
    assert!(bcd.contains("displayorder $guid /addlast"));
    assert!(bcd.contains("Subba''s Test"), "must escape single quotes once");

    let cleanup = engine::build_mode4_cleanup_script();
    assert!(cleanup.contains("'OSWITCHBOOT'"));
    assert!(cleanup.contains("'OSWITCHDATA'"));
    assert!(cleanup.contains("DriveLetter -eq 'C'"));
    assert!(cleanup.contains("System"));
    assert!(cleanup.contains("Recovery"));
}

#[test]
fn test_arch_config_is_valid_json_and_never_forces_disk_wipe() {
    let (cfg_str, creds_str, checklist) = engine::build_arch_config_and_checklist("subba", "pass'123", "arch-pc", 120);
    let cfg: serde_json::Value = serde_json::from_str(&cfg_str).expect("Arch config must be valid JSON");
    let creds: serde_json::Value = serde_json::from_str(&creds_str).expect("Arch creds must be valid JSON");
    assert_eq!(cfg["hostname"], "arch-pc");
    assert_eq!(creds["!users"][0]["username"], "subba");
    assert!(!cfg_str.contains("\"wipe\": true"));
    assert!(checklist.contains("iwctl"));
    assert!(checklist.contains("120 GB"));
}

#[test]
fn test_mode4_netboot_specs_grub_and_wifi_vendor_classifier() {
    let kali = engine::resolve_mode4_netboot_spec("kali").expect("kali netboot spec required");
    assert!(kali.efi_url.contains("kali.download"));
    assert!(kali.linux_url.contains("netboot/debian-installer/amd64/linux"));
    assert!(kali.initrd_url.contains("netboot/debian-installer/amd64/initrd.gz"));
    assert!(engine::resolve_mode4_netboot_spec("debian").is_some());
    assert!(engine::resolve_mode4_netboot_spec("debian-13").is_some());
    assert!(engine::resolve_mode4_netboot_spec("win11").is_none());

    let cfg = engine::generate_baremetal_netboot_grub_cfg("Kali Linux 2026.4", true);
    assert!(cfg.contains("search --no-floppy --file --set=root /EFI/OSwitch/initrd.gz"));
    assert!(cfg.contains("preseed/file=/oswitch-preseed.cfg"));
    assert!(cfg.contains("Safe Manual Netboot Fallback"));
    assert!(cfg.contains("fwsetup"));

    assert_eq!(engine::classify_wifi_vendor("Realtek RTL8822CE 802.11ac PCIe Adapter"), "Realtek");
    assert_eq!(engine::classify_wifi_vendor("Intel(R) Wi-Fi 6 AX201"), "Intel");
    assert_eq!(engine::classify_wifi_vendor("MediaTek Wi-Fi 6 MT7921"), "MediaTek");
    assert_eq!(engine::classify_wifi_vendor(""), "Unknown");
}

#[test]
fn test_kali_preseed_real_hw_hardening_and_newc_cpio() {
    let pre = unattended::generate_preseed_cfg_for_os("kali", "raja", "secret123", "kali-hp");
    assert!(pre.contains("mirror/http/hostname string kali.download"));
    assert!(pre.contains("netcfg/link_wait_timeout string 10"));
    assert!(pre.contains("firmware-realtek"));
    assert!(pre.contains("firmware-iwlwifi"));
    assert!(pre.contains("partman/confirm boolean false"), "must never silently wipe Windows C:");
    assert!(pre.contains("passwd/username string raja"));
    assert!(pre.contains("rfkill unblock all"));

    let cpio = unattended::build_newc_cpio_archive("oswitch-preseed.cfg", pre.as_bytes());
    assert!(cpio.starts_with(b"070701"));
    assert_eq!(cpio.len() % 512, 0);
    let as_str = String::from_utf8_lossy(&cpio);
    assert!(as_str.contains("oswitch-preseed.cfg"));
    assert!(as_str.contains("TRAILER!!!"));
    assert!(as_str.contains("firmware-realtek"));
}
