import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The client app uses 5173, so the admin dashboard gets its own port.
  server: { port: 5174, strictPort: true },
});
