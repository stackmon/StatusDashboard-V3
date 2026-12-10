# StatusDashboard V3

## How To Run

1. Install [Node.js](https://nodejs.org/en/download/package-manager/current) above v24.
2. Run CMD `corepack enable`.
3. Run CMD `pnpm install`.
4. Run CMD `pnpm dev`.

## Build

`pnpm build` needs `SD_BACKEND_URL`, `SD_CLIENT_ID`, `SD_AUTHORITY_URL` and `SD_PROJECT_ID` in the
environment and fails when one of them is empty. `pnpm start` serves the output of the last build.

`SD_NAME` names the deployment in the header, `SD_APP_NAME` names the app it is installed as and what
the install toast offers, and the full name every title and the web manifest carry is derived from it.
`SD_APP_NAME` falls back to `SD_NAME Status`, so every deployment keeps its own entry on the home
screen, in the browser title and in the install UI instead of sharing one.

## Authentication

The SPA is a public OIDC client of the Zitadel project and runs the authorization code flow with
PKCE itself; there is no backend in the token path.

| Variable           | Value                                                              |
| ------------------ | ------------------------------------------------------------------ |
| `SD_AUTHORITY_URL` | Zitadel issuer, e.g. `https://zitadel.example.com`                 |
| `SD_CLIENT_ID`     | client id of the SPA application in that project                   |
| `SD_PROJECT_ID`    | project id, the same value the backend uses as `SD_OIDC_CLIENT_ID` |

The application in Zitadel has to be registered with:

- application type _User Agent_, authentication method _None_, response type `code`, grant types
  `authorization_code` and `refresh_token`;
- redirect URI `${origin}/signin-oidc` and post logout redirect URI `${origin}/` for every origin the
  build is served from;
- **JWT** access tokens, otherwise the backend cannot verify them offline;
- _Assert Roles on Authentication_ for the access and the ID token.

The build asks for the `sd_creators`, `sd_operators` and `sd_admins` role scopes, for
`urn:zitadel:iam:org:project:id:<SD_PROJECT_ID>:aud` (the audience the backend validates) and for
`offline_access`, which is what makes the silent renewal of the access token work in the browser.

## Design system

The UI is built on a self-hosted React port of Telekom Scale 3.0.0-beta.162 in
`src/Components/Scale`, with Radix primitives for behaviour and Tailwind utilities for layout.

The port keeps the upstream `--telekom-*` and `--scl-*` custom properties and bundles the TeleNeo
Web fonts from `src/Components/Scale/shared/fonts`; `@telekom/design-tokens` supplies the token
values at build time. No ODS or Scale runtime package is installed.

### Rules

- **Radix owns behaviour, the port owns the look.** Menus, dialogs, selects, tabs and popovers use
  Radix primitives inside `src/Components/Scale`; pages do not import `@radix-ui/*` directly.
- **Tailwind first.** Layout and spacing live in utilities. A component stylesheet is kept only for
  state matrices, pseudo-elements, keyframes and other rules Tailwind cannot express.
- **Tokens, not raw colours.** Colours, spacing and typography use `--telekom-*` and `--scl-*`
  variables.
- **DOM parity.** The port keeps the upstream host layer and the inner BEM layer so computed styles
  and the responsive breakpoints remain identical.

### Quality gates

`pnpm lint` and `pnpm typecheck` run locally and in the `check` workflow. `pnpm build` still needs the
`SD_*` environment variables listed above.
