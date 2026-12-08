# Local development and package resolution

Package source and API target are separate decisions. Resolve both before the
first authentication command, then keep them unchanged for the session.

## Choose one CLI command

Use this priority order:

1. Preserve an already selected, working host command or project wrapper. Verify
   it with `auth status --json` and `business show --json`; do not replace it
   merely because another reference shows an `npx` fallback.
2. When the current workspace is the Elena Tech source checkout, or the user has
   supplied its exact root, use the local CLI and workspace SDK.
3. Otherwise require the operator's verified published version and artifact
   supporting this contract. This checkout's `0.3.2` is not a verified published
   fallback. Without that evidence, stop; do not guess a version or use `latest`.

Never guess a checkout path or scan unrelated home directories. For the local
source path, first build the SDK because its package exports point to `dist`:

```sh
bun run --cwd "$AVILEO_MONOREPO_ROOT" --filter @tarileo/avileo-sdk build
bun --cwd "$AVILEO_MONOREPO_ROOT/apps/avileo/agent-cli" src/index.ts business show --json
```

The local CLI imports `@tarileo/avileo-sdk` through the Bun workspace, so this
invocation tests the local CLI and local Agent SDK together. Treat the complete
`bun --cwd ... src/index.ts` portion as the CLI prefix for every later command.
The `avileo` shorthand in this skill and its references means that exact selected
prefix. It is not a package installation command or proof of public availability.

## Choose the API target independently

The SDK defaults to production. A local package does not imply a local backend.
`auth login` and `auth configure` accept `--base-url <origin>`: the CLI
validates it (HTTPS, or HTTP only for local development hosts), uses it for
device pairing, and pins it with the saved credential. Prefer the explicit flag
whenever the portal, operator, or test instructions name an origin.

`AVILEO_AGENT_BASE_URL` remains the advanced override: set it to the confirmed
backend URL before `auth login` or `auth configure` so the origin is pinned
with the credential. An explicit `--base-url` wins over it. Later commands
fail with `CLI_ORIGIN_CONFLICT` when the variable points to a different origin
than the pinned credential; clear the variable or re-authenticate, and never
move an existing key to another host. Use a reachable Tailscale URL when the
human will open or verify it from another device, and first confirm the
service listens on all interfaces.

After authentication, run `auth status --json` and `business show --json` with
the same CLI prefix and confirm the reported `baseUrl`. Stop if the
credential, business, or API target differs from the one the user selected.
Never silently fall back from a failed local backend to production.

## Public SDK in another local application

This private catalog skill does not put the Agent SDK in a browser. When handing
a storefront to `avileo-storefront`, preserve the same source decision:

- inside the Elena Tech Bun workspace, depend on `@tarileo/avileo-sdk` with
  `workspace:*`;
- from an external app, use `file:<verified-path-to-apps/avileo/sdk>` only when
  the user supplied or confirmed that checkout, and build the local SDK first;
- without a confirmed source checkout, install the pinned published SDK.

Verify the installed package resolves to the intended workspace or file path.
Package linking and `VITE_AVILEO_API_URL` configuration are independent; local
SDK code must not silently call the production API.
