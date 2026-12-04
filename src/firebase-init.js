if (import.meta.env.VITE_FIREBASE_CONFIG && !window.__firebase_config) {
  window.__firebase_config = import.meta.env.VITE_FIREBASE_CONFIG;
}
