#[cfg(test)]
mod tests {
    use super::*;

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
        let xml = unattended::generate_autounattend_xml("subba", "pass123", "oswitch-box");
        assert!(xml.contains("subba"));
        assert!(xml.contains("oswitch-box"));
    }
}
