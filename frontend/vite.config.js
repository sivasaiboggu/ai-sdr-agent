var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Direct hash links can fetch their route alongside the app entry.
var preloadInitialRoute = {
    name: 'preload-initial-route',
    transformIndexHtml: {
        order: 'post',
        handler: function (_html, _a) {
            var _b, _c;
            var bundle = _a.bundle;
            if (!bundle)
                return;
            var routes = {};
            for (var name_1 in bundle) {
                var output = bundle[name_1];
                if (output.type !== 'chunk' || !output.isDynamicEntry)
                    continue;
                var page = (_c = (_b = output.facadeModuleId) === null || _b === void 0 ? void 0 : _b.match(/\/src\/pages\/([A-Za-z]+)\.tsx$/)) === null || _c === void 0 ? void 0 : _c[1];
                if (!page)
                    continue;
                routes[page.toLowerCase()] = __spreadArray([output.fileName], output.imports.filter(function (name) {
                    var imported = bundle[name];
                    return (imported === null || imported === void 0 ? void 0 : imported.type) === 'chunk' && !imported.isEntry;
                }), true);
            }
            return [{
                    tag: 'script',
                    injectTo: 'head',
                    children: "{\n          const route = location.hash.slice(2).split(/[?/]/, 1)[0];\n          const files = ".concat(JSON.stringify(routes), ";\n          for (const file of Object.hasOwn(files, route) ? files[route] : []) {\n            const link = document.createElement('link');\n            link.rel = 'modulepreload';\n            link.crossOrigin = 'anonymous';\n            link.href = './' + file;\n            document.head.append(link);\n          }\n        }"),
                }];
        },
    },
};
// Dev only: the frontend calls relative `/api/*` (see src/lib/data.ts).
// The proxy strips the `/api` prefix because the backend serves its
// routes bare (`/chat`, `/campaigns`, `/approve`) as well as under
// `/api/*`. Without the rewrite, `/api/chat` proxied to a backend path
// that did not exist and every dashboard call 404'd.
// The localhost target below only affects `npm run dev`; production
// builds never contain it (the frontend uses VITE_API_URL instead).
// `base: './'` — the build emits relative asset paths, so the same
// dist works served from a domain root (Vercel), a subpath (GitHub
// Pages) and opened straight from disk (file://) for local review.
// With the default absolute base, a file:// render loaded nothing.
export default defineConfig({
    base: './',
    build: { cssMinify: false },
    plugins: [react(), preloadInitialRoute],
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: 'http://localhost:8000',
                changeOrigin: true,
                rewrite: function (path) { return path.replace(/^\/api/, ''); },
            },
        },
    },
});
