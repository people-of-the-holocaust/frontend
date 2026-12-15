# People of the Holocaust

Web-based database for the People of the Holocaust Senior Design Project.
Built with React, TypeScript, Vite, and Leaflet.

[Visit the website](https://poth.cs.mu.edu).

## Development

```sh
npm ci
npm run dev
```

- `npm run build` — type-check and build the website into `dist/`.
- `npm run test:run` — run the test suite once.
- `npm run docs` — generate developer documentation into `docs/`.

## Developer documentation

After installing dependencies, generate and open the documentation:

```sh
npm run docs
open docs/index.html
```

TypeDoc reads the exported types, functions, and components in `src/data/`,
`src/components/`, `src/pages/`, and `src/App.tsx`. Its configuration is in
`typedoc.json`. Generated files in `docs/` are ignored by Git and are separate
from the website build and deployment. Documentation generation fails on
TypeDoc warnings, including broken documentation links.

### Project structure

| Location              | Purpose                                                               |
| --------------------- | --------------------------------------------------------------------- |
| `src/main.tsx`        | Mounts React into the HTML root and loads global styles.              |
| `src/App.tsx`         | Defines hash-based routes and the shared footer for static hosting.   |
| `src/pages/`          | Page layouts, data loading, search, filtering, and route-level state. |
| `src/components/`     | Navigation, lists, compact detail views, map, and shared controls.    |
| `src/data/types.ts`   | CSV record shapes, activity indexes, and map JSON types.              |
| `src/data/loaders.ts` | Fetches and parses CSV files with Papa Parse.                         |
| `src/data/indexes.ts` | Groups activities by normalized person or place IDs.                  |
| `public/data/`        | Static CSV and JSON datasets requested by the browser.                |
| `__tests__/`          | Application tests.                                                    |

### How the data flows

1. Pages request static data using `import.meta.env.BASE_URL`, so asset URLs
   work under the deployed site's base path.
2. `loadCSV` uses CSV headers as object keys and keeps values as strings.
   Its generic type describes expected data but does not validate it.
3. The People page searches and groups person records; cards link to profiles
   using the original `PersonRecord.Index`.
4. A profile loads people and activities in parallel. `buildActivityIndex`
   groups activities by `personSubjID`; the profile normalizes its person's ID
   with the same decimal parsing before lookup.
5. The Places page filters records and passes the same results and selection
   to the list and map. `buildPlaceIndex` supports activity lookup by `placeID`,
   but is not currently used by that page.
6. `MapView` plots records with valid coordinates. When no `places` prop is
   supplied, as on Home, it fetches `data/mapdata.json` instead.

`PersonDetails` and `PlaceDetails` are compact detail components; the current
profile and Places pages use their own layouts rather than these components.

### Writing comments

Place `/** ... */` comments directly above declarations. Explain purpose,
data relationships, assumptions, and non-obvious behavior rather than
repeating TypeScript types. Document component props on their exported prop
types, and use `@param`, `@returns`, `@remarks`, and `@example` when useful.

For example, an index helper's comment should explain which ID it groups by,
how IDs are normalized, and what happens when an ID is missing.

See the [TypeDoc comment guide](https://typedoc.org/documents/Comments.html)
and [configuration reference](https://typedoc.org/documents/Options.html).
