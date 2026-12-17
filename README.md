<p align="center">
  <img src="./assets/prod/t3-black-web-icon-192x192.png" width="112" height="112" alt="RasCode logo" />
</p>

# RasCode

RasCode is an unofficial fork of T3 Code built around **CodexLB integration**. Use Codex through your local CodexLB gateway and see all of its reported subscriptions in **Usage → Limits → CodexLB**. Each account shows color-coded five-hour and weekly limits and reset times when available. The summary averages the remaining percentages across the accounts that report each window. On Windows, RasCode can also start Docker Desktop and an existing `codex-lb` container when the app opens. [T3 Code](https://github.com/pingdotgg/t3code) · [CodexLB](https://github.com/Soju06/codex-lb)

## Quick setup with CodexLB on Windows

### 1. Start CodexLB and add your accounts

Start Docker Desktop in Linux container mode. If `codex-lb` already exists, keep its data volume and run `docker --context desktop-linux start codex-lb` if it is stopped. For a first install, run this in PowerShell. The dashboard is local to this PC and its ports are bound to `127.0.0.1`. [CodexLB Docker guide](https://soju06.github.io/codex-lb/deployment/docker/)

```powershell
docker --context desktop-linux run --detach --name codex-lb `
  --publish 127.0.0.1:2455:2455 --publish 127.0.0.1:1455:1455 `
  --mount source=codex-lb-data,target=/var/lib/codex-lb `
  --env CODEX_LB_DASHBOARD_AUTH_MODE=disabled `
  ghcr.io/soju06/codex-lb:latest
```

Open `http://127.0.0.1:2455`, choose **Add account**, and sign in to each ChatGPT account you want CodexLB to use. The named Docker volume stores the accounts across container restarts. On later launches, RasCode Desktop can start the existing container automatically. [CodexLB getting started](https://soju06.github.io/codex-lb/getting-started/)

### 2. Route Codex chats through CodexLB

In the CodexLB dashboard, enable **Settings → API Key Auth**, then create a key in **API Keys → Create**. Save it as a Windows user environment variable named `CODEX_LB_API_KEY`. RasCode needs to inherit that variable when it starts. [CodexLB API keys](https://soju06.github.io/codex-lb/api-keys/)

Install or update the Codex CLI, then merge these settings into `~/.codex/config.toml` on the machine running Codex. On Windows, that is `%USERPROFILE%\.codex\config.toml` by default. If the RasCode Codex instance specifies a `CODEX_HOME`, edit `config.toml` in that directory. Put `model_provider` before the first table header and merge any existing tables. [CodexLB client setup](https://soju06.github.io/codex-lb/client-setup/#codex-cli-ide-extension) · [RasCode Codex settings](./docs/user/providers-codex.md)

```toml
model_provider = "codex-lb"

[model_providers.codex-lb]
base_url = "http://127.0.0.1:2455/backend-api/codex"
model_catalog_url = "http://127.0.0.1:2455/backend-api/codex/models"
env_key = "CODEX_LB_API_KEY"
name = "openai"
supports_websockets = true
wire_api = "responses"
```

Restart RasCode, choose **Codex** in the new chat's model picker, and select a model your CodexLB accounts support. If your config pins `model`, make sure that model is available through CodexLB. [CodexLB model discovery](https://soju06.github.io/codex-lb/client-setup/#model-discovery-in-the-codex-app)

### 3. Check limits in RasCode

Open **Usage → Limits → CodexLB**. RasCode reads the local dashboard at `http://127.0.0.1:2455` by default on Windows Desktop. The limits panel reads `GET /api/accounts` without a dashboard session, so it works with the password-free dashboard in the loopback-only setup above. For an existing dashboard that requires sign-in, keep its authentication settings and use the dashboard to view accounts if the RasCode panel cannot read them.

For a different local port or a standalone RasCode server, set `RASCODE_CODEX_LB_URL` to the CodexLB origin before starting the server. If you also route chats through it, update both URLs in `config.toml`.

| Environment variable               | Purpose                                             |
| ---------------------------------- | --------------------------------------------------- |
| `RASCODE_CODEX_LB_URL`             | Loopback HTTP or HTTPS origin for the limits panel. |
| `RASCODE_CODEX_LB_ENABLED=false`   | Turn off the limits panel integration.              |
| `RASCODE_CODEX_LB_AUTOSTART=false` | Turn off Docker and container startup on Windows.   |

## Other features

- **Working chats at the top.** On desktop and web, **Working** appears above pinned and active chats. A chat returns to **Active** when it finishes or needs you.
- **Chats without a project.** Choose **No project** from **New thread** or press `Ctrl+Alt+N` on Windows. RasCode stores the workspace under its data directory, which must be outside a Git checkout for this mode.
- **More coding agents.** Use Claude Code, OpenCode, and other providers with your existing accounts. Mobile clients can connect to the same RasCode server.

## Run from source

Install Git and Vite+. The repository pins the Node.js version in [`package.json`](./package.json).

```sh
git clone -c core.longpaths=true https://github.com/da1loks/RasCode.git
cd RasCode
vp install
vp run dev
```

Open the pairing URL printed by the dev runner for web. To run the Electron client, use `vp run dev:desktop`. The development guide covers setup and local data directories. [Vite+ setup](https://viteplus.dev/guide/), [RasCode development guide](./docs/operations/00_development.md#first-checkout).

## Build the Windows installer

On Windows x64, install Rust, Python 3, and Visual Studio Build Tools. [Windows build prerequisites](./docs/operations/00_development.md#windows-installer-prerequisites).

```powershell
vp run dist:desktop:win:x64
```

The installer is written to `release/`. Attach it separately when creating a GitHub Release. The inherited release workflows target the upstream repository.

The packaged app uses `~/.rascode` by default. Set `RASCODE_HOME` before launch to reuse a custom data directory across upgrades.

## License and attribution

The source is available under the [MIT License](./LICENSE). RasCode is an independent project with no affiliation with T3 Tools, Inc.
