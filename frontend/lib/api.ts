const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("kopdesa_token");
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    if (res.status === 401) {
      clearToken();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    const body = await res.json().catch(() => ({}));
    const errorMessage = body.error 
      ? (typeof body.error === "string" ? body.error : JSON.stringify(body.error)) 
      : `Request gagal (${res.status})`;
    throw new Error(errorMessage);
  }

  return res.json();
}

export function saveToken(token: string) {
  localStorage.setItem("kopdesa_token", token);
}

export function clearToken() {
  localStorage.removeItem("kopdesa_token");
}

export function isLoggedIn() {
  return Boolean(getToken());
}
