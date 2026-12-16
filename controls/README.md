# Grace City Presenter control plane

Standalone Node scripts that give Grace City Presenter (this FreeShow fork) an
AI-drivable control surface. They talk to the app over its existing REMOTE
socket.io server (port 5510, `API:<action>` channels), so they add no new
inbound port to the running app. Credit to Churchfront's MCP / "Presentation
API" / config-safeguard patterns for the shape.

All scripts run with plain `node` from the repo root (needs `npm install`
first so `socket.io-client` and `express` are present).

## Pieces

- `lib/guard.mjs` - pure "tools don't guess" rules: explicit booleans, unique
  name matching (never guess), destructive-action confirmation, 1-based index
  conversion.
- `lib/client.mjs` - guarded socket.io client: `call(action, data)` and
  `guardedCall(action, data, { confirm })`, serialized so responses correlate.
  `makeActions(client)` has friendly wrappers.
- `mcp-server.mjs` - stdio MCP server (newline-delimited JSON-RPC 2.0). Works
  with any MCP client (Claude, Cursor, other agents). One tool per action;
  destructive tools require `confirm: true`.
- `ppcompat.mjs` - ProPresenter-compatible REST surface. Read endpoints map to
  the app; write endpoints with no honest mapping answer 501 instead of faking.
- `follow.mjs` - Follow ProPresenter: read-only poll of ProPresenter's
  `/v1/presentation/active`, mirroring the slide onto Presenter.

## Run

```sh
# 1. Start the app (as normal). It listens on REMOTE 5510.
# 2. MCP server (register this command in your MCP client):
node controls/mcp-server.mjs
# env: FS_CONTROL_URL (default http://127.0.0.1:5510), FS_REMOTE_PASSWORD

# 3. ProPresenter-compatible REST (loopback by default):
node controls/ppcompat.mjs          # default http://127.0.0.1:10705
# env: PP_COMPAT_PORT, PP_COMPAT_HOST, PP_COMPAT_TOKEN (bearer), FS_CONTROL_URL

# 4. Follow ProPresenter:
node controls/follow.mjs --pp http://10.1.10.223:1025 --interval 2000
```

## ProPresenter compat coverage

Implemented: `GET /version`, `GET /v1/libraries`, `GET /v1/presentation/active`,
`GET|POST /v1/presentation/:id/trigger[?index=N]`.

Not implemented (explicit 501): playlist, theme and message writers. These need
a renderer-side mapping that does not exist yet; the layer refuses to fake a
success.

## Security

The REMOTE server has no auth unless a remote password is set; these clients
connect on loopback. `ppcompat` binds 127.0.0.1 by default and accepts an
optional bearer token (`PP_COMPAT_TOKEN`). ProPresenter's own 1025 is the one
that listens on 0.0.0.0 at the church and still needs a firewall rule (see the
EDI plan), not these scripts.

## Tests

`npx vitest run --config config/testing/vitest.config.ts control`
