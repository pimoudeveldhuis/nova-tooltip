import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: mode === 'production',
    lib: {
      entry: fileURLToPath(new URL('./resources/js/tool.js', import.meta.url)),
      name: 'NovaTooltip',
      formats: ['iife'],
      fileName: () => 'js/tool.js',
    },
    rolldownOptions: {
      external: ['vue', 'laravel-nova', 'laravel-nova-ui'],
      output: {
        globals: {
          vue: 'Vue',
          'laravel-nova': 'LaravelNova',
          'laravel-nova-ui': 'LaravelNovaUi',
        },
      },
    },
  },
}))
