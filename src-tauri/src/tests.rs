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
