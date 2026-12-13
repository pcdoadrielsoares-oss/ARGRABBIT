import { describe, expect, it } from "vitest";
import { desktopApps, isAppAvailable, releaseDateLabel, type DesktopApp } from "@/lib/desktop-apps";

function appByName(name: string): DesktopApp {
  const app = desktopApps.find((app) => app.name === name);
  if (!app) throw new Error(`${name} is missing from the desktop app registry`);
  return app;
}

describe("Desktop application availability", () => {
  it.each(["Galeria", "Projetos", "Câmera"])("keeps %s locked", (name) => {
    expect(desktopApps.find((app) => app.name === name)?.locked).toBe(true);
  });

  it("keeps the three original apps unavailable on 07/12/2026", () => {
    const now = new Date(2026, 11, 7, 12, 44);
    for (const name of ["Galeria", "Projetos", "Câmera"]) {
      expect(isAppAvailable(appByName(name), now)).toBe(false);
    }
  });

  it("holds Incidente 1942 locked until 15/12/2026", () => {
    const app = appByName("Incidente 1942");
    expect(app.locked).toBe(true);
    expect(app.releaseDate).toBe("2026-12-15");
    expect(releaseDateLabel(app)).toBe("15/12/2026");
  });

  it("keeps Incidente 1942 unavailable until the day before release", () => {
    expect(isAppAvailable(appByName("Incidente 1942"), new Date(2026, 11, 14, 23, 59))).toBe(false);
  });

  it("opens Incidente 1942 from 00:00 of 15/12/2026", () => {
    expect(isAppAvailable(appByName("Incidente 1942"), new Date(2026, 11, 15, 0, 0))).toBe(true);
  });
});
