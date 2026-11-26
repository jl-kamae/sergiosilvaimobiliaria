import { queryOptions } from "@tanstack/react-query";

import {
  getDashboardStats,
  getStaffIdentity,
  listStaffDirectory,
} from "@/lib/staff.functions";

export {
  APP_ROLES,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  hasRole,
  isPropertyManager,
  type AppRole,
} from "@/lib/roles";

export function staffIdentityOptions() {
  return queryOptions({
    queryKey: ["staff", "identity"],
    queryFn: () => getStaffIdentity(),
    staleTime: 60_000,
  });
}

export function dashboardStatsOptions() {
  return queryOptions({
    queryKey: ["staff", "dashboard-stats"],
    queryFn: () => getDashboardStats(),
    staleTime: 30_000,
  });
}

export function staffDirectoryOptions() {
  return queryOptions({
    queryKey: ["staff", "directory"],
    queryFn: () => listStaffDirectory(),
    staleTime: 30_000,
  });
}
