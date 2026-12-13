const mem = {}
export const store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : mem[k] ?? null } catch { return mem[k] ?? null } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } },
}
