// All HTTP requests live here; components never call fetch directly.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// Shared helper: sends JSON and throws if the response is not 2xx
async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    throw new Error(`Server error: ${res.status}`);
  }
  // 204 No Content has no body
  return res.status === 204 ? null : res.json();
}

export function fetchInternships() {
  return request("/internships");
}

export function fetchInternship(id) {
  return request(`/internships/${id}`);
}

export function createInternship(internship) {
  return request("/internships", { method: "POST", body: JSON.stringify(internship) });
}

export function updateInternship(id, changes) {
  return request(`/internships/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteInternship(id) {
  return request(`/internships/${id}`, { method: "DELETE" });
}
