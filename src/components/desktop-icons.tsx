export type DesktopIconName =
  "gallery" | "projects" | "camera" | "lock" | "incidente" | "folder" | "file-video" | "rabbit";

export function PixelIcon({ name }: { name: DesktopIconName }) {
  return (
    <svg className="pixel-icon" viewBox="0 0 32 32" aria-hidden="true">
      {name === "gallery" && (
        <>
          <path className="ink" d="M3 5h23v3h3v22H6v-3H3z" />
          <path className="gray" d="M7 9h21v20H7z" />
          <path className="paper" d="M4 6h21v20H4z" />
          <path className="blue" d="M6 8h17v15H6z" />
          <path className="yellow" d="M18 10h3v3h-3z" />
          <path className="green" d="m6 21 6-9 5 7 3-4 3 6v2H6z" />
          <path className="paper" d="m10 15 2-3 2 3z" />
        </>
      )}
      {name === "projects" && (
        <>
          <path className="ink" d="M2 7h11l3 3h13v17H2z" />
          <path className="yellow" d="M3 8h9l3 3h13v15H3z" />
          <path className="ochre" d="M4 13h25v14H4z" />
          <path className="ink" d="M7 14h24l-5 14H2z" />
          <path className="yellow" d="M8 15h21l-4 12H4z" />
          <path className="paper" d="M4 8h7v1H4zM8 15h21v1H8z" />
        </>
      )}
      {name === "camera" && (
        <>
          <path className="ink" d="M10 6h12v4h7v17H2V10h8z" />
          <path className="gray" d="M11 7h10v4h7v15H3V11h8z" />
          <path className="silver" d="M4 12h23v4H4z" />
          <path className="paper" d="M4 11h6v3H4zM12 7h8v1h-8z" />
          <path className="ink" d="M12 13h9v2h2v8h-2v2h-9v-2h-2v-8h2z" />
          <path className="silver" d="M13 14h7v2h2v6h-2v2h-7v-2h-2v-6h2z" />
          <path className="blue" d="M14 16h5v2h2v3h-2v2h-5v-2h-2v-3h2z" />
          <path className="ink" d="M15 17h4v5h-4z" />
          <path className="paper" d="M15 17h2v2h-2z" />
          <path className="red" d="M24 13h2v2h-2z" />
        </>
      )}
      {name === "incidente" && (
        <>
          <path className="ink" d="M2 8h28v18H2z" />
          <path className="gray" d="M3 9h26v16H3z" />
          <path className="paper" d="M5 11h22v6H5z" />
          <path className="red" d="M6 12h9v2H6z" />
          <path className="ochre" d="M17 12h9v2h-9zM6 15h20v1H6z" />
          <path className="ink" d="M6 19h7v4H6zM19 19h7v4h-7z" />
          <path className="silver" d="M7 20h5v2H7zM20 20h5v2h-5z" />
        </>
      )}
      {(name === "folder" || name === "rabbit") && (
        <>
          <path className="ink" d="M2 7h10l3 3h15v17H2z" />
          <path className="yellow" d="M3 8h9l3 3h14v15H3z" />
          <path className="ochre" d="M3 13h26v13H3z" />
          <path className="paper" d="M3 8h9v1H3z" />
        </>
      )}
      {name === "file-video" && (
        <>
          <path className="ink" d="M6 2h13l7 7v21H6z" />
          <path className="paper" d="M7 3h11l7 7v20H7z" />
          <path className="gray" d="M18 3l7 7h-7z" />
          <path className="blue" d="M10 13h13v12H10z" />
          <path className="paper" d="m15 16 6 3-6 3z" />
          <path className="ink" d="M9 27h14v1H9z" />
        </>
      )}
      {name === "lock" && (
        <>
          <path className="ink" d="M10 2h12v3h3v10h3v15H4V15h3V5h3z" />
          <path className="gray" d="M11 3h10v3h3v10h-4V7h-8v9H8V6h3z" />
          <path className="paper" d="M11 3h10v1H11zM8 6h1v9H8z" />
          <path className="yellow" d="M5 16h22v13H5z" />
          <path className="ochre" d="M25 17h2v12H5v-2h20z" />
          <path className="paper" d="M6 16h20v1H6z" />
          <path className="ink" d="M14 20h4v4h-1v3h-2v-3h-1z" />
        </>
      )}
    </svg>
  );
}

export function LockBadge() {
  return (
    <span className="lock-badge">
      <svg viewBox="0 0 16 18" aria-hidden="true" className="pixel-icon">
        <path className="ink" d="M4 0h8v2h2v6h2v10H0V8h2V2h2z" />
        <path className="silver" d="M4 2h8v6h-2V4H6v4H4z" />
        <path className="yellow" d="M1 9h14v8H1z" />
        <path className="ink" d="M7 11h2v4H7z" />
      </svg>
    </span>
  );
}

export function WindowsFlag() {
  return (
    <svg className="windows-flag" viewBox="0 0 64 54" aria-hidden="true">
      <g fill="currentColor">
        <path d="M6 6h5v5H6zM1 15h5v5H1zM9 17h5v5H9zM5 26h5v5H5zM12 28h5v5h-5zM9 37h5v5H9zM16 39h5v5h-5zM14 7h5v6h-5z" />
        <path d="m22 5 17 5 20-5-8 39-19 5-18-6z" />
      </g>
      <path fill="var(--icon-red)" d="m24 8 13 4-3 13-13-4z" />
      <path fill="var(--icon-green)" d="m40 12 15-4-3 13-15 4z" />
      <path fill="var(--icon-blue)" d="m20 24 13 4-3 16-13-4z" />
      <path fill="var(--icon-yellow)" d="m36 28 15-4-4 17-14 4z" />
    </svg>
  );
}
