// actions/windows.js
const { exec } = require("node:child_process");
const fs = require("node:fs");

function sh(cmd) {
  return new Promise((resolve) => {
    exec(cmd, { windowsHide: true }, (_err) => resolve(true));
  });
}

module.exports = {
  async muteToggle() {
    const ps = `powershell -NoProfile -WindowStyle Hidden -Command `
      + `"[void][Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); `
      + `$sig='[DllImport(\\"user32.dll\\")]public static extern int keybd_event(byte bVk,byte bScan,int dwFlags,int dwExtraInfo);'; `
      + `Add-Type -MemberDefinition $sig -Name KB -Namespace Win32; `
      + `[Win32.KB]::keybd_event(0xAD,0,0,0); Start-Sleep -Milliseconds 50; `
      + `[Win32.KB]::keybd_event(0xAD,0,2,0)"`;
    await sh(`nircmd.exe mutesysvolume 2 || ${ps}`);
    return true;
  },

  async kvmToPC1() {
    const ps = `powershell -NoProfile -WindowStyle Hidden -Command `
      + `"[void][Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); `
      + `[System.Windows.Forms.SendKeys]::SendWait('{SCROLLLOCK}{SCROLLLOCK}1')"`;
    await sh(ps);
    return true;
  },

  async kvmToLaptop() {
    const ps = `powershell -NoProfile -WindowStyle Hidden -Command `
      + `"[void][Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); `
      + `[System.Windows.Forms.SendKeys]::SendWait('{SCROLLLOCK}{SCROLLLOCK}2')"`;
    await sh(ps);
    return true;
  },

  async launch(targetPath) {
    return !!(targetPath && fs.existsSync(targetPath));
  }
};
