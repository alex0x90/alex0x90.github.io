# Repository Guidelines

## Project Structure & Module Organization

This portfolio is a React 19 application written in TypeScript and built with Vite. `src/main.tsx` mounts the application; `src/App.tsx` composes the page and manages the dark/light theme. Keep reusable UI in `src/components/` (`CodeView` highlights the portfolio files, `Terminal` runs the visitor commands), profile content and project links in `src/data/profile.ts`, and shared styles in `src/styles/index.css`. `index.html` contains metadata and font imports. Build output goes to `dist/`; do not edit it directly. No dedicated test or static asset directories currently exist.

## Build, Test, and Development Commands

- `npm ci`: install the exact dependencies recorded in `package-lock.json`.
- `npm run dev`: start Vite with hot reload for local development.
- `npm run build`: run the TypeScript project checks and generate production files in `dist/`.
- `npm run preview -- --host 127.0.0.1 --port 4173`: serve the production build locally; rebuild after source changes.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, semicolons, and trailing commas, following existing files. Name React components and their files in PascalCase, such as `About.tsx`; use camelCase for functions and variables, uppercase names for shared constants, and kebab-case for CSS classes. Keep profile copy (the README, projects, writing and contact files) in the data module. Reuse CSS variables for colors and typography so the dark and light themes remain consistent. TypeScript strict mode is enabled; there is no configured linter or formatter.

## Testing Guidelines

No automated test framework, test script, or coverage threshold is configured. Run `npm run build` before submitting changes. Manually check desktop and mobile layouts, keyboard focus, external links, and dark/light theme switching (and persistence after reload). If adding automated tests, document the runner and naming convention alongside the new setup.

## Commit & Pull Request Guidelines

This directory has no Git history from which to infer commit conventions. Use concise, imperative messages, such as `Improve About section readability`. Pull requests should explain the change, include validation performed, link relevant issues when available, and provide screenshots for visible UI changes. Avoid committing `node_modules/`, `dist/`, TypeScript build metadata, or credentials.
