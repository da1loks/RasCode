import type { PullRequestChangeBreakdown } from "@rascode/contracts";
import { summarizeChangedFiles } from "@rascode/shared/changedFileKind";
import type { ProviderFileStats } from "@rascode/source-control-core/server/PullRequestProvider";

export function toChangeBreakdown(stats: ProviderFileStats): PullRequestChangeBreakdown {
  if (stats.truncated) return null;
  return summarizeChangedFiles(stats.files);
}
