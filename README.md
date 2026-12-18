<p align="center">
  <img src="./assets/prod/t3-black-web-icon-192x192.png" width="88" height="88" alt="RasCode logo" />
</p>

<h1 align="center">RasCode</h1>

<p align="center">
  <strong>Run coding agents and track every CodexLB subscription in one place.</strong><br />
  A <a href="https://github.com/pingdotgg/t3code">T3 Code</a> fork with built-in <a href="https://github.com/Soju06/codex-lb">CodexLB</a> limits and automatic Docker startup on Windows.
</p>

<p align="center">
  <a href="#codexlb-on-windows"><img src="./docs/user/images/setup-codexlb.png" width="177" alt="Set up CodexLB" /></a>
  <a href="#run-from-source"><img src="./docs/user/images/run-from-source.png" width="183" alt="Run from source" /></a>
  <a href="#build-the-windows-installer"><img src="./docs/user/images/build-windows.png" width="194" alt="Build for Windows" /></a>
</p>

<p align="center">
  <img src="./docs/user/images/codexlb-limits.png" width="864" alt="CodexLB example with two Plus accounts, reset times and an average of 58% left in the five-hour window and 38% left for the week." />
</p>

Open **Usage → Limits → CodexLB** to see the limits each account reports and when they reset. **Total remaining** shows separate five-hour and weekly averages. Each account counts equally in the windows it reports.

## CodexLB on Windows

Use [RasCode Desktop from source](#run-from-source) or a [Windows build](#build-the-windows-installer). Start [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) in Linux container mode.

> [!TIP]
> **Already using CodexLB?** Keep your container and its data volume. If it’s stopped, run `docker --context desktop-linux start codex-lb`. Then [check your limits](#2-check-your-limits). You can keep your current Codex configuration.

### 1. Start CodexLB

> [!WARNING]
> This setup disables [dashboard authentication](https://soju06.github.io/codex-lb/authentication/). Anyone who can reach the dashboard has admin access. Use it only on a trusted personal machine. Keep both ports bound to `127.0.0.1` and never forward them to a network.

For a first install, run this once in PowerShell.

```powershell
docker --context desktop-linux run --detach --name codex-lb `
  --publish 127.0.0.1:2455:2455 --publish 127.0.0.1:1455:1455 `
  --mount source=codex-lb-data,target=/var/lib/codex-lb `
  --env CODEX_LB_DASHBOARD_AUTH_MODE=disabled `
  ghcr.io/soju06/codex-lb:latest
```

Open [the local dashboard](http://127.0.0.1:2455), choose **Add account** and sign in to each account you want to use. The [Docker volume](https://soju06.github.io/codex-lb/deployment/docker/) keeps your accounts across restarts.

On later launches, RasCode Desktop can start Docker Desktop and the existing `codex-lb` container in the `desktop-linux` context.

### 2. Check your limits

Open **Usage → Limits** in RasCode. The **CodexLB** section appears once the dashboard returns at least one account. If Docker was still starting, click **Refresh limits**.

**You can stop here if you only want to see limits.** This panel works independently of chat routing and needs no proxy API key.

<details>
<summary><strong>Missing accounts, a custom port or a standalone server?</strong></summary>

RasCode requests `GET /api/accounts` without a dashboard session. If your dashboard requires sign-in, keep it protected and check limits in the dashboard. A proxy API key cannot sign you into the dashboard.

Windows Desktop checks `http://127.0.0.1:2455` by default. For a standalone server, set `RASCODE_CODEX_LB_URL` on the machine running RasCode before startup. For a custom port, update both URLs in the chat configuration too.

| Environment variable               | Effect                                                                 |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `RASCODE_CODEX_LB_URL`             | Set a local HTTP or HTTPS origin, for example `http://127.0.0.1:2455`. |
| `RASCODE_CODEX_LB_ENABLED=false`   | Disable the limits panel integration.                                  |
| `RASCODE_CODEX_LB_AUTOSTART=false` | Disable Docker and container startup on Windows.                       |

</details>

### 3. Route Codex chats through CodexLB (optional)

1. In CodexLB, enable **Settings → API Key Auth**. Open **API Keys → Create** to [generate a key](https://soju06.github.io/codex-lb/api-keys/).
2. In RasCode, open **Settings → Providers** and select your [Codex CLI instance](./docs/user/providers-codex.md). Under **Environment → Add variable**, enter `CODEX_LB_API_KEY`, paste the key and keep **Sensitive** enabled.
3. Edit `%USERPROFILE%\.codex\config.toml` on the machine running Codex. If the instance uses a custom `CODEX_HOME`, edit `config.toml` there. Place `model_provider` above the first table and merge any existing tables.

```toml
model_provider = "codex-lb"

[features]
api_key_model_discovery = true

[model_providers.codex-lb]
name = "openai"
base_url = "http://127.0.0.1:2455/backend-api/codex"
model_catalog_url = "http://127.0.0.1:2455/backend-api/codex/models"
env_key = "CODEX_LB_API_KEY"
wire_api = "responses"
supports_websockets = true
```

Restart RasCode, start a new thread and choose a model available to your CodexLB accounts. If you also run Codex in a terminal with the same configuration, [set the variable in that environment](https://soju06.github.io/codex-lb/client-setup/#with-api-key-auth) too. Keep the key out of `config.toml` and Git.

## Working in RasCode

- **Follow running chats.** On desktop and web, **Working** sits above **Pinned** and **Active**. Ungrouped, unpinned chats return to **Active** when they finish or need your input.
- **Start without a repository.** Choose **New thread → No project** or press <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>N</kbd> on Windows. Keep the RasCode data directory outside Git for this mode.
- **Switch agents.** Use Codex, Claude Code, OpenCode and other providers with your existing accounts. Mobile clients can connect to the same RasCode server.

## Run from source

Install Git and [Vite+](https://viteplus.dev/guide/). Vite+ uses the Node.js version pinned in [package.json](./package.json).

```sh
git clone -c core.longpaths=true https://github.com/da1loks/RasCode.git
cd RasCode
vp install
vp run dev:desktop
```

For the web client, run `vp run dev` and open the pairing URL printed in the terminal. See the [development guide](./docs/operations/00_development.md#first-checkout) for ports and local data directories.

## Build the Windows installer

For a prebuilt installer, check [GitHub Releases](https://github.com/da1loks/RasCode/releases) for `Rascode-<version>-x64.exe`. The [Windows release workflow](./docs/operations/03_release.md#rascode-windows-releases) produces unsigned x64 installers without a bundled WSL runtime.

Follow the [source setup](#run-from-source) through `vp install`. You’ll also need [Rust, Python 3 and Visual Studio Build Tools](./docs/operations/00_development.md#windows-installer-prerequisites). For Windows x64, run these commands in PowerShell.

```powershell
rustup target add x86_64-pc-windows-msvc
vp run dist:desktop:win:x64
```

Find the installer in `release/`. The packaged app uses `~/.rascode` by default. If you use a custom profile, keep `RASCODE_HOME` pointed at the same directory across upgrades to retain your projects, history and settings.

---

RasCode is an independent fork of [T3 Code](https://github.com/pingdotgg/t3code) and is unaffiliated with T3 Tools, Inc. The source is available under the [MIT License](./LICENSE).
