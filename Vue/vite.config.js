import path from 'path'
import { resolve } from 'path'
import {fileURLToPath, URL} from 'url'

import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'

const pathSrc = path.resolve(__dirname, './')

// https://vitejs.dev/config/
export default defineConfig({
    /* OpenVue's InputNumber uses BigInt literals (0n) for exact decimal
       arithmetic. Vite 3's dev dependency optimizer hard-codes the
       ESBUILD "modules" target (chrome87/edge88/es2020/firefox78/safari13)
       regardless of build.target, and safari13 predates BigInt — so the
       optimizer refuses to pre-bundle openvue and the dev server crashes on
       startup. build.target:"esnext" below only covers the production build,
       so override the optimizer's target to match it. (esbuildOptions is
       spread after the optimizer's hard-coded target, so this override wins.) */
    optimizeDeps: {
        esbuildOptions: {
            target: 'esnext',
        },
    },
    plugins: [
        vue(),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./', import.meta.url))
        }
    },

    build: {
        chunkSizeWarningLimit: 3000,
        target: "esnext",
        outDir: '../Resources/assets/build/',
        rollupOptions: {
            output: {
                entryFileNames: `[name].js`,
                chunkFileNames: `[name].js`,
                assetFileNames: `[name].[ext]`
            },
        }
    },
    server: {
        watch: { usePolling: true, },
        port: 8368,
        hmr:{
            protocol: 'ws',
            host: 'localhost',

        }
    },
    define: {
        // enable hydration mismatch details in production build
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true'
    }
})
