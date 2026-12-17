import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as ChildProcess from "effect/process/ChildProcess";
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner";

import * as DesktopEnvironment from "./DesktopEnvironment.ts";
import { makeComponentLogger } from "./DesktopObservability.ts";

const { logInfo, logWarning } = makeComponentLogger("desktop-codex-lb");
const context = ["--context", "desktop-linux"];
const inspectArgs = [
  ...context,
  "container",
  "inspect",
  "--format",
  "{{.State.Status}}",
  "codex-lb",
];

export const start = Effect.fn("desktop.codexLb.start")(function* () {
  const environment = yield* DesktopEnvironment.DesktopEnvironment;
  if (environment.platform !== "win32") return;
  const autoStart = yield* Config.Boolean("RASCODE_CODEX_LB_AUTOSTART").pipe(
    Config.withDefault(true),
  );
  if (!autoStart) return;

  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const docker = (args: ReadonlyArray<string>) =>
    ChildProcess.make("docker.exe", args, { stdin: "ignore", stderr: "ignore" });
  const inspect = spawner.string(docker(inspectArgs)).pipe(
    Effect.map((out) => out.trim()),
    Effect.timeout("5 seconds"),
    Effect.option,
    Effect.map(Option.filter((status) => status !== "")),
  );
  let state = yield* inspect;
  if (Option.isNone(state)) {
    const desktopContext = yield* spawner
      .exitCode(docker(["context", "inspect", "desktop-linux"]))
      .pipe(
        Effect.timeout("5 seconds"),
        Effect.orElseSucceed(() => -1),
      );
    if (desktopContext !== 0) return;

    const engine = yield* spawner
      .exitCode(docker([...context, "info", "--format", "{{.ServerVersion}}"]))
      .pipe(
        Effect.timeout("5 seconds"),
        Effect.orElseSucceed(() => -1),
      );
    if (engine === 0) return;

    const started = yield* spawner.exitCode(docker(["desktop", "start", "--timeout", "60"])).pipe(
      Effect.timeout("65 seconds"),
      Effect.orElseSucceed(() => -1),
    );
    if (started !== 0) {
      yield* logWarning("Docker Desktop could not be started for CodexLB");
      return;
    }
    state = yield* inspect;
  }
  if (Option.isNone(state) || !["created", "exited"].includes(state.value)) return;

  const started = yield* spawner
    .exitCode(docker([...context, "container", "start", "codex-lb"]))
    .pipe(
      Effect.timeout("20 seconds"),
      Effect.orElseSucceed(() => -1),
    );
  if (started === 0) yield* logInfo("Started the CodexLB container");
  else yield* logWarning("Could not start the CodexLB container");
});
