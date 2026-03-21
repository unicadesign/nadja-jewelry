import { defineConfig } from 'vite';
import { resolve } from 'path';
import { cpSync, existsSync } from 'fs';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        products: resolve(__dirname, 'products.html'),
        product: resolve(__dirname, 'product.html'),
        auth: resolve(__dirname, 'auth.html'),
        profile: resolve(__dirname, 'profile.html'),
        checkout: resolve(__dirname, 'checkout.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
  plugins: [
    {
      name: 'copy-static-assets',
      closeBundle() {
        // Copy component HTML files and assets that are loaded via fetch()
        const copies = [
          ['components', 'dist/components'],
          ['assets', 'dist/assets'],
          ['admin/components', 'dist/admin/components'],
        ];
        for (const [src, dest] of copies) {
          if (existsSync(src)) {
            cpSync(src, dest, { recursive: true });
          }
        }
      }
    }
  ]
});
