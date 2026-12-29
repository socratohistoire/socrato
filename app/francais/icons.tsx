const icons = {
  project: "M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5",
  shrink: "M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5",
  undo: "M9 5 3 11l6 6M4 11h11a6 6 0 0 1 6 6v2",
  clear: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7",
  light: "M9 18h6m-5 3h4M9 15c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8Z",
  sliders: "M3 7h3m4 0h11M3 17h11m4 0h3M6 4h4v6H6zM14 14h4v6h-4z",
  clock: "M12 3a9 9 0 1 0 .01 0M12 7v5l3 2",
  archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  pencil:
    "M14 4l6 6M4 20l4-1L21 6l-3-3L5 16zM11 4H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-5",
  download: "M12 2v13m-6-6 6 6 6-6M3 15v5h18v-5",
  list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
  groups:
    "M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M9 3a4 4 0 1 0 .1 0M16 4a4 4 0 0 1 0 7m2 4q4 0 4 6",
  board: "M2 3h20v14H2zM12 17v4m-5 0h10M7 8h10M7 12h5",
  doc: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h6",
  back: "M20 12H4m7-7-7 7 7 7",
  check: "M3 13l6 6L21 5",
  send: "M2 11L22 2l-8 20-3-8-9-3zm9 3L22 2",
  up: "M5 15l7-7 7 7",
  left: "M3 5h18M3 10h12M3 15h18M3 20h12",
  center: "M3 5h18M6 10h12M3 15h18M6 20h12",
  right: "M3 5h18M9 10h12M3 15h18M9 20h12",
  justify: "M3 5h18M3 10h18M3 15h18M3 20h18",
};
export function Icon({
  name,
  size = 22,
}: {
  name: keyof typeof icons;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
