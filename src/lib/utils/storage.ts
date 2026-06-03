
export const STORAGE_KEYS = {
  TENANTID: 'tenantId',
}


export const storage = {
  // ── tenantId ──────────────────────────
  getTenantId: () => localStorage.getItem(STORAGE_KEYS.TENANTID),
  setTenantId: (tenantId: string) => {
    if (!tenantId) return null

    localStorage.setItem(STORAGE_KEYS.TENANTID, tenantId)
    return tenantId
  },
  removeTenantId: () => localStorage.removeItem(STORAGE_KEYS.TENANTID),

  // ── Clear everything on logout ────────
  clearAll: () => localStorage.clear()
}


