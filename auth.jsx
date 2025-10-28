// src/utils/auth.js
export function getAuth() {
  return localStorage.getItem("auth"); // "doctor" or "patient" or null
}

export function login(role) {
  localStorage.setItem("auth", role);
}

export function logout() {
  localStorage.removeItem("auth");
}