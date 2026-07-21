import type { WeightedOption } from "../random.js";

export type HardwareTier = "low" | "medium" | "high";

export const HARDWARE_WEIGHTS: WeightedOption<HardwareTier>[] = [
  { value: "low", weight: 20 },
  { value: "medium", weight: 60 },
  { value: "high", weight: 20 },
];

export interface HardwareSpec {
  hardwareConcurrency: number;
  deviceMemory: number;
}

export const HARDWARE_OPTIONS: Record<HardwareTier, HardwareSpec[]> = {
  low: [
    { hardwareConcurrency: 2, deviceMemory: 4 },
    { hardwareConcurrency: 4, deviceMemory: 4 },
  ],
  medium: [
    { hardwareConcurrency: 6, deviceMemory: 8 },
    { hardwareConcurrency: 8, deviceMemory: 8 },
  ],
  high: [
    { hardwareConcurrency: 12, deviceMemory: 16 },
    { hardwareConcurrency: 16, deviceMemory: 32 },
  ],
};
