import { describe, expect, it } from "vitest";
import { desktopApps } from "@/lib/desktop-apps";

describe("Desktop application availability", () => {
  it.each(["Galeria", "Projetos", "Câmera"])("keeps %s locked", name => {
    expect(desktopApps.find(app => app.name === name)?.locked).toBe(true);
  });
});