import type { OsName } from "./browsers.js";

export interface GpuInfo {
  vendor: string;
  renderer: string;
}

export const GPU_OPTIONS: Record<OsName, GpuInfo[]> = {
  windows: [
    {
      vendor: "Google Inc. (NVIDIA)",
      renderer:
        "ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Direct3D11 vs_5_0 ps_5_0, D3D11)",
    },
    {
      vendor: "Google Inc. (NVIDIA)",
      renderer:
        "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)",
    },
    {
      vendor: "Google Inc. (Intel)",
      renderer:
        "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)",
    },
    {
      vendor: "Google Inc. (AMD)",
      renderer:
        "ANGLE (AMD, AMD Radeon RX 580 Direct3D11 vs_5_0 ps_5_0, D3D11)",
    },
  ],
  macos: [
    { vendor: "Google Inc. (Apple)", renderer: "ANGLE (Apple, Apple M1, OpenGL 4.1)" },
    { vendor: "Google Inc. (Apple)", renderer: "ANGLE (Apple, Apple M2, OpenGL 4.1)" },
    { vendor: "Google Inc. (Apple)", renderer: "ANGLE (Apple, Apple M3, OpenGL 4.1)" },
  ],
  linux: [
    { vendor: "Mesa/X.org", renderer: "llvmpipe (LLVM 15.0.6, 256 bits)" },
    {
      vendor: "Intel Open Source Technology Center",
      renderer: "Mesa Intel(R) UHD Graphics 620 (KBL GT2)",
    },
  ],
};
