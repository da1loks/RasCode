# Install Rascode

Rascode runs coding agents on your computer (or server) and lets you control them from the desktop app, web app, or mobile app. Install Rascode on the machine where your agents will run first.

## Requirements

You need at least one installed, authenticated coding agent (provider) before starting a thread. You can launch Rascode first and set up providers from the [Welcome page](./welcome-page.md) or **Settings → Providers**.

## Command line

Build from a Rascode checkout with the dependencies in the [development runbook](../operations/00_development.md#first-checkout).

```sh
vp install
vp run --filter rascode build
node apps/server/dist/bin.mjs
```

If you have Rascode release archives, set `RASCODE_RELEASE_REPOSITORY` to their GitHub repository and run the installer in this checkout. For a mirror, set `RASCODE_RELEASE_BASE_URL` and `RASCODE_VERSION` instead.

```sh
RASCODE_RELEASE_REPOSITORY=owner/repo sh ./scripts/install.sh
```

```powershell
$env:RASCODE_RELEASE_REPOSITORY = 'owner/repo'
.\scripts\install.ps1
```

Run `rascode` to start the server and open the web app. Use `rascode serve` to run without a browser, `rascode pair` to connect to a running server, and `rascode --help` to list commands.

### Intel Macs

Use a Rascode desktop build or run the server from source on an Intel Mac.

## Desktop app

Run `vp run dev:desktop` in the checkout to launch Electron. The platform packaging commands are in the [development runbook](../operations/00_development.md).

### The `rascode` command

Packaged desktop builds install the `rascode` command. Manage it under **Settings ? About ? rascode command**. Run `rascode app ./my-project` to open a project in the desktop app.

### Windows Subsystem for Linux

Select a WSL distro in **Settings ? Sharing & access** to work inside that distro. A Windows installer that bundles the Linux runtime supports WSL without downloading a separate server.

## Mobile app

Follow the [mobile build guide](../internals/13_mobile-development.md) to build the Expo or Nitro client for iOS or Android. Pair the app with your server using [remote access](./remote-access.md).

## Providers

Open **Settings → Providers** (web or desktop), select the environment, and enable the providers you use. Installation and sign-in always happen on the **environment's machine**.

| Provider         | Install and authenticate                                                                                                                | Guide                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Codex**        | **Set up** on the Welcome page installs [Codex CLI](https://developers.openai.com/codex/cli) and signs in, or run `codex login`.        | [Codex](./providers-codex.md)             |
| **Claude**       | **Set up** on the Welcome page installs [Claude Code](https://claude.com/product/claude-code) and signs in, or run `claude auth login`. | [Claude](./providers-claude.md)           |
| **Grok Build**   | Enable Grok Build and sign in in Settings, or set `CURSOR_API_KEY`.                                                                     | [Grok Build](./providers-grok.md)         |
| **Antigravity**  | **Set up** on the Welcome page installs Google's CLI (or the managed runtime) and signs in with Google.                                 | [Antigravity](./providers-antigravity.md) |
| **OpenCode**     | Install [OpenCode](https://opencode.ai) and run `opencode auth login`.                                                                  | [OpenCode](./providers-opencode.md)       |
| **Kiro**         | Install [Kiro CLI](https://kiro.dev/docs/cli/) and run `kiro-cli login`.                                                                | [Kiro](./providers-kiro.md)               |
| **Pi**           | Install [Pi](./providers-pi.md) (Node.js 22.19+) and run `pi` → `/login`.                                                               | [Pi](./providers-pi.md)                   |
| **Muse Code**    | Install [Muse Code](https://dev.meta.ai/docs/muse-code) and run `muse login`.                                                           | [Muse Code](./providers-muse.md)          |
| **fx**           | Install [fx](https://fx.sh) and run `fx login`.                                                                                         | [fx](./providers-fx.md)                   |
| **ACP Registry** | Add GitHub Copilot and other agents in **Settings → Providers → Add provider → Show more**.                                             | [ACP](./providers-acp.md)                 |

- **Binary path**: If a CLI isn't on the server's `PATH` (common with version managers), set **Binary path** in the provider's settings.
- **Updates**: Click **Update now** on outdated provider cards (supports Homebrew, mise `latest`, npm/pnpm/Yarn/Bun/Volta/Vite+, or the CLI's own updater; update Nix, Chocolatey, or pinned mise installs manually).
- **Multiple instances**: Add extra provider instances for separate accounts, API keys, or custom endpoints (mark secret env vars as sensitive).

### Provider check timeouts

If a working CLI times out during Rascode's readiness check, increase its probe deadline (in milliseconds) in the server's environment (or systemd override / `service.env`) and restart:

```bash
RASCODE_CODEX_PROBE_TIMEOUT_MS=60000 RASCODE_CLAUDE_PROBE_TIMEOUT_MS=60000 rascode serve
```

| Provider     | Environment variable                   |
| ------------ | -------------------------------------- |
| Codex        | `RASCODE_CODEX_PROBE_TIMEOUT_MS`        |
| Claude       | `RASCODE_CLAUDE_PROBE_TIMEOUT_MS`       |
| Grok Build   | `RASCODE_CURSOR_PROBE_TIMEOUT_MS`       |
| Antigravity  | `RASCODE_ANTIGRAVITY_PROBE_TIMEOUT_MS`  |
| Kiro         | `RASCODE_KIRO_PROBE_TIMEOUT_MS`         |
| fx           | `RASCODE_FX_PROBE_TIMEOUT_MS`           |
| Pi           | `RASCODE_PI_PROBE_TIMEOUT_MS`           |
| Muse Code    | `RASCODE_MUSE_PROBE_TIMEOUT_MS`         |
| OpenCode     | `RASCODE_OPENCODE_PROBE_TIMEOUT_MS`     |
| ACP Registry | `RASCODE_ACP_REGISTRY_PROBE_TIMEOUT_MS` |

## Next steps

- [User guide index](./README.md): overview of how Rascode works.
- [Working with threads](./thread-sidebar.md): start tasks and organize parallel work.
- [Permission modes](./permission-modes.md): control when agents ask before acting.
- [Remote access](./remote-access.md): connect from another device.
- [Updating Rascode](./updating.md): keep apps, servers, and providers up to date.
