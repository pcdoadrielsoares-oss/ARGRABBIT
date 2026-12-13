import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LockBadge, PixelIcon } from "@/components/desktop-icons";
import {
  fileSizeLabel,
  releaseDateLabel,
  type DesktopApp,
  type DesktopFile,
} from "@/lib/desktop-apps";

const MENU_ITEMS = ["Arquivo", "Editar", "Exibir", "Ajuda"];

type FileExplorerProps = {
  app: DesktopApp;
  released: boolean;
  onOpenFile: (file: DesktopFile) => void;
  onBack: () => void;
  onCloseWindow: () => void;
};

/** A Windows 95 folder window: menu bar, address bar, file list and status bar. */
export function FileExplorer({
  app,
  released,
  onOpenFile,
  onBack,
  onCloseWindow,
}: FileExplorerProps) {
  const files = app.files ?? [];
  const [selected, setSelected] = useState<string | null>(null);
  const [openFile, setOpenFile] = useState<DesktopFile | null>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (openFile) backRef.current?.focus();
    else firstItemRef.current?.focus();
  }, [openFile]);

  function open(file: DesktopFile) {
    setSelected(file.name);
    setOpenFile(file);
    onOpenFile(file);
  }

  function goBack() {
    setOpenFile(null);
    onBack();
  }

  const selectedFile = files.find((file) => file.name === selected) ?? null;
  const totalBytes = files.reduce((total, file) => total + file.bytes, 0);
  const path = openFile ? `C:\\${app.name}\\${openFile.name}` : `C:\\${app.name}\\`;

  return (
    <>
      <div className="explorer-menu" aria-hidden="true">
        {MENU_ITEMS.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>

      <div className="explorer-toolbar">
        <Button
          variant="retro"
          className="nav-button"
          aria-label={openFile ? "Voltar à pasta" : "Fechar a pasta"}
          onClick={openFile ? goBack : onCloseWindow}
        >
          <ArrowUp />
        </Button>
        <span className="nav-button inert" aria-hidden="true">
          <ArrowLeft />
        </span>
        <div className="explorer-address">
          <span className="address-label">
            <PixelIcon name="folder" />
            Endereço:
          </span>
          <span className="address-field">{path}</span>
        </div>
      </div>

      {openFile ? (
        <div className="window-body video-body">
          <div className="tape-frame">
            {released ? (
              <video
                src={openFile.src}
                poster={openFile.poster}
                controls
                playsInline
                preload="none"
                aria-label={`Fita ${openFile.name}`}
              />
            ) : (
              <>
                <img
                  src={openFile.poster}
                  alt={`Capa de ${openFile.name}: uma rua à noite com um caminhão de sorvetes na neve`}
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
            <PixelIcon name={released ? "incidente" : "lock"} />
            <div>
              <p>
                {released ? "A fita está liberada." : "Esta fita ainda não pode ser assistida."}
              </p>
              <p className="secondary-text">
                {released ? "Fita VHS · 12 segundos" : `Liberação: ${releaseDateLabel(app)}`}
              </p>
            </div>
          </div>
          <div className="window-footer">
            <Button ref={backRef} variant="retro" onClick={goBack}>
              Voltar
            </Button>
          </div>
        </div>
      ) : (
        <>
          <ul className="explorer-list" aria-label={`Arquivos de ${app.name}`}>
            {files.map((file, index) => (
              <li key={file.name}>
                <Button
                  variant="retro"
                  className={`explorer-item ${selected === file.name ? "selected" : ""}`}
                  ref={index === 0 ? firstItemRef : undefined}
                  aria-pressed={selected === file.name}
                  onClick={() => {
                    if (selected === file.name) open(file);
                    else setSelected(file.name);
                  }}
                  onDoubleClick={() => open(file)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      open(file);
                    }
                  }}
                >
                  <span className="item-icon">
                    <PixelIcon name="file-video" />
                    {!released && <LockBadge />}
                  </span>
                  <span className="item-label">{file.name}</span>
                </Button>
              </li>
            ))}
          </ul>
          <div className="explorer-status">
            <span>
              {selectedFile
                ? `${selectedFile.name} · ${fileSizeLabel(selectedFile.bytes)}`
                : `${files.length} objeto(s)`}
            </span>
            <span>{fileSizeLabel(totalBytes)}</span>
          </div>
        </>
      )}
    </>
  );
}
