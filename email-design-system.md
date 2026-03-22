# Email Design System — Nadja Porcelain Design

Reference for all transactional emails. Every email follows these standards.

---

## Template Structure

Every email has 3 sections:

```
┌─────────────────────────────────────────┐
│                HEADER                    │
│  Logo (centered) + brand name            │
│─────────────────────────────────────────│
│                                          │
│                 BODY                     │
│  Greeting + status message               │
│  Order details card                      │
│  Shipping address card                   │
│  CTA button (optional)                   │
│                                          │
│─────────────────────────────────────────│
│                FOOTER                    │
│  Brand tagline + website link            │
│  "Ne odgovarajte na ovaj email"          │
└─────────────────────────────────────────┘
```

## Design Tokens (email-safe)

| Token | Website | Email Equivalent | Usage |
|-------|---------|-----------------|-------|
| `--cream` | `#F9F5F0` | `#F9F5F0` | Email background |
| `--bone` | `#F2EBE1` | `#F2EBE1` | Card backgrounds |
| `--gold` | `#C9973B` | `#C9973B` | Accent, CTA button, borders |
| `--gold-light` | `#E8C97A` | `#E8C97A` | CTA button text bg |
| `--ink` | `#1A1714` | `#1A1714` | Primary text, CTA button bg |
| `--muted` | `#8C7D70` | `#8C7D70` | Secondary text, footer |
| `--hairline` | `rgba(180,155,120,0.18)` | `#E8DDD0` | Borders (solid for email) |

## Typography (email-safe fallbacks)

| Element | Website Font | Email Font | Size | Weight |
|---------|-------------|------------|------|--------|
| Brand name | Cormorant Garamond | Georgia, serif | 24px | normal |
| Heading | Cormorant Garamond | Georgia, serif | 28px | normal |
| Body | DM Sans | Arial, Helvetica, sans-serif | 15px | normal |
| Labels | DM Sans | Arial, Helvetica, sans-serif | 11px uppercase | bold |
| CTA button | DM Sans | Arial, Helvetica, sans-serif | 14px | bold |
| Footer | DM Sans | Arial, Helvetica, sans-serif | 12px | normal |

## Status Badges (inline)

| Status | Background | Text Color | Label |
|--------|-----------|------------|-------|
| U obradi | `#FDF3DC` | `#A87530` | U obradi |
| Spremno za slanje | `#DCE9F5` | `#3A8FD6` | Spremno za slanje |
| Poslato | `#DCE9F5` | `#4A90D9` | Poslato |
| Isporučeno | `#DFF0E4` | `#3DA55C` | Isporučeno |
| Otkazano | `#FDE8E8` | `#D94A4A` | Otkazano |

---

## Email Types (6 total)

### 1. Order Confirmation — Customer

**Trigger:** New order placed
**To:** Customer (shipping email)
**Subject:** `Potvrda porudžbine #[ID] — Nadja Porcelain Design`

**Content:**
```
Poštovani/a [ime],

Hvala Vam na porudžbini! Primili smo Vašu porudžbinu
i uskoro započinjemo pripremu.

[Order Details Card]
  - Porudžbina: #[ID]
  - Datum: [formatted date]
  - Status badge: U obradi
  - Item list (name × qty — RSD price)
  - Separator line
  - Ukupno: RSD [total]

[Shipping Address Card]
  - [firstName] [lastName]
  - [address]
  - [zip] [city], [country]
  - [phone]
  - [email]

[Payment note: Plaćanje pouzećem (COD)]

CTA: Not included (no profile for guests)
```

### 2. New Order Notification — Owner

**Trigger:** New order placed
**To:** nadja.randjelovic@protonmail.com
**Subject:** `Nova porudžbina #[ID] — RSD [total]`

**Content:**
```
Nova porudžbina je primljena!

[Order Details Card]
  - Same as customer email
  - Includes customer contact info prominently

[Shipping Address Card]

CTA: "Pogledaj u admin panelu" → [admin URL]
```

### 3. Status: Ready for Shipping

**Trigger:** Status changed to "ready"
**To:** Customer
**Subject:** `Porudžbina #[ID] se priprema za slanje`

**Content:**
```
Poštovani/a [ime],

Vaša porudžbina #[ID] se priprema za slanje.
Obavestićemo Vas čim bude poslata.

[Order Details Card - status badge: Spremno za slanje]
[Shipping Address Card]
```

### 4. Status: Shipped

**Trigger:** Status changed to "shipped"
**To:** Customer
**Subject:** `Porudžbina #[ID] je poslata!`

**Content:**
```
Poštovani/a [ime],

Vaša porudžbina #[ID] je poslata!
Očekujte isporuku u narednih 3-5 radnih dana.

[Order Details Card - status badge: Poslato]
[Shipping Address Card]
```

### 5. Status: Delivered

**Trigger:** Status changed to "delivered"
**To:** Customer
**Subject:** `Porudžbina #[ID] je isporučena`

**Content:**
```
Poštovani/a [ime],

Vaša porudžbina #[ID] je uspešno isporučena.
Nadamo se da uživate u Vašem novom nakitu!

Ako imate bilo kakvih pitanja ili komentara,
slobodno nas kontaktirajte.

[Order Details Card - status badge: Isporučeno]
```

### 6. Status: Canceled

**Trigger:** Status changed to "canceled"
**To:** Customer
**Subject:** `Porudžbina #[ID] je otkazana`

**Content:**
```
Poštovani/a [ime],

Vaša porudžbina #[ID] je otkazana.

Ako imate bilo kakvih pitanja u vezi otkazivanja,
slobodno nas kontaktirajte na
nadja.randjelovic@protonmail.com.

[Order Details Card - status badge: Otkazano]
```

---

## CTA Button Style

```html
<a style="
  display: inline-block;
  background: #1A1714;
  color: #E8C97A;
  padding: 14px 32px;
  border-radius: 999px;
  text-decoration: none;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 14px;
  font-weight: bold;
  letter-spacing: 0.04em;
">Button Text</a>
```

## Card Style

```html
<table style="
  width: 100%;
  background: #F2EBE1;
  border: 1px solid #E8DDD0;
  border-radius: 16px;
  padding: 24px;
">
```

Note: Email uses `<table>` layout for compatibility. `border-radius` works in most modern email clients.

## From Address

Production: `Nadja Porcelain Design <porudzbine@nadjaporcelain.com>`
Testing: `Nadja Porcelain Design <onboarding@resend.dev>`

## Technical Notes

- All emails use inline CSS (no `<style>` blocks — some clients strip them)
- Images use absolute URLs (hosted on nadjaporcelain.com)
- Max email width: 600px (centered in viewport)
- Preheader text included (hidden text shown in email client preview)
- All emails are HTML-only (no plain text fallback needed for Resend)
