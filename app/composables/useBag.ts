import type { BagLine } from '#shared/types/order'
import type { QuoteInput } from '#shared/schemas/checkout'

/** Everything the customer has decided so far, kept in this browser. Never prices. */
interface BagState {
  lines: BagLine[]
  zone: DeliveryZone | null
  giftBox: boolean
}

const STORAGE_KEY = 'oge-bag'
const emptyBag = (): BagState => ({ lines: [], zone: null, giftBox: false })

export const isSameLine = (a: BagLine, b: BagLine) => a.slug === b.slug && a.engraving === b.engraving

/**
 * One bag for product, bag and checkout. `zone` and `giftBox` can be used with v-model.
 * `quoteInput` is the body for POST /api/cart/quote. Until `ready` the saved bag has not
 * been read, so show a loading state rather than an empty bag.
 */
export function useBag() {
  const bag = useState<BagState>('bag', emptyBag)
  const ready = useState('bag-ready', () => false)

  const lines = computed(() => bag.value.lines)
  const count = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0))
  const zone = computed({ get: () => bag.value.zone, set: value => save({ zone: value }) })
  const giftBox = computed({ get: () => bag.value.giftBox, set: value => save({ giftBox: value }) })
  const quoteInput = computed<QuoteInput>(() => ({
    lines: lines.value,
    zone: zone.value ?? undefined,
    giftBox: giftBox.value
  }))

  function save(change: Partial<BagState>) {
    bag.value = { ...bag.value, ...change }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag.value))
    } catch {
      // Storage is full or blocked: the bag still works until the tab closes.
    }
  }

  function add(line: BagLine) {
    const existing = lines.value.find(item => isSameLine(item, line))
    if (existing) return setQuantity(existing, existing.quantity + line.quantity)
    save({ lines: [...lines.value, line] })
  }

  function setQuantity(line: BagLine, quantity: number) {
    const capped = Math.min(quantity, STORE.maxPerLine)
    save({ lines: lines.value.map(item => isSameLine(item, line) ? { ...item, quantity: capped } : item) })
  }

  /** No words means no engraving. Lines that end up the same become one. */
  function setEngraving(line: BagLine, words: string) {
    const changed = { ...line, engraving: words || undefined }
    if (isSameLine(line, changed)) return
    const twin = lines.value.find(item => isSameLine(item, changed))
    if (twin) changed.quantity = Math.min(line.quantity + twin.quantity, STORE.maxPerLine)
    save({ lines: lines.value.filter(item => item !== twin).map(item => isSameLine(item, line) ? changed : item) })
  }

  /** Returns a function that puts the line back where it was. */
  function remove(line: BagLine) {
    const index = lines.value.findIndex(item => isSameLine(item, line))
    const others = () => lines.value.filter(item => !isSameLine(item, line))
    save({ lines: others() })
    return () => save({ lines: [...others().slice(0, index), line, ...others().slice(index)] })
  }

  function clear() {
    save({ lines: [], giftBox: false })
  }

  function restore() {
    try {
      const saved: BagState = { ...emptyBag(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
      bag.value = { ...saved, zone: saved.zone && saved.zone in DELIVERY_ZONES ? saved.zone : null }
    } catch {
      bag.value = emptyBag()
    }
    ready.value = true
  }

  return { lines, count, zone, giftBox, quoteInput, ready, add, setQuantity, setEngraving, remove, clear, restore }
}
