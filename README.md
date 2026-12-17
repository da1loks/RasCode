# RasCode

RasCode is an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code). It gives coding agents such as Codex, Claude Code, and OpenCode a shared desktop and web interface. Agents run on your machine with your existing accounts, and mobile clients can connect to the same server.

## Highlights

- **CodexLB in Usage.** See every subscription reported by your local CodexLB instance under **Usage → Limits**. Each account shows its five-hour and weekly allowance as color-coded bars. The summary averages the remaining percentages across the accounts that report each window.
- **CodexLB startup on Windows.** RasCode Desktop can start Docker Desktop and bring up an existing `codex-lb` container on its `desktop-linux` context.
- **Working chats at the top.** On desktop and web, **Working** appears above pinned and active chats. A chat returns to **Active** when it finishes or needs you.
- **Chats without a project.** Choose **No project** from **New thread** or press `Ctrl+Alt+N` on Windows. RasCode stores the workspace under its data directory, which must be outside a Git checkout for this mode.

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

## Configure CodexLB

On Windows desktop, RasCode reads CodexLB at `http://127.0.0.1:2455` by default. Set the following environment variables before launching RasCode if your local setup differs.

| Variable                           | Purpose                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| `RASCODE_CODEX_LB_URL`             | Set a different loopback HTTP or HTTPS origin. RasCode reads `/api/accounts` from it. |
| `RASCODE_CODEX_LB_ENABLED=false`   | Turn off the CodexLB Usage integration.                                               |
| `RASCODE_CODEX_LB_AUTOSTART=false` | Turn off Windows Docker and container startup.                                        |

## License and attribution

The source is available under the [MIT License](./LICENSE). RasCode is an independent project with no affiliation with T3 Tools, Inc.
