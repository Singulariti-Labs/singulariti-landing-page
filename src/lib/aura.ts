export type AuraSystem = "windows" | "macos";

export function getAuraSystem(): AuraSystem {
  return /Macintosh|Mac OS X/i.test(navigator.userAgent) ? "macos" : "windows";
}

export const windowsDownloadUrl =
  "https://github.com/Singulariti-Labs/Aura_Release/releases/download/0.1.4-beta/Aura-Setup-0.1.4-beta-x64.exe";
