import react from '@vitejs/plugin-react' //enable react support in vite, including Fast refresh
import { defineConfig } from 'vite' //helps to define and validate vite configuration

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],  server: { //this activates the react plugins 
    proxy: {
      '/api': 'http://localhost:5000',
      '/avatars': 'http://localhost:5000',
    },
  },
})
