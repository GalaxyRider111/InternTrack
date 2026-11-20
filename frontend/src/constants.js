export const DEMANDS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export const DEMAND_LABELS = Object.fromEntries(
  DEMANDS.map((d) => [d.value, d.label])
);

export const WORK_MODES = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "on-site", label: "On-site" },
];

export const WORK_MODE_LABELS = Object.fromEntries(
  WORK_MODES.map((w) => [w.value, w.label])
);

