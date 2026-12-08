# Complete CLI workflows

Select the verified CLI prefix once using [local development](local-development.md).
The `avileo` shorthand below means that same prefix; it is not an npm fallback
or a publication claim. Request `--json` on every invocation. Replace angle-bracket values only
with identifiers returned by an earlier read. Never invent IDs or put a secret
in a command or input file.

Run the business context gate first. A successful envelope has `ok: true`; a
failure has `ok: false` and a safe error code. Stop on authentication,
permission, mode, validation, or conflict errors. Retryable remote failures use
exit code `2`; non-retryable authorization or validation failures use exit code
`3`.

## Read commands

Use reads before mutations and keep list queries bounded.

```sh
avileo business show --json
avileo business profile show --json
avileo catalog product list --limit 25 --offset 0 --json
avileo catalog product get <PRODUCT_ID> --json
avileo catalog variant list <PRODUCT_ID> --json
avileo catalog variant get <VARIANT_ID> --json
avileo catalog category list --json
avileo catalog category get <CATEGORY_ID> --json
avileo catalog tag list --json
avileo catalog tag get <CATEGORY_ID> --json
avileo catalog asset list --limit 25 --offset 0 --json
avileo catalog asset get <ASSET_ID> --json
avileo catalog inventory get <VARIANT_ID> --json
avileo catalog inventory movements <VARIANT_ID> --limit 25 --offset 0 --json
```

## JSON input rules

- Represent money, quantity, and stock values as JSON strings such as `"12.50"`
  or `"-2"`, never JSON numbers.
- Use only IDs returned by the CLI. Galleries accept at most eight unique
  references. Product updates may mix local `file` sources and existing `asset`
  sources in `images`; paths are resolved locally, never sent to the API.
- Direct product and variant payloads never include a tenant ID, key, source
  URL, or retry identifier. Unknown fields are rejected.
- Store temporary payloads outside source control and omit supplier-sensitive
  data that the operation does not need.

## Business profile

`business profile show` returns the mode-aware field definitions, persisted
values, missing keys, and required-field completeness. Use only returned keys
and value types. A profile update file contains the values directly:

```json
{
  "publicDescription": "Café de especialidad para hogares y oficinas.",
  "targetCustomer": "Personas que preparan café en casa o en el trabajo."
}
```

Preview the diff, create a proposal, wait for explicit approval in Avileo, and
then apply the returned operation ID:

```sh
avileo business profile update --from profile-update.json --json
PROPOSAL_FILE="$(mktemp)"
avileo business profile update --from profile-update.json --apply --json | tee "$PROPOSAL_FILE"
jq -r '.data.approvalUrl' "$PROPOSAL_FILE"
```

Copy the literal `approvalUrl` parsed from the complete JSON response. Never
construct it from the operation ID or replace its origin. If the terminal
truncated the proposal response, query `operation status <APPROVAL_ID> --json`
and parse `.data.approvalUrl` before showing the link.

Only after the human approves that exact URL:

```sh
avileo operation apply <APPROVAL_ID> --json
avileo business profile show --json
```

The read requires `business:read`; the proposal requires `catalog:write`.
Changing any value after approval requires a new proposal.

## Products and variants

A product may include its initial variants:

```json
{
  "name": "Café de origen",
  "unit": "unidad",
  "basePrice": "18.00",
  "description": "Café tostado para venta minorista.",
  "imageAssetIds": ["<ASSET_ID>"],
  "variants": [
    {
      "name": "250 g",
      "unitQuantity": "250",
      "price": "18.00",
      "costPrice": "11.50"
    }
  ]
}
```

Preview, describe the exact result, obtain explicit approval, then apply:

```sh
avileo catalog product create --from product.json --json
avileo catalog product create --from product.json --apply --json
avileo catalog product update <PRODUCT_ID> --from update.json --json
avileo catalog product update <PRODUCT_ID> --from update.json --apply --json
avileo catalog product deactivate <PRODUCT_ID> --json
avileo catalog product deactivate <PRODUCT_ID> --apply --json
avileo catalog variant create <PRODUCT_ID> --from variant.json --json
avileo catalog variant create <PRODUCT_ID> --from variant.json --apply --json
avileo catalog variant reorder <PRODUCT_ID> --from reorder.json --json
avileo catalog variant reorder <PRODUCT_ID> --from reorder.json --apply --json
```

An update may include only changed fields. Nullable fields can be cleared with
`null`. For galleries, omit both image fields to preserve the existing gallery;
`images: []` (or legacy `imageAssetIds: []`) explicitly clears it. Never combine
both fields. A reorder payload must contain the complete current variant permutation:

```json
{ "variantIds": ["<VARIANT_ID_A>", "<VARIANT_ID_B>"] }
```

## Categories and tags

Category payloads use `name` and optional `color`. Tag payloads require both.
Read the target and preserve assignment guards before update or deletion.

```sh
avileo catalog category create --from category.json --json
avileo catalog category create --from category.json --apply --json
avileo catalog tag update <TAG_ID> --from tag.json --json
avileo catalog tag update <TAG_ID> --from tag.json --apply --json
```

## Images

For a product update, prefer one complete gallery proposal over separate asset
uploads. In `gallery.json`, include two local files and any asset to retain:

```json
{
  "images": [
    { "kind": "file", "path": "./photos/front.jpg" },
    { "kind": "file", "path": "./photos/detail.png" },
    { "kind": "asset", "assetId": "<EXISTING_ASSET_ID>" }
  ]
}
```

```sh
avileo catalog product get <PRODUCT_ID> --json
avileo catalog product update <PRODUCT_ID> --from gallery.json --json
avileo catalog product update <PRODUCT_ID> --from gallery.json --apply --json
# Show the literal returned approvalUrl; wait for approval in Avileo
avileo operation status <APPROVAL_ID> --json
avileo catalog product update <PRODUCT_ID> --apply --approval-id <APPROVAL_ID> --json
avileo catalog product get <PRODUCT_ID> --json
```

The complete array replaces the gallery in order; the first entry is the cover.
All JSON and files validate before any upload: JPEG, PNG, WebP or GIF signatures,
up to 5 MiB each and eight unique gallery references. Without `--apply` there
is no upload or proposal. With it, files stage once and one operation is proposed.
Apply **without `--from`** so the CLI uses the approved canonical payload without
reuploading or silently ignoring changed files. A changed payload needs a new
proposal. Generic `operation apply` does not apply product updates.

The backend binds staged image hashes and expiry to the approval, copies
approved images into permanent assets, and cleans eligible server temporaries
through its cleanup queue/job. Neither local files nor permanent copies are
deleted by that job. See [Images and galleries](images.md) for standalone asset
uploads and URL imports; direct product updates do not accept URL sources.

## Inventory

Inventory writes require `inventory:write`. Read the current snapshot first.
An adjustment applies a signed delta; a set protects against stale writes with
`expectedQuantity`.

```json
{ "quantity": "-2", "reason": "Conteo físico" }
```

```json
{
  "quantity": "24",
  "expectedQuantity": "26",
  "reason": "Conteo físico confirmado"
}
```

```sh
avileo catalog inventory adjust <VARIANT_ID> --from adjust.json --json
avileo catalog inventory adjust <VARIANT_ID> --from adjust.json --apply --json
avileo catalog inventory set <VARIANT_ID> --from set.json --json
avileo catalog inventory set <VARIANT_ID> --from set.json --apply --json
```

## Durable bulk import

Use at most 100 structured products per preview. Products match automatically
only by an explicit product ID or stored external reference, never merely by
similar name or SKU.

```sh
avileo catalog import preview --from import.json --json
avileo catalog import apply <IMPORT_ID> --json
avileo catalog import apply <IMPORT_ID> --apply --json
avileo catalog import status <IMPORT_ID> --json
```

Review and approve the returned durable preview before apply. Use exactly its
`importId`; target changes after preview become conflicts instead of silent
updates.
