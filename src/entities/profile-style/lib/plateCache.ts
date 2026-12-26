const MAX_ENTRIES = 24

export const cachePlate = <Art>(build: (seed: string, width: number) => Art) => {
  const cache = new Map<string, Art>()

  return (seed: string, width: number): Art => {
    const key = `${width}:${seed}`
    const cached = cache.get(key)
    if (cached !== undefined) return cached

    const art = build(seed, width)
    if (cache.size >= MAX_ENTRIES) {
      const [oldest] = cache.keys()
      cache.delete(oldest)
    }
    cache.set(key, art)
    return art
  }
}
