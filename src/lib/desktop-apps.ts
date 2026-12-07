import type { DesktopIconName } from "@/components/desktop-icons";

export const desktopApps: { id: DesktopIconName; name: string; locked: boolean }[] = [
  { id: "gallery", name: "Galeria", locked: true },
  { id: "projects", name: "Projetos", locked: true },
  { id: "camera", name: "Câmera", locked: true },
];
