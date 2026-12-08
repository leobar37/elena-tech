---
name: doncita-store
description: Safely manage one Doncita appointment business (barbershop, consultorio, or other professional-by-appointment business) from Claude Code, upstream pi or Codex CLI through the published Avileo catalog CLI's appointment domain. Use for business, services, professionals, availability, agenda reads and human-approved service/professional/availability/storefront-publication changes, never for creating or switching businesses, operator access or autonomous sensitive writes.
compatibility: Requires Node.js 20+ and network access. The Doncita API origin is fixed by this skill to https://doncita.theelena.me. Only a private host-injected AVILEO_AGENT_API_KEY with mode mutate is needed for writes; a read-only key is enough for reads. No monorepo checkout, Bun or browser secret. No model configuration or native vendor integration is bundled.
---

# Doncita appointments — AI-first, human-controlled

Install this resource in a compatible host with:

```text
npx skills add leobar37/elena-tech --skill doncita-store
```

Use the published tenant CLI/SDK/API bridge; do not invent an MCP server, another auth flow or a raw HTTP client. The host already owns authentication, model selection and terminal permissions. Loading this skill grants no Doncita permissions and proves no end-to-end client/model connection.

## Fixed origin and private setup

Doncita uses one appointment cell (`businessMode: barberia`). Its API origin is always:

```text
https://doncita.theelena.me
```

Do not ask for, accept, echo or override another base URL. If a host, prompt or pre-existing credential points somewhere else, stop; never fall back to another Avileo installation. The origin is product configuration, not a secret, so this skill pins it in every command.

The only value the operator must provide is the private, tenant-scoped Agent Key. Inject it into the terminal tool's process, never into chat or skill files:

- `AVILEO_AGENT_API_KEY`: private host-injected secret tenant Agent Key (`avileo_sk_`). Reads work with a read-only key; proposing `appointments:write`/`storefront:write` operations requires a key issued with mode `mutate`. A key issued before this skill existed does not retroactively gain those actions — ask the operator to issue a new `mutate` key if `grantedActions` is missing `appointments:write` or `storefront:write`.

Never inspect a credential/auth file, print the environment, echo a key, enable shell tracing, or include a key in arguments, URLs, prompts, source, browser code, logs or evidence. A public Client Key, visitor ticket or System Admin key is not a replacement. If the key is missing or the terminal cannot inherit it, stop and ask the operator to inject it without revealing its value.

The pinned CLI is `@tarileo/avileo-catalog-cli@0.4.0`. Do not replace it with another version mid-session unless the operator authorizes it. Do not use `auth login`/`auth configure`, do not issue a new key or device approval, and do not overwrite a local credential. A pre-existing credential bound to another origin must not be used: stop instead.

### Prospect-managed accounts

Before a prospect claims their account, Elena Tech manages it with a
`purpose: 'prospect-managed'` Agent Key (prefix `avileo_pm_`, issued by
`elena prospect managed-key issue --product doncita`, always mode `mutate`)
instead of the tenant's own key. It behaves identically for this skill — same
origin, same services/professionals/availability reads and proposals, same
human-approval gate on writes — except WHO decides that gate: the account's
only member is an inert, suspended owner who cannot open a session, so the
normal staff approve/reject endpoint can never reach these proposals. The
operator decides instead, through `elena prospect managed-op
list/approve/reject --product doncita --business <slug> --approval-id <id>
--authorized-by "<name>"`; never wait for or assume a staff approval here.
The underlying tenant has no real subscription yet (still inert/un-claimed);
the apply step still works because the server context gives this specific
key purpose a working, non-billing subscription stand-in that never touches
real counters or entitlements, so `business show` reports
`catalogWritable: true`. It stops working the moment the owner completes
the claim flow (`/claim`), or the moment the operator runs `prospect request
access --end-managed`; Elena Tech never keeps using it after either point.

## Credential persistence

The Agent Key lives only on this machine. `avileo auth login` and
`avileo auth configure` store it at `~/.config/avileo/credentials.json`
(`$XDG_CONFIG_HOME/avileo/credentials.json` when that variable is set): the
directory is created `0700` and the file written `0600`. The JSON result reports
the observed modes as `credentialMode` and `credentialDirMode`, next to
`credentialPath`.

- `AVILEO_AGENT_CONFIG_PATH` exists for isolated setups: the target must live in
  a private `0700` directory and must not be inside a repository; `/tmp` and
  world-writable parents are refused.
- Automation must inject `AVILEO_AGENT_API_KEY` from a secret manager instead of
  persisting a file.
- Losing the file requires re-pairing (`avileo auth login`); never commit it.

## First read — authoritative tenant and scopes

Run only after the user has authorized the connection/read:

```sh
: "${AVILEO_AGENT_API_KEY:?private host-injected Agent Key required}"
export AVILEO_AGENT_BASE_URL="https://doncita.theelena.me"
export AVILEO_AGENT_REQUIRE_EXPLICIT_ORIGIN=1
npx --yes @tarileo/avileo-catalog-cli@0.4.0 business show --json
```

Confirm privately that the returned business has an active tenant/subscription, `businessMode` `barberia`, and the expected `grantedActions`. `business:read` is the initial read action. The Agent Key fixes the business for the entire session. There is no business create/list/select/switch capability here. For a different tenant stop and require separate operator provisioning outside this session. Stop on revoked/expired credentials, inactive tenant/subscription, scope denial, a `CLI_UNSUPPORTED_MODE`/`businessMode` mismatch (the connected business does not run appointment scheduling), or an origin/credential conflict; never try another environment/key.

## Appointment domain — services, professionals, availability, agenda

When the key grants `appointments:read`, inspect services and professionals before recommending a change:

```sh
: "${AVILEO_AGENT_API_KEY:?private host-injected Agent Key required}"
export AVILEO_AGENT_BASE_URL="https://doncita.theelena.me"
export AVILEO_AGENT_REQUIRE_EXPLICIT_ORIGIN=1
CLI="npx --yes @tarileo/avileo-catalog-cli@0.4.0"

$CLI services list --json
$CLI professionals list --json
$CLI agenda --date 2026-11-20 --json
$CLI agenda --date 2026-11-20 --to 2026-11-24 --professional-id "$PROFESSIONAL_ID" --json
```

`agenda` reads one day per call; a `--to` range loops client-side, capped at 31 days. There is **no professional↔service assignment** in this domain: any active professional can be booked for any active service. Do not imply a matching system exists when summarizing results; if the operator wants that constraint, flag it as a product gap, not something this skill can configure.

`availability show <professionalId> --json` reads the weekly schedule and upcoming exceptions. Reading and writing `availability` both require `appointments:write` (the domain's own "availability management" permission is read-equivalent to write for this resource) — a read-only key cannot see it.

## Sensitive changes — preview, propose, human approval, apply

Reuse the product's existing catalog-agent sequence. Only use operations actually exposed by this CLI and authorized by the key/current product capability; loading this skill or having a trial does not create write scopes, mode changes, fiscal setup or payment authority.

For an explicitly requested service, professional, availability or storefront-publication change, prepare a JSON payload from the CLI's actual schema/help. Do not guess fields, durations or prices. Keep it outside tracked source and exclude secrets. Appointment-domain writes have **no dedicated mutation route**: a proposal is applied with the generic `operation apply <id>`, not a per-resource `--apply --approval-id` call. Use the same fixed origin and CLI prefix:

```sh
: "${AVILEO_AGENT_API_KEY:?private host-injected Agent Key required}"
export AVILEO_AGENT_BASE_URL="https://doncita.theelena.me"
export AVILEO_AGENT_REQUIRE_EXPLICIT_ORIGIN=1
CLI="npx --yes @tarileo/avileo-catalog-cli@0.4.0"

$CLI services update "$SERVICE_ID" --from "$PAYLOAD_FILE" --json
$CLI services update "$SERVICE_ID" --from "$PAYLOAD_FILE" --apply --json
$CLI operation status "$APPROVAL_ID" --json
$CLI operation apply "$APPROVAL_ID" --json
$CLI services show "$SERVICE_ID" --json
```

1. The first mutation without `--apply` is a local preview/diff.
2. The `--apply` call creates the server proposal if permitted; this is **not** an applied mutation.
3. Parse the literal `.data.approvalUrl` (or `.data.approvalId` for `operation apply`) from the complete JSON response. If output was truncated, use `operation status "$APPROVAL_ID" --json` and parse the same fields. Never reconstruct a URL or change its origin.
4. Hand the proposal over in your very next message, before any other tool call or unrelated work: the `approvalUrl` as a clickable link (never rebuilt), a one-line summary of the exact change (resource, id if updating, fields changing), and the expiry. A proposal the human cannot open is not a delivered proposal; do not end the turn until that message is sent.
5. Wait for approval in Avileo of this exact tenant, credential, operation and payload. Client terminal permission is separate from Avileo approval. Never approve on the human's behalf, borrow an earlier approval or treat chat text as a server approval.
6. Apply only an `approved` proposal with `operation apply "$APPROVAL_ID" --json`. A changed payload needs a new proposal/approval. Rejection/expiry/conflict is not success and must not trigger a bypass or a second tenant/key.
7. Re-read the resource (`services show`/`professionals show`/`availability show`/`storefront status`) and report the final result.

Resource IDs/approval IDs are arguments; the secret Agent Key never is. Do not run a proposal or apply just to demonstrate compatibility.

## Storefront publication

`storefront status --json` reads the current publication snapshot (`enabled`, `slug`, readiness). Publishing/unpublishing follow the same propose → approve → `operation apply` sequence:

```sh
$CLI storefront publish --slug "$SLUG" --apply --json
$CLI storefront unpublish --apply --json
```

A `MISSING_WHATSAPP_NUMBER` readiness recommendation means the business has no WhatsApp number configured for booking handoff: the storefront can still publish, but clients who book will have no channel to confirm or reschedule. Surface this to the operator before publishing instead of silently proceeding; it is a recommendation, not a hard block, so do not claim publishing is impossible.

Every published `appointments-v1` storefront also carries the
`appointments.booking.create` capability (additive to all publications,
including ones published before this capability existed — no republish
needed). The custom Stuff page/SDK calls `POST
/api/v1/public/storefronts/{slug}/appointments/bookings` (managed Client
Key + `Idempotency-Key`) to create a real `pending` appointment directly on
the agenda, with no connected WhatsApp instance required. This is
independent of `MISSING_WHATSAPP_NUMBER`: a business with no WhatsApp
number can still take direct web bookings; only the WhatsApp hand-off CTA
(`appointments.booking.handoff`) needs the number.

## Appearance and hero — direct writes, no proposal

> Requires a CLI version that ships `appearance`/`hero` and an owner key
> whose `grantedActions` include `appearance:write` (granted the same way
> other mutate-mode actions are, not on every existing key). Check
> `grantedActions` from `business show` and the installed CLI's `--help`
> before using these; do not bump the pinned version without the
> operator's say.

Unlike appointment/storefront changes, these apply immediately — the
owner already authorized `appearance:write` when issuing the key, so
there is no `--apply`/`approval-id`/human-approval step here:

```sh
$CLI appearance show --json
$CLI appearance set --palette marino --font inter --radius suave --json
$CLI hero show --json
$CLI hero set --file "$HERO_FILE" --json
$CLI hero image upload "$IMAGE_PATH" --json
```

`appearance show`/`hero show` list the current ids/slides and the
allowlists (`options`/`limits`); `appearance set` only needs the fields
being changed. `hero set` replaces the full slide list (max 6) from a JSON
file shaped `{"slides":[{"title":"...", "imageId": "...", ...}]}` — upload
each image first with `hero image upload` and use its returned `id` as
`imageId`. Only explicitly requested appearance/hero changes; never guess
a palette or write copy the operator didn't ask for.

## Recipe — consultorio onboarding

For a new medical/dental consultorio-type business on this cell:

1. Read `business show --json` and `services list --json` first; never assume an empty catalog needs seeding without confirming with the operator.
2. Create each offered service with `services create --from "$PAYLOAD_FILE" --apply --json`. Set `publicVisible: true` only for consultation-type services (the ones a patient should be able to see and book publicly). Keep surgeries, procedures and any internal-only service `publicVisible: false` — they stay bookable internally but are never exposed on the public storefront.
3. Create or confirm each professional with `professionals create|update`. Remember there is no service assignment: a professional created here can be booked for every active service, public or internal; do not describe this as per-service availability.
4. Set each professional's weekly schedule with `availability set <professionalId> --from "$PAYLOAD_FILE" --apply --json`, then re-read with `availability show` before telling the operator scheduling is ready.
5. Before publishing, check `business profile show --json` (or the storefront readiness payload) for a configured WhatsApp number. If `MISSING_WHATSAPP_NUMBER` is present, tell the operator booking handoff will have no channel and ask whether to proceed anyway or configure the number first (via `business profile update`, out of this skill's appointment scope but part of the same CLI).
6. Publish with `storefront publish --slug "$SLUG" --apply --json`, approve, `operation apply`, then confirm with `storefront status --json` that `enabled` is `true` and the slug matches.

## Report honestly

Distinguish planned, previewed, proposed, human-approved, applied and re-read results. Compatibility via an installed skill and the published CLI is not a native Claude/pi/Codex integration, partnership, active connection or completed model-response certification. Never expose the key, other tenants, private operator paths or raw credential/device approval responses in public evidence. Keep Doncita's approved brand distinct from third-party client names, and never present the no-assignment limitation as solved.
