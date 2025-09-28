// actions/index.cjs
const pick = (want) => {
  switch (want) {
    case "windows": return require("./windows.cjs");
    case "linux":   return require("./linux.cjs");
    default:        return require("./windows.cjs");
  }
};

const envOverride = (process.env.ACTIONS_PLATFORM || "").toLowerCase();
let adapter;

if (envOverride === "windows" || envOverride === "linux") {
  adapter = pick(envOverride);
} else {
  const plat = process.platform === "win32" ? "windows"
             : process.platform === "linux" ? "linux"
             : "windows";
  adapter = pick(plat);
}

module.exports = adapter;
