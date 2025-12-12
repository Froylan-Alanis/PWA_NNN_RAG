import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon.png"],
      manifest: {
        name: "NNN",
        short_name: "NNNRAG",
        description: "Sistema clínico NANDA-NIC-NOC para enfermería.",
        theme_color: "#0d6efd",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }
        ]
      }
    })
  ],
  // ⬇️ Esto hace que Vite escuche en 0.0.0.0 y te muestre el "Network" URL
  server: {
    host: true,        // 0.0.0.0 (expuesto en la LAN)
    port: 5173,
    strictPort: true,
  },
  // Opcional: para "vite preview" en LAN también
  preview: {
    host: true,
    port: 5173,
    strictPort: true,
  }
})
