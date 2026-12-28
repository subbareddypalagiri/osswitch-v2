use std::path::{Path, PathBuf};

fn escape_xml(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}

fn sanitize_shell_single(s: &str) -> String {
    s.replace('\'', "'\"'\"'")
}

/// Generates a Windows 10/11 Zero-Touch autounattend.xml
pub fn generate_autounattend_xml(username: &str, password: &str, hostname: &str) -> String {
    let raw_user = if username.trim().is_empty() { "oswitch" } else { username.trim() };
    let raw_pass = if password.trim().is_empty() { "oswitch123" } else { password.trim() };
    let raw_host = if hostname.trim().is_empty() { "oswitch-pc" } else { hostname.trim() };

    let user = escape_xml(raw_user);
    let pass = escape_xml(raw_pass);
    let host = escape_xml(&raw_host.chars().take(15).collect::<String>());

    format!(
r#"<?xml version="1.0" encoding="utf-8"?>
<unattend xmlns="urn:schemas-microsoft-com:unattend">
    <settings pass="windowsPE">
        <component name="Microsoft-Windows-International-Core-WinPE" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS">
            <SetupUILanguage>
                <UILanguage>en-US</UILanguage>
            </SetupUILanguage>
            <InputLocale>en-US</InputLocale>
            <SystemLocale>en-US</SystemLocale>
            <UILanguage>en-US</UILanguage>
            <UserLocale>en-US</UserLocale>
        </component>
        <component name="Microsoft-Windows-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS">
            <UserData>
                <AcceptEula>true</AcceptEula>
                <FullName>{user}</FullName>
                <Organization>OSwitch</Organization>
                <ProductKey>
                    <Key></Key>
                    <WillShowUI>Never</WillShowUI>
                </ProductKey>
            </UserData>
            <RunSynchronous>
                <RunSynchronousCommand wcm:action="add">
                    <Order>1</Order>
                    <Path>reg add HKLM\SYSTEM\Setup\LabConfig /v BypassTPMCheck /t REG_DWORD /d 1 /f</Path>
                </RunSynchronousCommand>
                <RunSynchronousCommand wcm:action="add">
                    <Order>2</Order>
                    <Path>reg add HKLM\SYSTEM\Setup\LabConfig /v BypassSecureBootCheck /t REG_DWORD /d 1 /f</Path>
                </RunSynchronousCommand>
                <RunSynchronousCommand wcm:action="add">
                    <Order>3</Order>
                    <Path>reg add HKLM\SYSTEM\Setup\LabConfig /v BypassRAMCheck /t REG_DWORD /d 1 /f</Path>
                </RunSynchronousCommand>
            </RunSynchronous>
        </component>
    </settings>
    <settings pass="specialize">
        <component name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS">
            <ComputerName>{host}</ComputerName>
            <TimeZone>UTC</TimeZone>
        </component>
    </settings>
    <settings pass="oobeSystem">
        <component name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS">
            <OOBE>
                <HideEULAPage>true</HideEULAPage>
                <HideOEMRegistrationScreen>true</HideOEMRegistrationScreen>
                <HideOnlineAccountScreens>true</HideOnlineAccountScreens>
                <HideWirelessSetupInOOBE>true</HideWirelessSetupInOOBE>
                <NetworkLocation>Home</NetworkLocation>
                <ProtectYourPC>3</ProtectYourPC>
                <SkipMachineOOBE>true</SkipMachineOOBE>
                <SkipUserOOBE>true</SkipUserOOBE>
            </OOBE>
            <UserAccounts>
                <LocalAccounts>
                    <LocalAccount wcm:action="add">
                        <Password>
                            <Value>{pass}</Value>
                            <PlainText>true</PlainText>
                        </Password>
                        <Description>OSwitch Primary Administrator</Description>
                        <DisplayName>{user}</DisplayName>
                        <Group>Administrators</Group>
                        <Name>{user}</Name>
                    </LocalAccount>
                </LocalAccounts>
            </UserAccounts>
            <AutoLogon>
                <Password>
                    <Value>{pass}</Value>
                    <PlainText>true</PlainText>
                </Password>
                <Enabled>true</Enabled>
                <LogonCount>999</LogonCount>
                <Username>{user}</Username>
            </AutoLogon>
            <FirstLogonCommands>
                <SynchronousCommand wcm:action="add">
                    <Order>1</Order>
                    <CommandLine>cmd /c "for %d in (D E F G H I J K) do if exist %d:\oswitch_dev.bat call %d:\oswitch_dev.bat"</CommandLine>
                    <Description>OSwitch Developer Environment Auto-Provisioner</Description>
                </SynchronousCommand>
            </FirstLogonCommands>
        </component>
    </settings>
</unattend>"#,
        user = user,
        pass = pass,
        host = host
    )
}

/// Generates Subiquity / Cloud-Init autoinstall user-data for Ubuntu/Debian
pub fn generate_cloud_init_user_data(username: &str, password: &str, hostname: &str) -> String {
    let user = if username.trim().is_empty() { "oswitch" } else { username.trim() };
    let pass = if password.trim().is_empty() { "oswitch123" } else { password.trim() };
    let host = if hostname.trim().is_empty() { "oswitch-workstation" } else { hostname.trim() };
    let safe_pass = sanitize_shell_single(pass);

    format!(
r#"#cloud-config
autoinstall:
  version: 1
  locale: en_US.UTF-8
  keyboard:
    layout: us
  identity:
    realname: {user}
    username: {user}
    hostname: {host}
  user-data:
    disable_root: false
    chpasswd:
      list: |
        {user}:{pass}
      expire: false
    users:
      - name: {user}
        groups: [sudo, adm, docker, wheel]
        shell: /bin/bash
        lock_passwd: false
        plain_text_passwd: "{pass}"
        sudo: ALL=(ALL) NOPASSWD:ALL
  ssh:
    install-server: true
    allow-pw: true
  storage:
    layout:
      name: direct
  packages:
    - curl
    - wget
    - git
    - build-essential
  late-commands:
    - curtin in-target --target=/target -- bash -c 'echo "{user}:{safe_pass}" | chpasswd'
    - curtin in-target --target=/target -- bash -c 'mkdir -p /mnt/cidata && mount -L CIDATA /mnt/cidata 2>/dev/null || true; if [ -f /mnt/cidata/oswitch_dev.sh ]; then cp /mnt/cidata/oswitch_dev.sh /home/{user}/oswitch_dev.sh && chmod +x /home/{user}/oswitch_dev.sh; fi; umount /mnt/cidata 2>/dev/null || true'
"#,
        user = user,
        pass = pass,
        safe_pass = safe_pass,
        host = host
    )
}

/// Generates top-level #cloud-config user-data for REAL pre-installed cloud images (.qcow2 / .img).
/// When `install_desktop` is true, appends distro-specific commands to install XFCE + LightDM GUI on first boot.
pub fn generate_cloud_image_user_data_with_desktop(
    username: &str,
    password: &str,
    hostname: &str,
    os_id: &str,
    install_desktop: bool,
) -> String {
    let user = if username.trim().is_empty() { "oswitch" } else { username.trim() };
    let pass = if password.trim().is_empty() { "oswitch123" } else { password.trim() };
    let host = if hostname.trim().is_empty() { "oswitch-node" } else { hostname.trim() };
    let safe_pass = sanitize_shell_single(pass);
    let lower_os = os_id.to_ascii_lowercase();

    // Official desktop flavors & Fedora spins automatically install their native desktop on first boot
    let (desktop_cmds, desktop_label) = match lower_os.as_str() {
        "kubuntu" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends kubuntu-desktop sddm && systemctl set-default graphical.target && systemctl enable --now sddm' || true
"#.to_string(),
            "Kubuntu KDE Plasma (Auto-GUI)",
        ),
        "xubuntu" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends xubuntu-desktop lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string(),
            "Xubuntu XFCE (Auto-GUI)",
        ),
        "lubuntu" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends lubuntu-desktop sddm && systemctl set-default graphical.target && systemctl enable --now sddm' || true
"#.to_string(),
            "Lubuntu LXQt (Auto-GUI)",
        ),
        "ubuntu-mate" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends ubuntu-mate-desktop lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string(),
            "Ubuntu MATE (Auto-GUI)",
        ),
        "ubuntu-budgie" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends ubuntu-budgie-desktop lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string(),
            "Ubuntu Budgie (Auto-GUI)",
        ),
        "ubuntu-studio" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends ubuntustudio-desktop sddm && systemctl set-default graphical.target && systemctl enable --now sddm' || true
"#.to_string(),
            "Ubuntu Studio (Auto-GUI)",
        ),
        "ubuntu-cinnamon" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends ubuntucinnamon-desktop lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string(),
            "Ubuntu Cinnamon (Auto-GUI)",
        ),
        "ubuntu-unity" => (
            r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends ubuntu-unity-desktop lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string(),
            "Ubuntu Unity (Auto-GUI)",
        ),
        "fedora-kde" => (
            r#"  - sh -c 'dnf -y groupinstall "KDE Plasma Workspaces" && dnf -y install sddm && systemctl set-default graphical.target && systemctl enable --now sddm' || true
"#.to_string(),
            "Fedora KDE Plasma (Auto-GUI)",
        ),
        "fedora-xfce" => (
            r#"  - sh -c 'dnf -y groupinstall "Xfce Desktop" && dnf -y install lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string(),
            "Fedora Xfce Spin (Auto-GUI)",
        ),
        "blackarch" => {
            let mut cmd = r#"  - sh -c 'curl -fsSL https://blackarch.org/strap.sh -o /tmp/strap.sh && chmod +x /tmp/strap.sh && sh /tmp/strap.sh && rm -f /tmp/strap.sh' || true
"#.to_string();
            if install_desktop {
                cmd.push_str(r#"  - sh -c 'pacman -Sy --noconfirm --needed xorg-server xfce4 xfce4-goodies lightdm lightdm-gtk-greeter && systemctl enable --now lightdm' || true
"#);
                (cmd, "BlackArch Strap + XFCE (Auto-GUI)")
            } else {
                (cmd, "BlackArch Repo Strap (CLI)")
            }
        }
        "garuda" => (
            r#"  - sh -c 'pacman-key --init && pacman-key --populate archlinux && pacman-key --recv-key 3056513887B78AEB --keyserver keyserver.ubuntu.com && pacman-key --lsign-key 3056513887B78AEB && pacman -U --noconfirm https://cdn-mirror.chaotic.cx/chaotic-aur/chaotic-keyring.pkg.tar.zst https://cdn-mirror.chaotic.cx/chaotic-aur/chaotic-mirrorlist.pkg.tar.zst && printf "\n[chaotic-aur]\nInclude = /etc/pacman.d/chaotic-mirrorlist\n" >> /etc/pacman.conf && pacman -Sy --noconfirm --needed xorg-server plasma-desktop konsole sddm && systemctl enable --now sddm' || true
"#.to_string(),
            "Arch + Chaotic-AUR + KDE (Garuda-Style Auto-GUI)",
        ),
        "garuda-dragonfly" => (
            r#"  - sh -c 'pacman-key --init && pacman-key --populate archlinux && pacman-key --recv-key 3056513887B78AEB --keyserver keyserver.ubuntu.com && pacman-key --lsign-key 3056513887B78AEB && pacman -U --noconfirm https://cdn-mirror.chaotic.cx/chaotic-aur/chaotic-keyring.pkg.tar.zst https://cdn-mirror.chaotic.cx/chaotic-aur/chaotic-mirrorlist.pkg.tar.zst && printf "\n[chaotic-aur]\nInclude = /etc/pacman.d/chaotic-mirrorlist\n" >> /etc/pacman.conf && pacman -Sy --noconfirm --needed sway waybar foot lightdm lightdm-gtk-greeter && systemctl enable --now lightdm' || true
"#.to_string(),
            "Arch + Chaotic-AUR + Sway (Garuda-Style Auto-GUI)",
        ),
        _ if install_desktop => {
            let cmd = if lower_os.contains("arch") {
                r#"  - sh -c 'pacman -Sy --noconfirm --needed xorg-server xfce4 xfce4-goodies lightdm lightdm-gtk-greeter && systemctl enable --now lightdm' || true
"#.to_string()
            } else if lower_os.contains("alpine") {
                r#"  - sh -c 'setup-desktop xfce && rc-update add lightdm default && rc-service lightdm start' || true
"#.to_string()
            } else if lower_os.contains("fedora") || lower_os.contains("rocky") || lower_os.contains("alma") || lower_os.contains("rhel") || lower_os.contains("centos") || lower_os.contains("oracle") {
                r#"  - sh -c 'dnf -y groupinstall "Xfce Desktop" && dnf -y install lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string()
            } else if lower_os.contains("opensuse") || lower_os.contains("suse") {
                r#"  - sh -c 'zypper -n install -t pattern xfce && zypper -n install lightdm && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string()
            } else {
                // Ubuntu / Debian cloud images
                r#"  - sh -c 'export DEBIAN_FRONTEND=noninteractive && apt-get update && apt-get install -y --no-install-recommends xfce4 xfce4-terminal lightdm dbus-x11 xserver-xorg && systemctl set-default graphical.target && systemctl enable --now lightdm' || true
"#.to_string()
            };
            (cmd, "XFCE Auto-GUI")
        }
        _ => (String::new(), "Fast CLI"),
    };

    format!(
r#"#cloud-config
hostname: {host}
manage_etc_hosts: true
disable_root: false
ssh_pwauth: true
growpart:
  mode: auto
  devices: ['/']
  ignore_growroot_disabled: false
resize_rootfs: true
chpasswd:
  list: |
    {user}:{pass}
  expire: false
users:
  - name: {user}
    gecos: OSwitch User
    groups: [sudo, adm, wheel]
    shell: /bin/sh
    lock_passwd: false
    plain_text_passwd: "{pass}"
    sudo: ALL=(ALL) NOPASSWD:ALL
write_files:
  - path: /etc/motd
    content: |
      ====================================================
       OSWITCH_ZERO_CLICK_READY
       User: {user} | Host: {host} | Desktop: {desktop_label}
       Provisioned automatically with 0 installer clicks.
      ====================================================
runcmd:
  - echo 'OSWITCH_ZERO_CLICK_READY user={user} host={host}' > /dev/console || true
  - echo 'OSWITCH_ZERO_CLICK_READY user={user} host={host}' > /dev/ttyS0 || true
  - echo 'OSWITCH_ZERO_CLICK_READY user={user} host={host}' > /etc/oswitch-ready || true
  - sh -c 'echo "{user}:{safe_pass}" | chpasswd' || true
  - sh -c 'mkdir -p /mnt/cidata && mount -L CIDATA /mnt/cidata 2>/dev/null || mount /dev/sr0 /mnt/cidata 2>/dev/null || true; if [ -f /mnt/cidata/oswitch_dev.sh ]; then cp /mnt/cidata/oswitch_dev.sh /home/{user}/oswitch_dev.sh 2>/dev/null && chmod +x /home/{user}/oswitch_dev.sh; fi; umount /mnt/cidata 2>/dev/null || true'
{desktop_cmds}"#,
        user = user,
        pass = pass,
        safe_pass = safe_pass,
        host = host,
        desktop_label = desktop_label,
        desktop_cmds = desktop_cmds
    )
}

/// Generates top-level #cloud-config user-data for REAL pre-installed cloud images (.qcow2 / .img).
/// Unlike Ubuntu Subiquity's `autoinstall:` wrapper, cloud images natively consume top-level keys.
pub fn generate_cloud_image_user_data(username: &str, password: &str, hostname: &str) -> String {
    generate_cloud_image_user_data_with_desktop(username, password, hostname, "linux", false)
}

/// Generates Cloud-Init meta-data
pub fn generate_cloud_init_meta_data(hostname: &str) -> String {
    let host = if hostname.trim().is_empty() { "oswitch-workstation" } else { hostname.trim() };
    format!("instance-id: oswitch-auto-01\nlocal-hostname: {}\n", host)
}

/// Generates Red Hat / Fedora Kickstart ks.cfg
pub fn generate_kickstart_cfg(username: &str, password: &str, hostname: &str) -> String {
    let user = if username.trim().is_empty() { "oswitch" } else { username.trim() };
    let pass = if password.trim().is_empty() { "oswitch123" } else { password.trim() };
    let host = if hostname.trim().is_empty() { "oswitch-workstation" } else { hostname.trim() };
    let safe_pass = sanitize_shell_single(pass);

    format!(
r#"#version=RHEL9
lang en_US.UTF-8
keyboard --vckeymap=us --xlayouts='us'
timezone UTC --utc
network --bootproto=dhcp --hostname={host} --activate
rootpw --plaintext {pass}
user --groups=wheel --name={user} --password={pass} --plaintext --gecos="{user}"
graphical
firstboot --disable
selinux --enforcing
firewall --enabled --service=ssh
clearpart --none --initlabel
autopart
reboot

%packages
@^graphical-server-environment
git
curl
wget
%end

%post
echo '{user} ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/99-oswitch
chmod 0440 /etc/sudoers.d/99-oswitch
mkdir -p /mnt/cidata && mount -L CIDATA /mnt/cidata 2>/dev/null || true
if [ -f /mnt/cidata/oswitch_dev.sh ]; then cp /mnt/cidata/oswitch_dev.sh /home/{user}/oswitch_dev.sh && chmod +x /home/{user}/oswitch_dev.sh; fi
umount /mnt/cidata 2>/dev/null || true
echo "Bootstrap staged for {safe_pass}" > /dev/null
%end
"#,
        user = user,
        pass = pass,
        safe_pass = safe_pass,
        host = host
    )
}

fn put_u16_both(buf: &mut [u8], val: u16) {
    buf[0..2].copy_from_slice(&val.to_le_bytes());
    buf[2..4].copy_from_slice(&val.to_be_bytes());
}

fn put_u32_both(buf: &mut [u8], val: u32) {
    buf[0..4].copy_from_slice(&val.to_le_bytes());
    buf[4..8].copy_from_slice(&val.to_be_bytes());
}

fn encode_utf16be(s: &str) -> Vec<u8> {
    let mut out = Vec::with_capacity(s.len() * 2);
    for u in s.encode_utf16() {
        out.extend_from_slice(&u.to_be_bytes());
    }
    out
}

fn sanitize_iso9660_level1(name: &str) -> String {
    let upper = name.to_uppercase();
    let (stem, ext) = match upper.rsplit_once('.') {
        Some((s, e)) => (s, e),
        None => (upper.as_str(), ""),
    };
    let clean_stem: String = stem.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '_').take(8).collect();
    let clean_ext: String = ext.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '_').take(3).collect();
    if clean_ext.is_empty() {
        format!("{};1", clean_stem)
    } else {
        format!("{}.{};1", clean_stem, clean_ext)
    }
}

/// Generates a safe Debian / Kali / Devuan / Parrot d-i preseed configuration.
/// Does NOT force automatic whole-disk overwrite so dual-boot users confirm target free space safely.
/// Includes real-hardware fixes discovered on HP 15-dy5xxx:
/// - Fast CDN mirror (`kali.download`) for Kali
/// - 10s DHCP link timeout (helps USB tethering / mobile hotspots)
/// - Non-free Wi-Fi firmware (`firmware-realtek`, `firmware-iwlwifi`) + `rfkill unblock all`
pub fn generate_preseed_cfg_for_os(os_id: &str, username: &str, password: &str, hostname: &str) -> String {
    let user = if username.trim().is_empty() { "oswitch" } else { username.trim() };
    let pass = if password.trim().is_empty() { "oswitch123" } else { password.trim() };
    let host = if hostname.trim().is_empty() { "oswitch-node" } else { hostname.trim() };
    let lower_os = os_id.to_ascii_lowercase();
    let mirror_block = if lower_os.contains("kali") {
        "d-i mirror/country string manual\n\
d-i mirror/http/hostname string kali.download\n\
d-i mirror/http/directory string /kali\n\
d-i mirror/http/proxy string\n"
    } else if lower_os.contains("debian") {
        "d-i mirror/country string manual\n\
d-i mirror/http/hostname string deb.debian.org\n\
d-i mirror/http/directory string /debian\n\
d-i mirror/http/proxy string\n"
    } else {
        ""
    };
    format!(
r#"# OSwitch Universal Debian/Kali/Devuan Preseed (Safe Dual-Boot • Real-HW Hardened)
d-i debian-installer/locale string en_US.UTF-8
d-i keyboard-configuration/xkb-keymap select us
d-i netcfg/choose_interface select auto
d-i netcfg/link_wait_timeout string 10
d-i netcfg/get_hostname string {host}
d-i netcfg/get_domain string
{mirror_block}d-i passwd/root-login boolean false
d-i passwd/user-fullname string {user}
d-i passwd/username string {user}
d-i passwd/user-password password {pass}
d-i passwd/user-password-again password {pass}
d-i clock-setup/utc boolean true
d-i time/zone string UTC
# Auto-install common laptop Wi-Fi firmware so wireless works on 1st boot
d-i pkgsel/include string firmware-linux-nonfree firmware-realtek firmware-iwlwifi network-manager
# Safety: let user confirm target free space rather than silently wiping Windows C:
d-i partman-auto/method string regular
d-i partman/confirm boolean false
d-i grub-installer/only_debian boolean true
d-i preseed/late_command string in-target systemctl enable NetworkManager || true; in-target rfkill unblock all || true
d-i finish-install/reboot_in_progress note
"#,
        user = user,
        pass = pass,
        host = host,
        mirror_block = mirror_block
    )
}

pub fn generate_preseed_cfg(username: &str, password: &str, hostname: &str) -> String {
    generate_preseed_cfg_for_os("debian", username, password, hostname)
}

/// Builds a pure-Rust SVR4 `newc` (`070701`) CPIO archive containing a single file at root level.
/// Used to inject `oswitch-preseed.cfg` directly into `netboot` `initrd.gz` without external tools.
pub fn build_newc_cpio_archive(filename: &str, data: &[u8]) -> Vec<u8> {
    let clean_name = filename.trim_start_matches('/').trim_start_matches("./");
    let mut out = Vec::with_capacity(256 + data.len());

    let push_entry = |buf: &mut Vec<u8>, name: &str, content: &[u8], ino: u32, mode: u32| {
        let namesize = name.len() + 1;
        let header = format!(
            "070701{:08x}{:08x}00000000000000000000000100000000{:08x}00000000000000000000000000000000{:08x}00000000",
            ino, mode, content.len(), namesize
        );
        debug_assert_eq!(header.len(), 110);
        buf.extend_from_slice(header.as_bytes());
        buf.extend_from_slice(name.as_bytes());
        buf.push(0);
        while buf.len() % 4 != 0 {
            buf.push(0);
        }
        buf.extend_from_slice(content);
        while buf.len() % 4 != 0 {
            buf.push(0);
        }
    };

    push_entry(&mut out, clean_name, data, 1, 0o100644);
    push_entry(&mut out, "TRAILER!!!", &[], 0, 0);
    while out.len() % 512 != 0 {
        out.push(0);
    }
    out
}

/// Generates an openSUSE Tumbleweed / Leap AutoYaST profile (staged as `autoinst.xml`).
pub fn generate_autoyast_xml(username: &str, password: &str, hostname: &str) -> String {
    let user = if username.trim().is_empty() { "oswitch" } else { username.trim() };
    let pass = if password.trim().is_empty() { "oswitch123" } else { password.trim() };
    let host = if hostname.trim().is_empty() { "oswitch-suse" } else { hostname.trim() };
    let esc = |s: &str| s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;");
    format!(
r#"<?xml version="1.0"?>
<!DOCTYPE profile>
<profile xmlns="http://www.suse.com/1.0/yast2ns" xmlns:config="http://www.suse.com/1.0/configns">
  <general>
    <mode><confirm config:type="boolean">true</confirm></mode>
  </general>
  <language><language>en_US</language></language>
  <timezone><hwclock>UTC</hwclock><timezone>UTC</timezone></timezone>
  <networking>
    <dns><hostname>{host}</hostname></dns>
  </networking>
  <users config:type="list">
    <user>
      <username>{user}</username>
      <user_password>{pass}</user_password>
      <encrypted config:type="boolean">false</encrypted>
      <shell>/bin/bash</shell>
    </user>
  </users>
</profile>
"#,
        user = esc(user),
        pass = esc(pass),
        host = esc(host)
    )
}

/// Generates a Proxmox VE / PBS automated installer `answer.toml` template.
pub fn generate_proxmox_answer_toml(password: &str, hostname: &str) -> String {
    let pass = if password.trim().is_empty() { "oswitch123" } else { password.trim() };
    let host = if hostname.trim().is_empty() { "oswitch-pve" } else { hostname.trim() };
    let safe_pass = pass.replace('\\', "\\\\").replace('"', "\\\"");
    format!(
r#"[global]
keyboard = "en-us"
country = "us"
fqdn = "{host}.local"
mailto = "admin@oswitch.local"
timezone = "UTC"
root_password = "{pass}"

[network]
source = "from-dhcp"

[disk-setup]
filesystem = "ext4"
# Safety: select target disk explicitly before unattended Proxmox bare-metal installs
disk_list = []
"#,
        host = host,
        pass = safe_pass
    )
}

/// Generates an ECMA-119 + Joliet compliant ISO-9660 volume labeled CIDATA containing cloud-init & unattended answer files.
/// Layout:
///   0..15  System Area
///   16     Primary Volume Descriptor (Level-1 8.3 uppercase, Type L @19, Type M @20, Root @21)
///   17     Joliet Supplemental Volume Descriptor (UTF-16BE mixed-case long names, Type L @22, Type M @23, Root @24)
///   18     Volume Descriptor Set Terminator
///   19     PVD Type L Path Table (LE)
///   20     PVD Type M Path Table (BE)
///   21     PVD Root Directory
///   22     Joliet Type L Path Table (LE)
///   23     Joliet Type M Path Table (BE)
///   24     Joliet Root Directory
///   25+    File Contents
pub fn generate_cidata_iso(target_path: &Path, files: &[(&str, &[u8])]) -> Result<(), String> {
    const SECTOR_SIZE: usize = 2048;

    let mut file_sectors = Vec::new();
    let mut current_sector = 25u32;
    for (_name, data) in files {
        let sectors_needed = ((data.len() + SECTOR_SIZE - 1) / SECTOR_SIZE).max(1) as u32;
        file_sectors.push((current_sector, sectors_needed));
        current_sector += sectors_needed;
    }
    let total_sectors = current_sector;
    let mut iso = vec![0u8; total_sectors as usize * SECTOR_SIZE];

    // Sector 16: Primary Volume Descriptor
    {
        let pvd = &mut iso[16 * SECTOR_SIZE..17 * SECTOR_SIZE];
        pvd[0] = 0x01;
        pvd[1..6].copy_from_slice(b"CD001");
        pvd[6] = 0x01;
        pvd[8..40].copy_from_slice(b"OSWITCH                         ");
        pvd[40..72].copy_from_slice(b"CIDATA                          ");
        put_u32_both(&mut pvd[80..88], total_sectors);
        put_u16_both(&mut pvd[120..124], 1);
        put_u16_both(&mut pvd[124..128], 1);
        put_u16_both(&mut pvd[128..132], SECTOR_SIZE as u16);
        put_u32_both(&mut pvd[132..140], 10);
        pvd[140..144].copy_from_slice(&19u32.to_le_bytes()); // Type L
        pvd[148..152].copy_from_slice(&20u32.to_be_bytes()); // Type M
        pvd[156] = 34;
        put_u32_both(&mut pvd[158..166], 21);
        put_u32_both(&mut pvd[166..174], SECTOR_SIZE as u32);
        pvd[174..181].copy_from_slice(&[126, 12, 17, 12, 0, 0, 0]);
        pvd[181] = 0x02;
        put_u16_both(&mut pvd[184..188], 1);
        pvd[188] = 1;
        pvd[189] = 0;
        pvd[813..830].copy_from_slice(b"2026121700000000\0");
        pvd[830..847].copy_from_slice(b"2026121700000000\0");
        pvd[847..864].copy_from_slice(b"0000000000000000\0");
        pvd[864..881].copy_from_slice(b"2026121700000000\0");
        pvd[881] = 0x01;
    }

    // Sector 17: Joliet Supplemental Volume Descriptor (Level 3 UCS-2 / UTF-16BE)
    {
        let svd = &mut iso[17 * SECTOR_SIZE..18 * SECTOR_SIZE];
        svd[0] = 0x02;
        svd[1..6].copy_from_slice(b"CD001");
        svd[6] = 0x01;
        let sys_u16 = encode_utf16be("OSWITCH         ");
        svd[8..40].copy_from_slice(&sys_u16[..32]);
        let vol_u16 = encode_utf16be("CIDATA          ");
        svd[40..72].copy_from_slice(&vol_u16[..32]);
        put_u32_both(&mut svd[80..88], total_sectors);
        svd[88..91].copy_from_slice(&[0x25, 0x2F, 0x45]); // Joliet UCS-2 Level 3 (% / E)
        put_u16_both(&mut svd[120..124], 1);
        put_u16_both(&mut svd[124..128], 1);
        put_u16_both(&mut svd[128..132], SECTOR_SIZE as u16);
        put_u32_both(&mut svd[132..140], 10);
        svd[140..144].copy_from_slice(&22u32.to_le_bytes()); // Joliet Type L
        svd[148..152].copy_from_slice(&23u32.to_be_bytes()); // Joliet Type M
        svd[156] = 34;
        put_u32_both(&mut svd[158..166], 24);
        put_u32_both(&mut svd[166..174], SECTOR_SIZE as u32);
        svd[174..181].copy_from_slice(&[126, 12, 17, 12, 0, 0, 0]);
        svd[181] = 0x02;
        put_u16_both(&mut svd[184..188], 1);
        svd[188] = 1;
        svd[189] = 0;
        svd[881] = 0x01;
    }

    // Sector 18: Volume Descriptor Set Terminator
    {
        let term = &mut iso[18 * SECTOR_SIZE..19 * SECTOR_SIZE];
        term[0] = 0xFF;
        term[1..6].copy_from_slice(b"CD001");
        term[6] = 0x01;
    }

    // Sector 19 & 20: PVD Path Tables (LE & BE pointing to Root Sector 21)
    {
        let pt_l = &mut iso[19 * SECTOR_SIZE..20 * SECTOR_SIZE];
        pt_l[0] = 1;
        pt_l[2..6].copy_from_slice(&21u32.to_le_bytes());
        pt_l[6..8].copy_from_slice(&1u16.to_le_bytes());

        let pt_m = &mut iso[20 * SECTOR_SIZE..21 * SECTOR_SIZE];
        pt_m[0] = 1;
        pt_m[2..6].copy_from_slice(&21u32.to_be_bytes());
        pt_m[6..8].copy_from_slice(&1u16.to_be_bytes());
    }

    // Sector 21: PVD Root Directory (8.3 ISO-9660 compliant uppercase entries)
    {
        let root = &mut iso[21 * SECTOR_SIZE..22 * SECTOR_SIZE];
        let mut offset = 0;
        for (dot_flag, id_byte) in [(0u8, 0u8), (0u8, 1u8)] {
            let _ = dot_flag;
            root[offset] = 34;
            put_u32_both(&mut root[offset + 2..offset + 10], 21);
            put_u32_both(&mut root[offset + 10..offset + 18], SECTOR_SIZE as u32);
            root[offset + 18..offset + 25].copy_from_slice(&[126, 12, 17, 12, 0, 0, 0]);
            root[offset + 25] = 0x02;
            put_u16_both(&mut root[offset + 28..offset + 32], 1);
            root[offset + 32] = 1;
            root[offset + 33] = id_byte;
            offset += 34;
        }

        let mut seen_83 = std::collections::HashSet::new();
        for (i, (name, data)) in files.iter().enumerate() {
            let iso_name = sanitize_iso9660_level1(name);
            if !seen_83.insert(iso_name.clone()) {
                continue;
            }
            let (file_sec, _) = file_sectors[i];
            let name_bytes = iso_name.as_bytes();
            let name_len = name_bytes.len();
            let rec_len = 33 + name_len + (if (33 + name_len) % 2 != 0 { 1 } else { 0 });
            if offset + rec_len > SECTOR_SIZE {
                break;
            }
            root[offset] = rec_len as u8;
            put_u32_both(&mut root[offset + 2..offset + 10], file_sec);
            put_u32_both(&mut root[offset + 10..offset + 18], data.len() as u32);
            root[offset + 18..offset + 25].copy_from_slice(&[126, 12, 17, 12, 0, 0, 0]);
            root[offset + 25] = 0x00;
            put_u16_both(&mut root[offset + 28..offset + 32], 1);
            root[offset + 32] = name_len as u8;
            root[offset + 33..offset + 33 + name_len].copy_from_slice(name_bytes);
            offset += rec_len;
        }
    }

    // Sector 22 & 23: Joliet Path Tables (LE & BE pointing to Joliet Root Sector 24)
    {
        let pt_l = &mut iso[22 * SECTOR_SIZE..23 * SECTOR_SIZE];
        pt_l[0] = 1;
        pt_l[2..6].copy_from_slice(&24u32.to_le_bytes());
        pt_l[6..8].copy_from_slice(&1u16.to_le_bytes());

        let pt_m = &mut iso[23 * SECTOR_SIZE..24 * SECTOR_SIZE];
        pt_m[0] = 1;
        pt_m[2..6].copy_from_slice(&24u32.to_be_bytes());
        pt_m[6..8].copy_from_slice(&1u16.to_be_bytes());
    }

    // Sector 24: Joliet Root Directory (UTF-16BE exact long lowercase filenames)
    {
        let root = &mut iso[24 * SECTOR_SIZE..25 * SECTOR_SIZE];
        let mut offset = 0;
        for id_byte in [0u8, 1u8] {
            root[offset] = 34;
            put_u32_both(&mut root[offset + 2..offset + 10], 24);
            put_u32_both(&mut root[offset + 10..offset + 18], SECTOR_SIZE as u32);
            root[offset + 18..offset + 25].copy_from_slice(&[126, 12, 17, 12, 0, 0, 0]);
            root[offset + 25] = 0x02;
            put_u16_both(&mut root[offset + 28..offset + 32], 1);
            root[offset + 32] = 1;
            root[offset + 33] = id_byte;
            offset += 34;
        }

        for (i, (name, data)) in files.iter().enumerate() {
            let (file_sec, _) = file_sectors[i];
            let name_bytes = encode_utf16be(name);
            let name_len = name_bytes.len();
            let rec_len = 33 + name_len + (if (33 + name_len) % 2 != 0 { 1 } else { 0 });
            if offset + rec_len > SECTOR_SIZE {
                break;
            }
            root[offset] = rec_len as u8;
            put_u32_both(&mut root[offset + 2..offset + 10], file_sec);
            put_u32_both(&mut root[offset + 10..offset + 18], data.len() as u32);
            root[offset + 18..offset + 25].copy_from_slice(&[126, 12, 17, 12, 0, 0, 0]);
            root[offset + 25] = 0x00;
            put_u16_both(&mut root[offset + 28..offset + 32], 1);
            root[offset + 32] = name_len as u8;
            root[offset + 33..offset + 33 + name_len].copy_from_slice(&name_bytes);
            offset += rec_len;
        }
    }

    // Sectors 25+: File contents
    for (i, (_name, data)) in files.iter().enumerate() {
        let (file_sec, _) = file_sectors[i];
        let start = file_sec as usize * SECTOR_SIZE;
        let end = start + data.len();
        iso[start..end].copy_from_slice(data);
    }

    std::fs::write(target_path, iso).map_err(|e| format!("Failed to write cidata.iso: {}", e))?;
    Ok(())
}

/// Prepares the unattended files on disk and packages them (including optional guest dev scripts) into cidata.iso
pub fn stage_unattended_media(
    target_dir: &Path,
    os_id: &str,
    username: &str,
    password: &str,
    hostname: &str,
) -> Result<PathBuf, String> {
    let out_dir = target_dir.join("unattended_cidata");
    std::fs::create_dir_all(&out_dir)
        .map_err(|e| format!("Failed to create unattended staging dir: {}", e))?;

    let xml = generate_autounattend_xml(username, password, hostname);
    let xml_path = out_dir.join("autounattend.xml");
    std::fs::write(&xml_path, &xml).map_err(|e| format!("Failed writing autounattend.xml: {}", e))?;
    let _ = std::fs::copy(&xml_path, target_dir.join("autounattend.xml"));

    let ks = generate_kickstart_cfg(username, password, hostname);
    let ks_path = out_dir.join("ks.cfg");
    std::fs::write(&ks_path, &ks).map_err(|e| format!("Failed writing ks.cfg: {}", e))?;
    let _ = std::fs::copy(&ks_path, target_dir.join("ks.cfg"));

    let preseed = generate_preseed_cfg_for_os(os_id, username, password, hostname);
    let preseed_path = out_dir.join("preseed.cfg");
    std::fs::write(&preseed_path, &preseed).map_err(|e| format!("Failed writing preseed.cfg: {}", e))?;
    let _ = std::fs::copy(&preseed_path, target_dir.join("preseed.cfg"));

    let autoyast = generate_autoyast_xml(username, password, hostname);
    let autoyast_path = out_dir.join("autoinst.xml");
    std::fs::write(&autoyast_path, &autoyast).map_err(|e| format!("Failed writing autoinst.xml: {}", e))?;
    let _ = std::fs::copy(&autoyast_path, target_dir.join("autoinst.xml"));

    let proxmox_toml = generate_proxmox_answer_toml(password, hostname);
    let proxmox_path = out_dir.join("answer.toml");
    std::fs::write(&proxmox_path, &proxmox_toml).map_err(|e| format!("Failed writing answer.toml: {}", e))?;
    let _ = std::fs::copy(&proxmox_path, target_dir.join("answer.toml"));

    let user_data = generate_cloud_init_user_data(username, password, hostname);
    let meta_data = generate_cloud_init_meta_data(hostname);

    let user_data_path = out_dir.join("user-data");
    let meta_data_path = out_dir.join("meta-data");
    std::fs::write(&user_data_path, &user_data)
        .map_err(|e| format!("Failed writing user-data: {}", e))?;
    std::fs::write(&meta_data_path, &meta_data)
        .map_err(|e| format!("Failed writing meta-data: {}", e))?;
    let _ = std::fs::write(out_dir.join("vendor-data"), "");

    let nocloud_dir = target_dir.join("nocloud");
    let _ = std::fs::create_dir_all(&nocloud_dir);
    let _ = std::fs::write(nocloud_dir.join("user-data"), &user_data);
    let _ = std::fs::write(nocloud_dir.join("meta-data"), &meta_data);
    let _ = std::fs::write(nocloud_dir.join("vendor-data"), "");

    let dev_bat = std::fs::read(target_dir.join("OSwitch_setup_dev_env.bat")).unwrap_or_default();
    let dev_sh = std::fs::read(target_dir.join("OSwitch_setup_dev_env.sh")).unwrap_or_default();

    let mut iso_files: Vec<(&str, &[u8])> = vec![
        ("user-data", user_data.as_bytes()),
        ("meta-data", meta_data.as_bytes()),
        ("vendor-data", b""),
        ("autounattend.xml", xml.as_bytes()),
        ("ks.cfg", ks.as_bytes()),
        ("preseed.cfg", preseed.as_bytes()),
        ("autoinst.xml", autoyast.as_bytes()),
        ("answer.toml", proxmox_toml.as_bytes()),
    ];
    if !dev_bat.is_empty() {
        iso_files.push(("oswitch_dev.bat", &dev_bat));
    }
    if !dev_sh.is_empty() {
        iso_files.push(("oswitch_dev.sh", &dev_sh));
    }

    let _ = os_id;
    let cidata_iso = target_dir.join("cidata.iso");
    generate_cidata_iso(&cidata_iso, &iso_files)?;
    let _ = std::fs::copy(&cidata_iso, out_dir.join("cidata.iso"));

    Ok(user_data_path)
}

/// Stages a real NoCloud CIDATA ISO specifically for pre-installed .qcow2 / .img cloud images,
/// with optional XFCE graphical desktop auto-installation on first boot.
pub fn stage_cloud_image_cidata_with_desktop(
    target_dir: &Path,
    username: &str,
    password: &str,
    hostname: &str,
    os_id: &str,
    install_desktop: bool,
) -> Result<PathBuf, String> {
    let out_dir = target_dir.join("unattended_cidata");
    std::fs::create_dir_all(&out_dir)
        .map_err(|e| format!("Failed to create cloud-init staging dir: {}", e))?;

    let user_data = generate_cloud_image_user_data_with_desktop(username, password, hostname, os_id, install_desktop);
    let meta_data = generate_cloud_init_meta_data(hostname);
    let user_data_path = out_dir.join("user-data");
    let meta_data_path = out_dir.join("meta-data");
    std::fs::write(&user_data_path, &user_data)
        .map_err(|e| format!("Failed writing cloud user-data: {}", e))?;
    std::fs::write(&meta_data_path, &meta_data)
        .map_err(|e| format!("Failed writing cloud meta-data: {}", e))?;
    let _ = std::fs::write(out_dir.join("vendor-data"), "");

    let dev_sh = std::fs::read(target_dir.join("OSwitch_setup_dev_env.sh")).unwrap_or_default();
    let mut iso_files: Vec<(&str, &[u8])> = vec![
        ("user-data", user_data.as_bytes()),
        ("meta-data", meta_data.as_bytes()),
        ("vendor-data", b""),
    ];
    if !dev_sh.is_empty() {
        iso_files.push(("oswitch_dev.sh", &dev_sh));
    }

    let cidata_iso = target_dir.join("cidata.iso");
    generate_cidata_iso(&cidata_iso, &iso_files)?;
    let _ = std::fs::copy(&cidata_iso, out_dir.join("cidata.iso"));

    Ok(cidata_iso)
}

/// Stages a real NoCloud CIDATA ISO specifically for pre-installed .qcow2 / .img cloud images
/// (top-level #cloud-config so Ubuntu, Debian, Arch, Fedora, Alpine, Rocky & Alma auto-configure on boot).
pub fn stage_cloud_image_cidata(
    target_dir: &Path,
    username: &str,
    password: &str,
    hostname: &str,
) -> Result<PathBuf, String> {
    stage_cloud_image_cidata_with_desktop(target_dir, username, password, hostname, "linux", false)
}
