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

The UI is built on the Telekom One Design System (ODS) 3.2 and Radix, with no second design language in
the tree.

| Package | Role |
| ------- | ---- |
| `@telekom-ods/react-ui-kit` | Buttons, inputs, tables, banners, dialogs, the logo and the footer |
| `@telekom-ods/react-icons` | Every icon, including the coloured status indicators |
| `@telekom-ods/design-tokens` | Colour/typography/spacing variables and the TeleNeo woff2 files |

`@telekom-ods` is published to the Telekom JFrog only, so `pnpm install` needs a token for that scope in
your user-level npm config — the committed `.npmrc` declares the registry and nothing else:

```
npm config set //artifactory.devops.telekom.de/artifactory/api/npm/one-design-system-npm/:_authToken=<token>
```

CI authenticates with `secrets.NPM_AUTH_TOKEN`.

### Rules

- **Radix owns behaviour, ODS owns the look.** Menus, drawers, modals and popovers are Radix primitives
  wrapped in `src/Components/Ui`; they are styled exclusively with ODS tokens. Pages never import
  `@radix-ui/*` directly.
- **Standard controls stay ODS.** Buttons, text fields, dropdowns and tables are used as shipped. When a
  component cannot express what the screen needs (a service/region matrix, a tinted status chip, a
  dismissable notification with a surface), `src/Components/Ui` builds it from ODS tokens instead of
  bending the component.
- **Semantic utilities only.** `src/index.css` maps the ODS variables onto the Tailwind scale once
  (`bg-ods-surface`, `text-ods-text-recessive`, `rounded-ods-md`, …). Raw `var(--colours-*)` references
  belong in that mapping, not in components. The one exception is a component that has to derive a
  colour from the surface at runtime, such as the tinted `Ui/EventTag`, which mixes a functional tone
  with the page background; it keeps those expressions in one table instead of spreading them.
- **ODS CSS is unlayered.** An unlayered rule always beats Tailwind's layered utilities, so a utility
  applied to an ODS component's own element needs the `!` suffix to win; layout belongs on a wrapper.
- **Fonts.** TeleNeo is bundled from the design tokens package and the three core weights are preloaded
  from the emitted bundle by the `sd3-font-preload` Vite plugin. There is no third-party font origin.

### Quality gates

`pnpm lint`, `pnpm typecheck` and `pnpm test` run locally and in the `check` workflow. `pnpm build`
still needs the `SD_*` environment variables listed above.
