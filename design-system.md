# Nadja Porcelain Design — Design System

## Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--cream` | `#F9F5F0` | Page background |
| `--bone` | `#F2EBE1` | Card backgrounds, secondary surfaces |
| `--porcelain` | `#EDE3D8` | Input backgrounds |
| `--gold-light` | `#E8C97A` | Accent light, button text |
| `--gold` | `#C9973B` | Primary accent, borders |
| `--gold-deep` | `#A87530` | Accent dark, labels |
| `--gold-shine` | `#F2D98C` | Highlights |
| `--ink` | `#1A1714` | Primary text, dark buttons |
| `--ink-soft` | `#3D3630` | Secondary text |
| `--muted` | `#8C7D70` | Tertiary text, labels |
| `--hairline` | `rgba(180,155,120,0.18)` | Subtle borders |
| `--hairline-gold` | `rgba(201,151,59,0.25)` | Gold-tinted borders |

## Typography

| Element | Font | Weight | Size |
|---------|------|--------|------|
| Headings (h1-h3) | Cormorant Garamond | 400 | `clamp(36px, 6vw, 88px)` |
| Body | DM Sans | 400 | 15-16px |
| Labels | DM Sans | 500 | 11px, uppercase, 0.1em spacing |
| Buttons | DM Sans | 500 | 12-14px, 0.04-0.06em spacing |

## Buttons

### Variants

| Class | Look | Use |
|-------|------|-----|
| `.btn-primary` | Dark bg (`--ink`), gold text | Main CTAs: "Kupuj", "Potvrdi", "Dodaj" |
| `.btn-secondary` | Transparent, bordered | Secondary: "Nazad", "Otkaži", filters |
| `.btn-ghost` | Text + bottom underline | Tertiary: links, "Skip", "Saznaj" |
| `.btn-danger` | Red bordered, transparent | Destructive: "Obriši", "Odjavi se" |
| `.btn-gold` | Gold gradient bg | Special: newsletter, accented CTAs |

### Sizes

| Class | Padding | Font | Min-height |
|-------|---------|------|-----------|
| `.btn-sm` | `7px 16px` | 12px | 32px |
| (default) | `12px 24px` | 13px | 42px |
| `.btn-lg` | `16px 32px` | 14px | 50px |

### Modifiers

| Class | Effect |
|-------|--------|
| `.btn-full` | Full width |
| `.btn-icon` | 44px circle |
| `.btn-icon-sm` | 36px circle |

### States
- **Hover:** `translateY(-1px)` + shadow lift
- **Active:** `translateY(1px) scale(0.98)` — physical push
- **Disabled:** `opacity: 0.45`, no pointer events
- **Loading:** `.is-loading` — spinner via `::after`, text hidden

### Usage

```html
<button class="btn btn-primary">Primary</button>
<button class="btn btn-primary btn-lg btn-full">Full width large</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-secondary btn-sm">Small secondary</button>
<a class="btn btn-ghost">Ghost link</a>
<button class="btn btn-danger">Delete</button>
<button class="btn btn-gold">Gold accent</button>
<button class="btn btn-primary" disabled>Disabled</button>
<button class="btn btn-primary is-loading">Loading...</button>
```

Note: `.btn-primary` and `.btn-ghost` also work standalone (without `.btn` base) for backward compatibility.

## Spacing

| Context | Desktop | Tablet (768px) | Phone (480px) |
|---------|---------|----------------|---------------|
| Section padding | `120px 64px` | `80px 24px` | `60px 16px` |
| Section inner | `max-width: 1200px; padding: 0 24px` | same | `padding: 0 4px` |
| Card padding | `24px` | `20px` | `16px` |
| Card radius | `20px` (`--radius-card`) | same | same |

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-card` | `20px` | Cards, sections, modals |
| `--radius-pill` | `999px` | Buttons, pills, nav |

## Shadows (tinted to palette)

| Context | Shadow |
|---------|--------|
| Primary button hover | `0 4px 16px rgba(26,23,20,0.15)` |
| Secondary button hover | `0 2px 12px rgba(180,155,120,0.1)` |
| Gold button hover | `0 4px 20px rgba(201,151,59,0.3)` |
| Danger button hover | `0 2px 12px rgba(255,80,80,0.08)` |
| Nav | `0 4px 32px rgba(26,23,20,0.06)` |

## Overlays & Modals

### Z-Index Hierarchy

| Z-index | Layer | Surface |
|---------|-------|---------|
| 9999 | Cursor | `.cursor` (pointer-events: none) |
| 900 | Modal | `.modal-overlay` + `.modal-card` |
| 850 | Cart drawer | `.cart-drawer` |
| 800 | Cart overlay | `.cart-drawer-overlay` |
| 600 | Nav overlay | `.nav-overlay` |
| 500 | Nav | `.site-nav` |
| 0 | Content | Page |

### Overlay Standard

All dark overlays (modal, cart):
```css
background: rgba(26,23,20,0.45);
backdrop-filter: blur(8px);
transition: opacity 0.3s ease;
```

Exception: nav overlay uses cream `rgba(249,245,240,0.92)` (dropdown, not blocking).

### Modal Card (glassmorphism)
```css
background: var(--bone);
border: 1px solid var(--hairline-gold);
border-radius: var(--radius-card);
box-shadow: 0 24px 48px rgba(26,23,20,0.12),
            inset 0 1px 0 rgba(255,255,255,0.5);
```

The `inset` shadow creates a physical glass-edge refraction effect.

### Animation Standard

| Surface | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Overlay fade | opacity 0→1 | 0.3s | ease |
| Modal card | scale(0.96)+translateY(6px) → identity | 0.3s | cubic-bezier(0.16,1,0.3,1) |
| Cart drawer | translateX(100%) → 0 | 0.35s | cubic-bezier(0.16,1,0.3,1) |

### Dismissal (all overlays)

Every overlay supports:
1. Escape key
2. Overlay/backdrop click
3. Close X button (top-right circle)
4. Body scroll lock (`overflow: hidden`)

### Modal Types (via `js/modules/modal.js`)

```js
// Confirm dialog — returns Promise<boolean>
await showConfirm('Message?', { confirmText: 'Delete', danger: true });

// Alert — error or success
await showAlert('Error message', 'error');
await showAlert('Success!', 'success');

// Prompt — returns Promise<object|null>
const result = await showPrompt([
  { label: 'Name', key: 'name' },
  { label: 'Amount', key: 'amount', type: 'number' }
], { title: 'Add Expense', submitText: 'Add' });
```

## Currency
Serbian Dinar — displayed as `RSD` prefix (e.g., `RSD 148`)
