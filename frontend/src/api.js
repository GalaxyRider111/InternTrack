export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Server error: ${res.status}`);
  }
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

export function fetchCategories() {
  return request("/categories");
}
