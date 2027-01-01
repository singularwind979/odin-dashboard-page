# Admin Dashboard

A responsive admin dashboard layout, built as my solution to [The Odin Project's Admin Dashboard project](https://www.theodinproject.com/lessons/intermediate-html-and-css-admin-dashboard).

## Tech stack

- HTML5
- CSS3
- TypeScript, compiled to ES modules with `tsc`

## Getting started

Install dependencies and compile the TypeScript sources:

```bash
npm install
npm run build   # compile src/ into dist/
```

For development, recompile on change:

```bash
npm run dev
```

## Scripts

- `npm run dev` — compile TypeScript and watch for changes
- `npm run build` — clean `dist/` and compile TypeScript
- `npm run clean` — remove `dist/`
- `npm run type` — type-check without emitting
- `npm run lint` / `npm run lint:fix` — run ESLint
- `npm run format` / `npm run format:fix` — check or apply Prettier (TypeScript/JavaScript only)
- `npm run check` — run type, lint, and format checks
- `npm run fix` — apply lint and format fixes

## Project structure

```text
.
├── index.html            # Page entry point
├── emmets/
│   └── index.emmet       # Structural specification (Emmet SSOT)
├── styles/
│   ├── entry.css         # Stylesheet framework entry point
│   ├── tokens/           # Design tokens, split by value domain
│   │   ├── boxes.css
│   │   ├── typos.css
│   │   ├── colors.css
│   │   ├── fonts.css
│   │   ├── icons.css
│   │   └── layouts.css
│   ├── elements/         # Defaults for bare elements, split by role
│   │   ├── base.css
│   │   ├── content.css
│   │   └── interactive.css
│   ├── assets/           # Resource classes, split by resource
│   │   ├── fonts.css
│   │   └── icons.css
│   └── utilities/        # Single-purpose classes, split by operation
│       ├── colors.css
│       ├── typos.css
│       ├── boxes.css
│       └── layouts.css
├── assets/
│   ├── ui/
│   │   ├── fonts/        # Font files
│   │   └── icons/        # Icon files
│   └── media/
│       ├── images/       # Image files
│       └── videos/       # Video files
├── src/
│   └── index.ts          # TypeScript entry point
├── dist/
├── tsconfig.json
└── package.json
```

## Status

Page layout and styling are implemented.

## License

ISC
