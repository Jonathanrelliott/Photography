import { useSyncExternalStore } from "react";
import { getPackages } from "./api.js";
import { PACKAGES, setPackages } from "./pricing.js";

// Tiny store around the live PACKAGES list so components re-render after the
// admin-edited list arrives from /api/packages (or after the admin saves).
let version = 0;
const listeners = new Set();
let loading = null;

function emit() {
  version += 1;
  listeners.forEach((l) => l());
}

export function applyPackages(list) {
  if (setPackages(list)) emit();
}

export function loadPackages({ force = false } = {}) {
  if (loading && !force) return loading;
  loading = getPackages()
    .then((res) => applyPackages(res?.packages))
    .catch(() => {
      // Keep the built-in defaults if the API is unreachable.
    });
  return loading;
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePackages() {
  useSyncExternalStore(subscribe, () => version, () => version);
  return PACKAGES;
}
