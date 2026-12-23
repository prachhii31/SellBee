"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { App } from "antd";

type Platform = "ios" | "android" | "browser";
type InstallEvent = Event & { prompt(): Promise<void> };
const InstallContext = createContext<(platform?: Platform) => void>(() => {});
export const useInstall = () => useContext(InstallContext);

export function InstallProvider({ children }: { children: ReactNode }) {
  const prompt = useRef<InstallEvent | null>(null);
  const { modal } = App.useApp();

  useEffect(() => {
    function capture(event: Event) {
      event.preventDefault();
      prompt.current = event as InstallEvent;
    }
    function clear() { prompt.current = null; }
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", clear);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", clear);
    };
  }, []);

  function install(platform: Platform = "browser") {
    const instructions = () => modal.info({
      title: "Install SellBee",
      content: (
        <div className="space-y-3">
          {platform !== "android" && <p><strong>iPhone or iPad</strong><br />Open SellBee in Safari. Tap Share, choose Add to Home Screen, then tap Add.</p>}
          {platform !== "ios" && <p><strong>Android</strong><br />Open SellBee in Chrome. Tap the three-dot menu and choose Add to Home screen or Install app.</p>}
          {platform === "browser" && <p><strong>Computer</strong><br />Choose Install SellBee in the browser menu if available.</p>}
        </div>
      ),
    });
    const event = prompt.current;
    if (event && (platform === "browser" || (platform === "android" && /Android/i.test(navigator.userAgent)))) {
      prompt.current = null;
      void event.prompt().catch(() => { instructions(); });
    } else {
      instructions();
    }
  }

  return <InstallContext.Provider value={install}>{children}</InstallContext.Provider>;
}
