// Thin fetch wrapper + auth helpers
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export function getToken() {
  return localStorage.getItem("s2r_token");
}
export function setToken(t) {
  if (t) localStorage.setItem("s2r_token", t);
  else localStorage.removeItem("s2r_token");
}
export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("s2r_user") || "null");
  } catch {
    return null;
  }
}
export function setUser(u) {
  if (u) localStorage.setItem("s2r_user", JSON.stringify(u));
  else localStorage.removeItem("s2r_user");
}
export function logout() {
  setToken(null);
  setUser(null);
}

export function qrPngUrl(slug) {
  return `${API_URL}/api/qr/${slug}.png?size=512`;
}
export function apiBase() {
  return API_URL;
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const msg = (data && data.error) || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// --- Auth ---
export const authApi = {
  register: (body) => request("/api/auth/register", { method: "POST", body }),
  login: (body) => request("/api/auth/login", { method: "POST", body }),
  me: () => request("/api/auth/me", { auth: true }),
};

// --- Businesses (protected) ---
export const businessApi = {
  list: () => request("/api/businesses", { auth: true }),
  create: (body) => request("/api/businesses", { method: "POST", body, auth: true }),
  get: (id) => request(`/api/businesses/${id}`, { auth: true }),
  update: (id, body) => request(`/api/businesses/${id}`, { method: "PUT", body, auth: true }),
  remove: (id) => request(`/api/businesses/${id}`, { method: "DELETE", auth: true }),
  feedback: (id) => request(`/api/businesses/${id}/feedback`, { auth: true }),
};

// --- Analytics (protected) ---
export const analyticsApi = {
  overview: () => request("/api/analytics/overview", { auth: true }),
  summary: (id) => request(`/api/analytics/${id}/summary`, { auth: true }),
  timeseries: (id, days = 30) =>
    request(`/api/analytics/${id}/timeseries?days=${days}`, { auth: true }),
};

// --- QR (protected info only) ---
export const qrApi = {
  info: (id) => request(`/api/qr/${id}`, { auth: true }),
};

// --- Public (customer-facing) ---
export const publicApi = {
  getBusiness: (slug) => request(`/api/public/business/${slug}`),
  trackScan: (slug) => request(`/api/public/scan/${slug}`, { method: "POST" }),
  trackClick: (slug, type) =>
    request(`/api/public/click/${slug}`, { method: "POST", body: { type } }),
  submitFeedback: (slug, body) =>
    request(`/api/public/feedback/${slug}`, { method: "POST", body }),
};
