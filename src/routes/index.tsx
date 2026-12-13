import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Info, LockKeyhole, Monitor, Play, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LockBadge, PixelIcon, WindowsFlag } from "@/components/desktop-icons";
import { desktopApps, isAppAvailable, releaseDateLabel, type DesktopApp } from "@/lib/desktop-apps";
import { createDesktopSounds, type DesktopSound } from "@/lib/desktop-sounds";
import { RabbitVerse } from "@/components/rabbit-verse";
import { adminSequence } from "@/lib/rabbit-rules";
import tapeVideo from "@/assets/fita_vhs_neve.mp4.asset.json";
import tapePoster from "@/assets/incidente_1942_capa.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Área de trabalho — Meu PC Windows 95" },
      {
        name: "description",
        content:
          "Seu computador retrô, com Galeria, Projetos, Câmera e a fita Incidente 1942 em uma área de trabalho inspirada no Windows 95.",
      },
      { property: "og:title", content: "Área de trabalho — Meu PC Windows 95" },
      {
        property: "og:description",
        content:
          "Uma viagem ao Windows 95: ícones pixelados, menu Iniciar e a fita Incidente 1942 guardada até a liberação.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [selected, setSelected] = useState<string | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [clock, setClock] = useState("--:--");
  const typedRef = useRef("");
  const okRef = useRef<HTMLButtonElement>(null);
  const shortcutRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const currentApp = desktopApps.find((app) => app.name === opened);
  const appReleased = currentApp ? isAppAvailable(currentApp) : false;
  const soundRef = useRef<ReturnType<typeof createDesktopSounds> | null>(null);

  function playSound(sound: DesktopSound) {
    soundRef.current ??= createDesktopSounds();
    void soundRef.current.play(sound);
  }

  function toggleSound() {
    const nextMuted = !muted;
    soundRef.current ??= createDesktopSounds();
    soundRef.current.setMuted(nextMuted);
    setMuted(nextMuted);
    if (!nextMuted) playSound("menu");
  }

  useEffect(
    () => () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    },
    [],
  );

  const closeWindow = () => {
    if (opened) playSound("close");
    setOpened(null);
    if (selected) shortcutRefs.current[selected]?.focus();
  };

  useEffect(() => {
    const updateClock = () =>
      setClock(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (opened) okRef.current?.focus();
  }, [opened]);

  useEffect(() => {
    const handleTyping = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, [contenteditable="true"]')
      )
        return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
      typedRef.current = adminSequence(typedRef.current, event.key);
      if (typedRef.current === "admin") {
        typedRef.current = "";
        setOpened("admin");
        setStartOpen(false);
      }
    };
    window.addEventListener("keydown", handleTyping);
    return () => window.removeEventListener("keydown", handleTyping);
  }, []);

  function openApp(app: DesktopApp) {
    playSound(isAppAvailable(app) ? "open" : "locked");
    setSelected(app.name);
    setOpened(app.name);
    setStartOpen(false);
  }

  return (
    <main
      className="desktop"
      aria-label="Área de trabalho Windows 95"
      onClick={() => {
        if (startOpen) playSound("click");
        setStartOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          closeWindow();
          if (startOpen) playSound("click");
          setStartOpen(false);
        }
      }}
    >
      <div className="desktop-icons" aria-label="Aplicativos">
        {desktopApps.map((app) => {
          const available = isAppAvailable(app);
          return (
            <Button
              key={app.id}
              ref={(element) => {
                shortcutRefs.current[app.name] = element;
              }}
              variant="desktop"
              className={selected === app.name ? "selected" : ""}
              aria-label={available ? app.name : `${app.name} — bloqueado`}
              onClick={() => openApp(app)}
            >
              <span className="icon-wrap">
                <PixelIcon name={app.id} />
                {!available && <LockBadge />}
              </span>
              <span className="shortcut-label">{app.name}</span>
            </Button>
          );
        })}
      </div>

      <div className="wallpaper" aria-hidden="true">
        <div className="wallpaper-mark">
          <WindowsFlag />
          <div className="wallpaper-microsoft">
            Microsoft<span>®</span>
          </div>
          <div className="wallpaper-wordmark">
            Windows <span>95</span>
          </div>
          <div className="wallpaper-edition">Personal computer</div>
        </div>
      </div>

      {opened && (
        <div
          className={`modal-layer ${currentApp?.id === "rabbit" || opened === "admin" ? "maximized-layer" : ""}`}
          onClick={(event) => event.stopPropagation()}
        >
          <section
            className={`retro-window ${currentApp?.id === "incidente" ? "video-window" : ""} ${currentApp?.id === "rabbit" || opened === "admin" ? "maximized-window" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="window-heading"
            aria-describedby={
              currentApp?.id === "rabbit" || opened === "admin" ? undefined : "window-description"
            }
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                const controls = Array.from(
                  event.currentTarget.querySelectorAll<HTMLElement>(
                    "button:not([disabled]), input:not([disabled]), a[href]",
                  ),
                );
                const first = controls[0];
                const last = controls.at(-1);
                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first?.focus();
                }
              }
            }}
          >
            <div className="window-title">
              {currentApp ? <PixelIcon name={currentApp.id} /> : <Monitor size={16} />}
              <span id="window-heading">
                {currentApp
                  ? `${currentApp.name}`
                  : opened === "admin"
                    ? "Administração"
                    : "Sobre o Windows"}
              </span>
              <Button
                variant="retro"
                className="close-button"
                aria-label="Fechar janela"
                onClick={closeWindow}
              >
                <X />
              </Button>
            </div>
            {currentApp?.id === "rabbit" || opened === "admin" ? (
              <RabbitVerse key={opened} adminPanel={opened === "admin"} />
            ) : currentApp?.id === "incidente" ? (
              <div className="window-body video-body" id="window-description">
                <div className="tape-frame">
                  {appReleased ? (
                    <video
                      src={tapeVideo.url}
                      poster={tapePoster.url}
                      controls
                      playsInline
                      preload="none"
                      aria-label="Fita Incidente 1942"
                    />
                  ) : (
                    <>
                      <img
                        src={tapePoster.url}
                        alt="Capa da fita Incidente 1942: uma rua à noite com um caminhão de sorvetes na neve"
                      />
                      <span className="tape-scanlines" aria-hidden="true" />
                      <span className="tape-overlay" aria-hidden="true">
                        <span className="tape-play">
                          <Play />
                          <LockBadge />
                        </span>
                      </span>
                    </>
                  )}
                </div>
                <div className="tape-caption">
                  <PixelIcon name={appReleased ? "incidente" : "lock"} />
                  <div>
                    <p>
                      {appReleased
                        ? "A fita está liberada."
                        : "Esta fita ainda não pode ser assistida."}
                    </p>
                    <p className="secondary-text">
                      {appReleased
                        ? "Fita VHS · 12 segundos"
                        : `Liberação: ${releaseDateLabel(currentApp)}`}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="window-body">
                {currentApp ? <PixelIcon name="lock" /> : <WindowsFlag />}
                <div id="window-description">
                  {currentApp ? (
                    <>
                      <p>Este aplicativo está bloqueado.</p>
                      <p className="secondary-text">
                        {currentApp.name} ainda não está disponível.
                        <br />
                        Volte em breve!
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="about-heading">Microsoft Windows 95</div>
                      <p>Meu PC · Edição pessoal</p>
                      <p className="secondary-text">
                        Uma pequena viagem no tempo.
                        <br />© 1995 Microsoft Corporation.
                        <br />
                        Simulação independente, sem afiliação à Microsoft.
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}
            {currentApp?.id !== "rabbit" && opened !== "admin" && (
              <div className="window-footer">
                <Button ref={okRef} variant="retro" onClick={closeWindow}>
                  OK
                </Button>
              </div>
            )}
          </section>
        </div>
      )}

      {startOpen && (
        <nav
          className="start-menu"
          aria-label="Menu Iniciar"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="start-sidebar">
            <span>
              Windows <b>95</b>
            </span>
          </div>
          <div className="start-items">
            {desktopApps.map((app) => (
              <Button
                variant="retro"
                className="start-item"
                key={app.id}
                onClick={() => openApp(app)}
              >
                <PixelIcon name={app.id} />
                <span>{app.name}</span>
                {!isAppAvailable(app) && <LockKeyhole className="menu-lock" />}
              </Button>
            ))}
            <div className="menu-separator" />
            <Button
              variant="retro"
              className="start-item"
              onClick={() => {
                playSound("open");
                setOpened("about");
                setStartOpen(false);
              }}
            >
              <Info />
              <span>Sobre o Windows</span>
            </Button>
          </div>
        </nav>
      )}

      <footer
        className="taskbar"
        aria-label="Barra de tarefas"
        onClick={(event) => event.stopPropagation()}
      >
        <Button
          variant="retro"
          className={`start-button ${startOpen ? "pressed" : ""}`}
          aria-expanded={startOpen}
          aria-label="Iniciar"
          onClick={() => {
            playSound(startOpen ? "click" : "menu");
            setStartOpen((value) => !value);
          }}
        >
          <WindowsFlag />
          Iniciar
        </Button>
        <div className="taskbar-divider" />
        <Button
          variant="retro"
          className="task-button"
          onClick={() => {
            setStartOpen(false);
            if (opened) closeWindow();
            else playSound("click");
          }}
        >
          <Monitor />
          {opened
            ? (currentApp?.name ?? (opened === "admin" ? "Administração" : "Sobre o Windows"))
            : "Área de trabalho"}
        </Button>
        <div className="system-tray">
          <Button
            variant="retro"
            className="tray-button"
            aria-label={muted ? "Ativar som" : "Silenciar"}
            title={muted ? "Ativar som" : "Silenciar"}
            aria-pressed={muted}
            onClick={toggleSound}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </Button>
          <time aria-label="Hora atual">{clock}</time>
        </div>
      </footer>
    </main>
  );
}
