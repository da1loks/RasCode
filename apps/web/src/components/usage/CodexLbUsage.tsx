import type { HttpQuotaAccount } from "@rascode/contracts";
import { remainingPercent } from "@rascode/shared/usageLimits";
import { formatResetsIn } from "@rascode/shared/usageLimitsCopy";
import { T, useGT, useMessages } from "gt-react";

import { cn } from "../../lib/utils";

type QuotaAccount = typeof HttpQuotaAccount.Type;
type QuotaWindow = QuotaAccount["windows"][number];

function codexLbTotals(accounts: readonly QuotaAccount[]) {
  const totals = {
    session: { sum: 0, count: 0 },
    weekly: { sum: 0, count: 0 },
  };
  for (const account of accounts) {
    for (const kind of ["session", "weekly"] as const) {
      const window = account.windows.find((entry) => entry.kind === kind);
      if (!window) continue;
      totals[kind].sum += 100 - window.usedPercent;
      totals[kind].count += 1;
    }
  }
  return totals;
}

function QuotaBar({ remaining }: { readonly remaining: number | null }) {
  const color =
    remaining === null
      ? ""
      : remaining < 20
        ? "bg-error"
        : remaining < 50
          ? "bg-warning"
          : "bg-success";
  return (
    <div
      aria-hidden
      className={cn(
        "h-1.5 overflow-hidden rounded-full bg-muted",
        remaining === 0 && "bg-error/20",
      )}
    >
      {remaining !== null && remaining > 0 ? (
        <div className={cn("h-full rounded-full", color)} style={{ width: `${remaining}%` }} />
      ) : null}
    </div>
  );
}

function QuotaReading({
  label,
  remaining,
  detail,
}: {
  readonly label: string;
  readonly remaining: number | null;
  readonly detail?: string | null;
}) {
  const gt = useGT();
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="min-w-0 truncate text-muted-foreground">{label}</span>
        <span className="shrink-0 font-medium tabular-nums">
          {remaining === null ? "–" : gt`${{ remaining: Math.round(remaining) }}% left`}
        </span>
      </div>
      <QuotaBar remaining={remaining} />
      {detail ? (
        <p className="truncate text-xs text-muted-foreground tabular-nums">{detail}</p>
      ) : null}
    </div>
  );
}

export function CodexLbUsage({
  label,
  accounts,
  now,
}: {
  readonly label: string;
  readonly accounts: readonly QuotaAccount[];
  readonly now: number;
}) {
  const gt = useGT();
  const m = useMessages();
  const totals = codexLbTotals(accounts);
  const windows = [
    { kind: "session", label: gt`5 hours` },
    { kind: "weekly", label: gt`Weekly` },
  ] as const;
  const readWindow = (window: QuotaWindow | undefined, windowLabel: string) => (
    <QuotaReading
      label={windowLabel}
      remaining={window === undefined ? null : remainingPercent(window)}
      detail={window === undefined ? null : formatResetsIn(window, now, m)}
    />
  );

  return (
    <section className="@container space-y-3">
      <header className="min-w-0">
        <h2 className="truncate text-sm font-medium">{label}</h2>
      </header>
      <div className="grid gap-3 @min-[30rem]:grid-cols-2">
        <div className="space-y-3 rounded-xl border bg-muted/40 p-4 @min-[30rem]:col-span-2">
          <h3 className="text-sm font-medium">
            <T>Total remaining</T>
          </h3>
          <div className="grid grid-cols-2 gap-3 @min-[30rem]:gap-6">
            {windows.map(({ kind, label: windowLabel }) => {
              const { sum, count } = totals[kind];
              return (
                <QuotaReading
                  key={kind}
                  label={windowLabel}
                  remaining={count === 0 ? null : sum / count}
                  detail={
                    count < accounts.length
                      ? gt`${{ count }} of ${{ total: accounts.length }} accounts reporting`
                      : null
                  }
                />
              );
            })}
          </div>
        </div>
        {accounts.map((account) => (
          <article key={account.id} className="min-w-0 space-y-3 rounded-xl border p-4">
            <h3 className="truncate text-sm font-medium">{account.label}</h3>
            {windows.map(({ kind, label: windowLabel }) => (
              <div key={kind}>
                {readWindow(
                  account.windows.find((window) => window.kind === kind),
                  windowLabel,
                )}
              </div>
            ))}
            {account.windows
              .filter((window) => window.kind !== "session" && window.kind !== "weekly")
              .map((window) => (
                <div key={window.id}>{readWindow(window, window.label)}</div>
              ))}
          </article>
        ))}
      </div>
    </section>
  );
}
