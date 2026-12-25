# Ogè design direction

Version 2. Replaces the cream, clay and Fraunces draft, which looked like every other template.

## Idea: the page wears the watch

Ogè reads like a fashion magazine: white paper, black ink, very large type. The only colour comes from the watches. Every watch owns a **field**, a flat colour chosen against its dial, and that field takes over wherever the watch appears.

## Who buys

- Nigerians abroad, buying for themselves or sending a gift home
- Design-led buyers anywhere who want a watch with a point of view
- Gift buyers: weddings, graduations, birthdays

## Type

- Display: **Imbue**, a condensed high-contrast serif. Set huge and tight. Its narrow width keeps headlines large at 360px.
- Everything else: **Schibsted Grotesk**, drawn for newspapers. 16px minimum.
- Prices and specs use tabular figures.
- Sentence case everywhere. No small uppercase labels above headings.

## Colour

Tokens live in `app/assets/css/main.css`.

| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#FFFFFF` | Page |
| `ink` | `#11110F` | Text, buttons |
| `mute` | `#5C5C57` | Secondary text |
| `line` | `#D8D8D3` | Rules, borders |
| `wash` | `#F1F1EE` | Quiet panels, strap fields |
| `alert` | `#B3261E` | Errors |
| `good` | `#1D6B43` | In stock, success |

### Range and fields

| Slug | Case | Dial | Field | Text on field |
| --- | --- | --- | --- | --- |
| `marina-laterite` | steel | `#A63D22` | `#BFD3DC` | ink |
| `marina-lagoon` | steel | `#1F5A5E` | `#F0A58F` | ink |
| `marina-salt` | steel | `#E9EAE6` | `#1F4E52` | paper |
| `third-mainland-night` | steel | `#141414` | `#C9CED1` | ink |
| `third-mainland-palm` | steel | `#1F4A33` | `#C8D06B` | ink |
| `balogun-danfo` | black steel | `#F2B705` | `#141412` | paper |
| `balogun-indigo` | steel | `#23306B` | `#F5BD1F` | ink |
| `balogun-chalk` | steel | `#F4F4F0` | `#E4523B` | ink |
| `broad-street-oxblood` | gold tone | `#5A1620` | `#E9B7C0` | ink |
| `broad-street-ivory` | gold tone | `#EFE9DA` | `#5A1620` | paper |

## Layout

- Design at 360px, then 768px and 1280px
- Square corners. Rules and space separate things, not cards and shadows.
- Watches break out of their boxes and overlap type
- Asymmetric grids; never three identical columns of icon, title and text
- Tap targets of at least 44px

## Signature

The **minute track**: a row of fine ticks with every fifth one longer, as printed on a dial. Used for gallery position and checkout progress only.

## Motion

One entrance on the home hero. Below the first screen, every section rises a little the first time it comes into view (`data-aos="fade-up"`). The first screen, the buy panel, checkout and admin stay still. The mouse wheel is eased in the shop, not in checkout or admin. Otherwise only feedback on a user's action. Respect reduced motion.

## References (Dribbble)

Looked at for structure, not copied: *Mean Time* by Paromita Chakraborty (type overlapped by the watch), *Halden* by Md Mafuzur Rahman (one flat field, dial ticks), *Rolevs* by Peno Lab (colour taken from the dial), *Veroux* by Creativilo (magazine masthead).

## What each page must drive

| Page | One action |
| --- | --- |
| Home | Open a watch |
| Watches | Open a watch |
| Product | Add to bag |
| Bag | Check out |
| Checkout | Pay |

## Voice

Plain, dry, confident. Say what the watch does and where its name comes from. No invented reviews, awards, scarcity or heritage.
