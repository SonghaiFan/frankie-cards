import { useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { isTauri } from "@tauri-apps/api/core";

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

const dismissedKey = "frankie-cards.install-dismissed";
const standalone = matchMedia("(display-mode: standalone)");
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installed = Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
let promptEvent: InstallEvent | undefined;
const changes = new EventTarget();
const notify = () => changes.dispatchEvent(new Event("change"));

if (!isTauri() && import.meta.env.PROD) {
  // The browser can offer installation before the library has loaded.
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    promptEvent = event as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    promptEvent = undefined;
    notify();
  });
  standalone.addEventListener("change", notify);
}

function subscribe(listener: () => void) {
  changes.addEventListener("change", listener);
  return () => changes.removeEventListener("change", listener);
}

function getMode() {
  if (!import.meta.env.PROD || isTauri() || installed || standalone.matches) return null;
  if (promptEvent) return "prompt";
  return ios ? "ios" : null;
}

let dismissed = false;
try { dismissed = localStorage.getItem(dismissedKey) === "1"; } catch { /* Session only. */ }

export default function InstallHint({ inSettings = false }: { inSettings?: boolean }) {
  const { t } = useTranslation();
  const mode = useSyncExternalStore(subscribe, getMode);
  const [hidden, setHidden] = useState(dismissed);
  if (!mode || (!inSettings && hidden)) return null;

  const dismiss = () => {
    dismissed = true;
    setHidden(true);
    try { localStorage.setItem(dismissedKey, "1"); } catch { /* Session only. */ }
  };
  const install = async () => {
    const offer = promptEvent;
    if (!offer) return;
    promptEvent = undefined;
    notify();
    try { await offer.prompt(); } catch (error) { console.warn("Install prompt unavailable", error); }
  };

  return (
    <div className="install-hint">
      {mode === "ios" ? <span>{t("settings.iosInstall")}</span> : (
        <button type="button" onClick={install}>{t("settings.install")}</button>
      )}
      {!inSettings && (
        <button type="button" onClick={dismiss} aria-label={t("account.close")}>×</button>
      )}
    </div>
  );
}
