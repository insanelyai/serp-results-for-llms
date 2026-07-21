import type { OsName } from "./browsers.js";

export const FONTS: Record<OsName, string[]> = {
  windows: [
    "Arial",
    "Calibri",
    "Cambria",
    "Segoe UI",
    "Times New Roman",
    "Verdana",
    "Tahoma",
  ],
  macos: [
    "Helvetica Neue",
    "Arial",
    "San Francisco",
    "Times New Roman",
    "Verdana",
    "Menlo",
  ],
  linux: ["DejaVu Sans", "Liberation Sans", "Noto Sans", "Ubuntu", "FreeSans"],
};
