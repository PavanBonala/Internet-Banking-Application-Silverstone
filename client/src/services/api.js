const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function request(path, method = "GET", body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export function loginUser({ userId, password }) {
  return request("/api/auth/login", "POST", {
    userId: Number(userId),
    password,
  });
}

export function verifyOtp({ userId, otp }) {
  return request("/api/auth/verify-otp", "POST", {
    userId: Number(userId),
    otp,
  });
}

export function registerCustomer(payload) {
  return request("/api/customers/register", "POST", payload);
}

export function forgotPasswordRequest(payload) {
  return request("/api/auth/forgot-password", "POST", {
    userId: Number(payload.userId),
    newPassword: payload.newPassword,
    confirmPassword: payload.confirmPassword,
  });
}

export function forgotPasswordVerify(payload) {
  return request("/api/auth/forgot-password/verify", "POST", {
    userId: Number(payload.userId),
    otp: payload.otp,
  });
}

export function requestApi(path, method = "GET", body) {
  return request(path, method, body);
}
