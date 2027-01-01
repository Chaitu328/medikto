// Portal-isolated authentication storage so Super Admin, Hospital Admin, and Guardian
// can remain logged in simultaneously in different browser tabs without overwriting each other.

const PORTALS = ["superadmin", "admin", "guardian"];

export const decodeJwtPayload = (jwtToken) => {
  try {
    const parts = (jwtToken || "").split(".");
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export const normalizePortal = (value) => {
  const v = String(value || "").toLowerCase();
  if (v === "superadmin" || v === "super_admin") return "superadmin";
  if (v === "guardian") return "guardian";
  if (v === "admin" || v === "hospital" || v === "hospital_admin" || v === "hospitaladmin") {
    return "admin";
  }
  return null;
};

export const getPortalFromPath = (pathname) => {
  const path =
    typeof pathname === "string"
      ? pathname
      : typeof window !== "undefined"
      ? window.location.pathname
      : "";

  if (path.startsWith("/superadmin")) return "superadmin";
  if (path.startsWith("/guardian")) return "guardian";
  if (path.startsWith("/admin")) return "admin";
  return null;
};

const tokenKey = (portal) => `medikto_${portal}_token`;
const roleKey = (portal) => `medikto_${portal}_role`;
const userKey = (portal) => `medikto_${portal}_user`;

// One-time migration from legacy shared keys ("token", "role", "user") into the matching portal namespace
const migrateLegacySessionIfNeeded = (portal) => {
  if (typeof window === "undefined" || !portal) return null;
  const existing = localStorage.getItem(tokenKey(portal));
  if (existing) return existing;

  const legacyToken = localStorage.getItem("token");
  if (!legacyToken) return null;

  const payload = decodeJwtPayload(legacyToken);
  const legacyPortal = normalizePortal(payload?.role || localStorage.getItem("role"));
  if (legacyPortal !== portal) return null;

  localStorage.setItem(tokenKey(portal), legacyToken);
  localStorage.setItem(roleKey(portal), payload?.role || localStorage.getItem("role") || portal);
  const legacyUser = localStorage.getItem("user");
  if (legacyUser) {
    localStorage.setItem(userKey(portal), legacyUser);
  }
  return legacyToken;
};

const resolvePortal = (portal) => {
  const explicit = normalizePortal(portal);
  if (explicit) return explicit;

  const fromPath = getPortalFromPath();
  if (fromPath) return fromPath;

  if (typeof window !== "undefined") {
    const last = normalizePortal(localStorage.getItem("medikto_last_portal"));
    if (last && (localStorage.getItem(tokenKey(last)) || migrateLegacySessionIfNeeded(last))) {
      return last;
    }
    for (const p of PORTALS) {
      if (localStorage.getItem(tokenKey(p)) || migrateLegacySessionIfNeeded(p)) {
        return p;
      }
    }
  }
  return "admin";
};

export const getAuthToken = (portal) => {
  if (typeof window === "undefined") return null;
  const p = resolvePortal(portal);
  return localStorage.getItem(tokenKey(p)) || migrateLegacySessionIfNeeded(p);
};

export const getAuthRole = (portal) => {
  if (typeof window === "undefined") return "";
  const p = resolvePortal(portal);
  migrateLegacySessionIfNeeded(p);
  const stored = localStorage.getItem(roleKey(p));
  if (stored) return stored;

  const token = localStorage.getItem(tokenKey(p));
  if (token) {
    const payload = decodeJwtPayload(token);
    if (payload?.role) return payload.role;
  }

  return getPortalFromPath() || "";
};

export const getAuthUser = (portal) => {
  if (typeof window === "undefined") return null;
  const p = resolvePortal(portal);
  migrateLegacySessionIfNeeded(p);
  try {
    const raw = localStorage.getItem(userKey(p));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setAuthSession = (portal, { token, role, user } = {}) => {
  if (typeof window === "undefined") return;
  const p = normalizePortal(portal) || normalizePortal(role) || getPortalFromPath() || "admin";
  if (token) localStorage.setItem(tokenKey(p), token);
  localStorage.setItem(roleKey(p), role || p);
  if (user !== undefined) {
    localStorage.setItem(userKey(p), JSON.stringify(user));
  }
  localStorage.setItem("medikto_last_portal", p);
};

export const updateAuthToken = (token, portal) => {
  if (typeof window === "undefined" || !token) return;
  const p = resolvePortal(portal);
  localStorage.setItem(tokenKey(p), token);
};

export const updateAuthUser = (user, portal) => {
  if (typeof window === "undefined") return;
  const p = resolvePortal(portal);
  localStorage.setItem(userKey(p), JSON.stringify(user));
};

export const clearAuthSession = (portal) => {
  if (typeof window === "undefined") return;
  const p = resolvePortal(portal);
  localStorage.removeItem(tokenKey(p));
  localStorage.removeItem(roleKey(p));
  localStorage.removeItem(userKey(p));

  // Also clear legacy shared keys only if they belonged to this same portal
  const legacyToken = localStorage.getItem("token");
  if (legacyToken) {
    const payload = decodeJwtPayload(legacyToken);
    const legacyPortal = normalizePortal(payload?.role || localStorage.getItem("role"));
    if (!legacyPortal || legacyPortal === p) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("user");
    }
  }
};

export const getPreferredActivePortal = () => {
  if (typeof window === "undefined") return null;
  const last = normalizePortal(localStorage.getItem("medikto_last_portal"));
  if (last && getAuthToken(last)) return last;
  for (const p of PORTALS) {
    if (getAuthToken(p)) return p;
  }
  return null;
};

export const getPortalUserStorageKey = (portal) => userKey(resolvePortal(portal));
