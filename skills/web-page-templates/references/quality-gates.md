# Quality gates (definition of done)

A page is **not done** when it renders. It is done when every gate below passes,
in order. Gates are run from the app root (e.g. `apps/stuff/elite-coffee`,
`apps/avileo/site-template`), never assumed.

## 1. Static gates

```bash
bun install
bun run typecheck   # tsc --noEmit
bun run test        # vitest run
bun run build       # vite build (production)
```

All three must exit `0`. Do not run them in parallel with edits in flight — run
once, on the frozen tree.

## 2. Secrets hygiene (post-build)

Scan the emitted `dist/`, not the source. Fail closed: any hit is a blocker.

- No `avileo_sk_`, `sak_`, or private key material of any kind.
- Only the publishable `avileo_pk_` Client Key may ship, and only via env or
  runtime config — never concatenated into source.
- No tenant API origin, no `:5201` dev API, no `localhost` / `127.0.0.1` /
  `10.0.2.2` URL baked into the bundle.
- Every remaining absolute URL must be a tenant-independent library/namespace
  constant (allow-list it, like the model test below).

**Model implementations** — mirror these in the new site:

- `apps/avileo/site-template/tests/dist-secrets.test.ts` — builds production,
  then walks `dist/` asserting no dev host, no `avileo_pk_`, no dev API origin,
  and an allow-list of permitted hosts (`www.w3.org`, `json-schema.org`,
  `react.dev`, `github.com`, `motion.dev`, `wa.me`).
- `apps/avileo/site-template/tests/source-policy.test.ts` — asserts the emitted
  source only references supported vendored runtime modules and matches the
  `GENERATED_SITE_SOURCE_POLICY` dependency allow-list.

## 3. Real-browser verification

A green build is not visual proof. Open the built site in a real browser:

- Load the production preview, not just `vite dev`.
- Check every section renders with real (or explicitly demo) config.
- Check Loading / Error / Empty states are reachable and correct.
- Check keyboard: skip-link, `:focus-visible`, tab order, ≥44px tap targets.
- Check reduced motion: OS-level "reduce motion" disables reveals/parallax.
- Check responsive breakpoints and that no image is missing (R2 manifest).

## 4. Preview over Tailscale

Never share `localhost` / `127.0.0.1` — the user opens links from other devices.

1. Bind the preview server to all interfaces:
   `vite preview --host 0.0.0.0 --port <port>`.
2. Confirm the bind: `ss -tlnp | grep <port>` must show `0.0.0.0:<port>`.
3. Share the Tailscale address: `tailscale ip -4` → `http://100.x.y.z:<port>/`.
4. If the server binds only loopback, fix the bind or warn — never fall back to
   a `localhost` link.

## 5. Gate table

| Gate | Command / check | Pass condition |
| --- | --- | --- |
| Types | `bun run typecheck` | exit 0 |
| Tests | `bun run test` | exit 0, no skips |
| Build | `bun run build` | exit 0, `dist/` emitted |
| Secrets | dist secret scan (model: `tests/dist-secrets.test.ts`) | no private key / API URL / dev host |
| Source policy | `tests/source-policy.test.ts` | dependency allow-list satisfied |
| Browser | real browser on production preview | sections, states, a11y, motion |
| Preview | `ss -tlnp \| grep <port>` + Tailscale IP | bound `0.0.0.0`, reachable off-host |

## Anti-patterns

- Declaring done after `vite dev` alone.
- Sharing a `localhost` / `127.0.0.1` link.
- Skipping the dist scan because "source looks clean".
- Treating a visual-only change as needing no browser pass.
