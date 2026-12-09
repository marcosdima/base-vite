# CI/CD y Despliegue en GitHub Pages

Estado actual, configuración de workflows, uso de `VITE_BASE_PATH` y relación entre GitHub Actions y la rama `gh-pages`.

---

## 1. Resumen del Estado Actual

El repositorio tiene **dos workflows** en `.github/workflows/` y **una rama histórica de deploy** (`gh-pages`):

| Componente                | Archivo / Rama                                                    | Estado actual                        | Qué ejecuta / cuándo corre                                                                                                         |
| :------------------------ | :---------------------------------------------------------------- | :----------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **CI de Calidad**         | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)         | Configurado para `main`              | Corre en `push` y `pull_request` hacia `main`.                                                                                     |
| **Deploy a Pages**        | [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) | Activo en Actions                    | Corre en `push` a `main`, `feature/terminal-visualizer` y ejecución manual (`workflow_dispatch`).                                  |
| **Rama de deploy legacy** | Rama `gh-pages` + script `build:gh-pages`                         | Último commit `690ba2b` (18/11/2026) | Fue usada para un deploy estático manual con `dist/` antes de adoptar `actions/deploy-pages@v4`. **No la actualiza `deploy.yml`.** |

---

## 2. Pipeline de Integración Continua (`ci.yml`)

En cada `push` o `pull_request` sobre `main` (`.github/workflows/ci.yml`), GitHub Actions ejecuta sobre `ubuntu-latest` con `pnpm` y Node.js `24`:

1. `pnpm install --frozen-lockfile`
2. `pnpm run lint` (`eslint .`)
3. `pnpm run format:check` (`prettier --check .` — incluye `.ts`, `.tsx`, `.css` y `.md`)
4. `pnpm run typecheck` (`tsc --noEmit`)
5. `pnpm run test` (`vitest run`)
6. `pnpm run build` (`vite build`)

> **Equivalente local obligatorio:** `pnpm verify` ejecuta exactamente los mismos 5 pasos (`lint`, `format:check`, `typecheck`, `test`, `build`). También están activos los hooks locales de Husky:
>
> - `.husky/pre-commit`: corre `lint-staged` (`eslint --fix` + `prettier --write` sobre `*.{js,jsx,ts,tsx}`).
> - `.husky/commit-msg`: valida formato Conventional Commits con `@commitlint/cli`.

---

## 3. Pipeline de Publicación (`deploy.yml`) vs. Rama `gh-pages`

### Cómo publica actualmente `.github/workflows/deploy.yml`

1. Se dispara al hacer `push` a `main` o `feature/terminal-visualizer` (o manualmente con `workflow_dispatch`).
2. Compila el sitio con ruta base de proyecto en GitHub Pages:
   ```bash
   VITE_BASE_PATH=/base-vite/ pnpm run build
   cp dist/index.html dist/404.html
   ```
   - `VITE_BASE_PATH=/base-vite/` configura `base` en `vite.config.js` e `import.meta.env.BASE_URL` en `createBrowserRouter` (`src/app/router.tsx`) para que las rutas `/presentation`, `/inodes`, `/processes` y `/terminal` resuelvan bajo `/base-vite/`.
   - Copiar `index.html` a `404.html` permite que el reload directo de rutas SPA en GitHub Pages caiga en React Router en lugar de devolver 404.
3. Sube `./dist` como artifact de GitHub Pages (`actions/upload-pages-artifact@v3`) y lo publica con `actions/deploy-pages@v4` en el entorno **`github-pages`**.

### Importante sobre la rama `gh-pages` y `pnpm build:gh-pages`

- **Atención:** `deploy.yml` utiliza el flujo oficial moderno (**Source: GitHub Actions** en _Settings → Pages_), por lo que **no hace commit ni push sobre la rama `gh-pages`**.
- La rama `gh-pages` (`origin/gh-pages`, commit `690ba2b`: `chore: deploy compiled static site to gh-pages`) corresponde a la publicación manual inicial de `dist/` generada con `pnpm build:gh-pages` (`VITE_BASE_PATH=/base-vite/ vite build && cp dist/index.html dist/404.html && touch dist/.nojekyll`).
- **Cómo verificar qué está publicado hoy en GitHub:**
  - Si en GitHub (_Repository → Settings → Pages → Build and deployment → Source_) está seleccionado **GitHub Actions**, cada push a `feature/terminal-visualizer` o `main` actualiza automáticamente el sitio publicado mediante `deploy.yml`.
  - Si en _Settings → Pages_ siguiera seleccionado **Deploy from a branch (`gh-pages`)**, GitHub seguiría sirviendo la versión vieja del commit `690ba2b` aunque `deploy.yml` se ejecute correctamente. En ese caso corresponde cambiar el origen a **GitHub Actions** (opción recomendada para el flujo actual), o bien optar explícitamente por pushear `dist/` a `gh-pages`.

---

## 4. Brechas y Puntos de Mejora Observados

1. **`ci.yml` no corre en ramas `feature/*`:** Actualmente solo se dispara en `main`; al trabajar directamente en `feature/terminal-visualizer`, el CI de calidad no valida los pushes hasta que haya PR/merge a `main`. Conviene ampliar `ci.yml` o ejecutar siempre `pnpm verify` localmente antes de pushear.
2. **`deploy.yml` no bloquea por tests/lint:** El workflow de despliegue ejecuta `pnpm run build` directamente sin un job `needs: ci` ni pasos de `lint` / `test` / `typecheck`. Si se sube código roto a una rama vigilada, se desplegaría salvo que se agregue verificación previa en `deploy.yml`.
3. **Coexistencia confusa con la rama `gh-pages`:** Mantener la rama `gh-pages` congelada mientras `deploy.yml` usa `deploy-pages@v4` genera confusión sobre cuál es la fuente activa del sitio publicado; una vez confirmado en GitHub que _Pages Source = GitHub Actions_, la rama `gh-pages` y el script `build:gh-pages` pueden documentarse como legado o retirarse si ya no se usan despliegues manuales por rama.
