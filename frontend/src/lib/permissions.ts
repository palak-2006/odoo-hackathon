export type Role = "FLEET_MANAGER" | "DISPATCHER" | "SAFETY_OFFICER" | "FINANCIAL_ANALYST" | "ADMIN"

const permissions: Record<string, Record<Role, string>> = {
  dashboard: { FLEET_MANAGER: "full", DISPATCHER: "full", SAFETY_OFFICER: "full", FINANCIAL_ANALYST: "full", ADMIN: "full" },
  fleet: { FLEET_MANAGER: "full", DISPATCHER: "view", SAFETY_OFFICER: "view", FINANCIAL_ANALYST: "view", ADMIN: "full" },
  drivers: { FLEET_MANAGER: "view", DISPATCHER: "view", SAFETY_OFFICER: "full", FINANCIAL_ANALYST: "none", ADMIN: "full" },
  trips: { FLEET_MANAGER: "view", DISPATCHER: "full", SAFETY_OFFICER: "view", FINANCIAL_ANALYST: "none", ADMIN: "full" },
  maintenance: { FLEET_MANAGER: "full", DISPATCHER: "view", SAFETY_OFFICER: "view", FINANCIAL_ANALYST: "view", ADMIN: "full" },
  expenses: { FLEET_MANAGER: "view", DISPATCHER: "view", SAFETY_OFFICER: "none", FINANCIAL_ANALYST: "full", ADMIN: "full" },
  reports: { FLEET_MANAGER: "view", DISPATCHER: "view", SAFETY_OFFICER: "view", FINANCIAL_ANALYST: "full", ADMIN: "full" },
  documents: { FLEET_MANAGER: "full", DISPATCHER: "full", SAFETY_OFFICER: "full", FINANCIAL_ANALYST: "full", ADMIN: "full" },
  settings: { FLEET_MANAGER: "view", DISPATCHER: "view", SAFETY_OFFICER: "view", FINANCIAL_ANALYST: "view", ADMIN: "view" },
}

export function canAccess(role: Role | undefined, module: string, action?: string): boolean {
  if (!role) return false
  const perm = permissions[module]?.[role] || "none"
  if (perm === "none") return false
  if (perm === "full") return true
  return !action || action === "view"
}

export function usePermissions(role: Role | undefined) {
  return {
    canView: (module: string) => canAccess(role, module, "view"),
    canCreate: (module: string) => canAccess(role, module, "create"),
    canEdit: (module: string) => canAccess(role, module, "edit"),
    canDelete: (module: string) => canAccess(role, module, "delete"),
  }
}
