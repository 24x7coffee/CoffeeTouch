// actions/linux.js
const { exec } = require("node:child_process");

function sh(cmd) {
  return new Promise((resolve) => exec(cmd, (_e,_o,_s) => resolve(true)));
}

module.exports = {
  async muteToggle() {
    const cmd = `pactl set-sink-mute @DEFAULT_SINK@ toggle || amixer -q set Master toggle`;
    await sh(cmd);
    return true;
  },

  async kvmToPC1() {
    console.warn("[linux] kvmToPC1: implement me (HTTP/Telnet/Serial/HID)");
    // e.g., await sh(`curl -s http://kvm.local/api/switch?port=1`);
    return true;
  },

  async kvmToLaptop() {
    console.warn("[linux] kvmToLaptop: implement me (HTTP/Telnet/Serial/HID)");
    // e.g., await sh(`curl -s http://kvm.local/api/switch?port=2`);
    return true;
  },

  async launch(_targetPath) {
    return true;
  }
};
