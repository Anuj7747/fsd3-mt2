import { apiRequest } from "./api.js";

export function getItems(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });
  const query = params.toString();
  return apiRequest(`/api/items${query ? `?${query}` : ""}`);
}

export function getItem(id) {
  return apiRequest(`/api/items/${encodeURIComponent(id)}`);
}

export function createItem(item) {
  return apiRequest("/api/items", {
    method: "POST",
    body: JSON.stringify(item),
  });
}

export function updateItem(id, item) {
  return apiRequest(`/api/items/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(item),
  });
}

export function deleteItem(id) {
  return apiRequest(`/api/items/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
