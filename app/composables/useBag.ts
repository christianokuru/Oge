import type { BagLine } from '#shared/types/order'

const STORAGE_KEY = 'oge-bag'

const isSameLine = (a: BagLine, b: BagLine) => a.slug === b.slug && a.engraving === b.engraving

/** The bag holds choices only. Prices always come from the server. */
export function useBag() {
  const lines = useState<BagLine[]>('bag', () => [])
  const count = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0))

  function save(next: BagLine[]) {
    lines.value = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  function add(line: BagLine) {
    const existing = lines.value.find(item => isSameLine(item, line))
    if (existing) return setQuantity(existing, existing.quantity + line.quantity)
    save([...lines.value, line])
  }

  function setQuantity(line: BagLine, quantity: number) {
    const capped = Math.min(quantity, STORE.maxPerLine)
    save(lines.value.map(item => isSameLine(item, line) ? { ...item, quantity: capped } : item))
  }

  function remove(line: BagLine) {
    save(lines.value.filter(item => !isSameLine(item, line)))
  }

  function restore() {
    try {
      lines.value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  return { lines, count, add, setQuantity, remove, restore, clear: () => save([]) }
}
