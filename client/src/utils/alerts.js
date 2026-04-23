const ALERTS_KEY = "silverstone_alerts";

/**
 * Save a new alert to localStorage.
 * @param {{ type: "success"|"error"|"info", title: string, body: string }} alert
 */
export function saveAlert(alert) {
  const existing = getAlerts();
  const entry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: alert.type || "info",
    title: alert.title || "",
    body: alert.body || "",
  };
  const updated = [entry, ...existing].slice(0, 200);
  try {
    localStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
  } catch {
    // storage quota exceeded — clear oldest half and retry
    const trimmed = [entry, ...existing.slice(0, 50)];
    localStorage.setItem(ALERTS_KEY, JSON.stringify(trimmed));
  }
}

/** Return all saved alerts, newest first. */
export function getAlerts() {
  try {
    return JSON.parse(localStorage.getItem(ALERTS_KEY) || "[]");
  } catch {
    return [];
  }
}

/** Dismiss (remove) a single alert by id. */
export function dismissAlert(id) {
  const updated = getAlerts().filter((a) => a.id !== id);
  localStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
}

/** Clear all alerts. */
export function clearAlerts() {
  localStorage.removeItem(ALERTS_KEY);
}
