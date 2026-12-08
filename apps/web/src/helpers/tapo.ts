import type { TapoChildUsage, TapoDeviceUsage, TapoUsage, TapoUsageWithChildren } from "../../../api/src/helpers/tapo";

export function isTapoUsageWithChildren(usage: TapoDeviceUsage): usage is TapoUsageWithChildren {
  return Boolean(usage && typeof usage === "object" && "children" in usage && Array.isArray(usage.children));
}

export function isTapoChildUsage(usage: TapoDeviceUsage | TapoChildUsage): usage is TapoChildUsage {
  return Boolean(usage && typeof usage === "object" && "child" in usage);
}

export function isTapoSingleUsage(usage: TapoDeviceUsage): usage is TapoUsage {
  return Boolean(usage && typeof usage === "object" && !isTapoUsageWithChildren(usage));
}
