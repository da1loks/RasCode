import type { HttpQuotaAccount } from "@rascode/contracts";
import { clampPercent } from "@rascode/provider-core/server/usageLimits";
import * as DateTime from "effect/DateTime";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

const OptionalPercent = Schema.optional(Schema.NullOr(Schema.Number));
const OptionalDate = Schema.optional(Schema.NullOr(Schema.String));

const CodexLbAccount = Schema.Struct({
  accountId: Schema.String,
  displayName: Schema.optional(Schema.String),
  email: Schema.optional(Schema.String),
  planType: Schema.optional(Schema.String),
  usage: Schema.optional(
    Schema.NullOr(
      Schema.Struct({
        primaryRemainingPercent: OptionalPercent,
        secondaryRemainingPercent: OptionalPercent,
        monthlyRemainingPercent: OptionalPercent,
      }),
    ),
  ),
  resetAtPrimary: OptionalDate,
  resetAtSecondary: OptionalDate,
  resetAtMonthly: OptionalDate,
});

export const decodeCodexLbAccounts = Schema.decodeUnknownEffect(
  Schema.fromJsonString(Schema.Struct({ accounts: Schema.Array(CodexLbAccount) })),
);

function quotaWindow(
  kind: "session" | "weekly" | "monthly",
  label: string,
  remaining: number | null | undefined,
  reset: string | null | undefined,
): (typeof HttpQuotaAccount.Type)["windows"] {
  if (remaining == null || !Number.isFinite(remaining)) return [];
  const resetTime = reset ? Option.getOrUndefined(DateTime.make(reset)) : undefined;
  return [
    {
      id: kind,
      kind,
      label,
      usedPercent: clampPercent(100 - remaining),
      ...(resetTime ? { resetsAt: DateTime.formatIso(resetTime) } : {}),
    },
  ];
}

export function codexLbQuotaAccounts(
  accounts: ReadonlyArray<typeof CodexLbAccount.Type>,
): ReadonlyArray<typeof HttpQuotaAccount.Type> {
  return accounts.flatMap((account) => {
    const id = account.accountId.trim();
    if (!id) return [];
    const name = account.displayName?.trim() || account.email?.trim() || id;
    const plan = account.planType?.trim();
    return [
      {
        id,
        label: plan ? `${name} · ${plan.charAt(0).toUpperCase()}${plan.slice(1)}` : name,
        windows: [
          ...quotaWindow(
            "session",
            "Session",
            account.usage?.primaryRemainingPercent,
            account.resetAtPrimary,
          ),
          ...quotaWindow(
            "weekly",
            "Weekly",
            account.usage?.secondaryRemainingPercent,
            account.resetAtSecondary,
          ),
          ...quotaWindow(
            "monthly",
            "Monthly",
            account.usage?.monthlyRemainingPercent,
            account.resetAtMonthly,
          ),
        ],
      },
    ];
  });
}
