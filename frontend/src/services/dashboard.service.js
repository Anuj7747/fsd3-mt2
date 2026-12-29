import { apiRequest } from "./api.js";

export function getDashboard() {
  return apiRequest("/api/dashboard");
}
