// All API calls centralized here
const BASE = import.meta.env.VITE_API_URL || "/api";

const getToken = () => localStorage.getItem("adminToken");

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: getToken(),
});

export const login = async (password) => {
  const res = await fetch(`${BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data;
};

export const fetchApplications = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}/applications?${query}`, { headers: headers() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
};

export const approveOne = async (id) => {
  const res = await fetch(`${BASE}/approve/${id}`, { method: "PUT", headers: headers() });
  if (!res.ok) throw new Error("Approve failed");
};

export const rejectOne = async (id) => {
  const res = await fetch(`${BASE}/reject/${id}`, { method: "PUT", headers: headers() });
  if (!res.ok) throw new Error("Reject failed");
};

export const bulkApprove = async (ids) => {
  const res = await fetch(`${BASE}/bulk-approve`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error("Bulk approve failed");
  return res.json();
};

export const bulkReject = async (ids) => {
  const res = await fetch(`${BASE}/bulk-reject`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error("Bulk reject failed");
  return res.json();
};

export const autoApprove = async () => {
  const res = await fetch(`${BASE}/auto-approve`, { method: "PUT", headers: headers() });
  if (!res.ok) throw new Error("Auto approve failed");
  return res.json();
};

export const deleteOne = async (id) => {
  const res = await fetch(`${BASE}/applications/${id}`, { method: "DELETE", headers: headers() });
  if (!res.ok) throw new Error("Delete failed");
};

export const migrateDuration = async () => {
  const res = await fetch(`${BASE}/migrate-duration`, { method: "PUT", headers: headers() });
  if (!res.ok) throw new Error("Migration failed");
  return res.json();
};
