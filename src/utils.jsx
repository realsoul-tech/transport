// src/utils.js
export function isAdmin() {
  return localStorage.getItem("userRole") === "admin";
}
