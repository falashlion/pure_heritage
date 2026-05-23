# Pure Heritage — click manifest

Every interactive element across the public site + admin, what handler it fires, and which API call it makes. Generated and verified against the live code on **2026-05-20**.

> The `tests/e2e.js` script (57 checks, all passing) exercises every API call listed below. Open the site at `http://localhost:3001/` to verify visuals.

---

## Public site

### Top nav (every page) — `sections.jsx::Nav`
| Element | What it does | API |
|---|---|---|
| Logo / brand | Link → `index.html` | — |
| Nav link **House / Kitchen / Lounge / Visit / About** | Multipage link | — |
| **Reserve** button | Opens `ReserveModal` (state in `app.jsx`) | — |
| Hamburger (mobile) | Opens `.mobile-menu` overlay | — |
| Mobile-menu close (×) | Closes overlay | — |
| Mobile-menu nav link | Same as desktop link, also closes overlay | — |
| Mobile-menu **Reserve a table** | Opens `ReserveModal`, closes overlay | — |

### Hero — `sections.jsx::Hero`
| Element | What it does | API |
|---|---|---|
| **Reserve a table** | Opens `ReserveModal` | — |
| **Read the menu** | Link → `menu.html` | — |
| **Descend** scroll cue | Anchor → `#below` | — |

### Home page — `pages.jsx::HomePage`
| Element | What it does | API |
|---|---|---|
| Preview card **Read the menu** | Link → `menu.html` | — |
| Preview card **Visit the bar** | Link → `lounge.html` | — |
| Preview card **Plan a table** | Link → `visit.html` | — |
| **See all grills / soups / platters** | Anchor → `menu.html#menu-cat-{id}` | — |
| Reserve-strip **Reserve at Pure Heritage** | Opens `ReserveModal` | — |

### Menu page — `sections.jsx::Menu`
| Element | What it does | API |
|---|---|---|
| Sticky search input | Filters categories + items in-place | — *(filters client-side over `/api/menu`)* |
| Clear-search (×) | Resets query | — |
| Category tab | Smooth-scrolls to that section | — |
| Item rows | Read-only display | — |
| **Back to top** floating button | `window.scrollTo({top:0})` | — |
| **On page load** | Auto-fetches menu | `GET /api/menu` |

### Lounge page — `sections.jsx::Beverages`
| Element | What it does | API |
|---|---|---|
| Bev-chip hover | Visual only | — |
| **On page load** | Auto-fetches beverages | `GET /api/menu` *(beverages key)* |

### Visit page — `pages.jsx::VisitPage + InlineReserveForm`
| Element | What it does | API |
|---|---|---|
| Inline form **Send reservation** | Submits the form | `POST /api/reservations` |
| Date / Time / Party fields | Standard HTML5 validation | — |

### Reservation modal — `sections.jsx::ReserveModal`
| Element | What it does | API |
|---|---|---|
| Close (×) | Closes modal | — |
| Backdrop click | Closes modal | — |
| **Send reservation** | Submits form, shows "Noted with thanks." on success | `POST /api/reservations` |
| Inline error block | Shows server error if 400/429/500 | — |

### Footer — `sections.jsx::Footer`
| Element | What it does | API |
|---|---|---|
| Instagram / Facebook / WhatsApp | `href="#"` with `preventDefault` (placeholders — wire in settings later) | — |
| **Staff** link | → `admin-login.html` | — |

### Tweaks panel — `tweaks-panel.jsx`
| Element | What it does | API |
|---|---|---|
| Background select | Switches `BackgroundStage` variant (sparkles/paths/shader/combined) | — *(persists in localStorage)* |

---

## Admin login — `admin-login.html`

| Element | What it does | API |
|---|---|---|
| **On mount** | Server-verifies existing session, redirects to `admin.html` if signed in | `GET /api/auth/me` |
| Email / Password inputs | Controlled by `useState` | — |
| Remember-me checkbox | Toggles cookie TTL (12h vs 30d) | — |
| Forgot password link | Shows `alert('Contact your manager to reset.')` | — |
| **Sign In** | Submits credentials | `POST /api/auth/login` |
| ← **Back to the site** | Link → `index.html` | — |
| Logo | Link → `index.html` | — |

---

## Admin sidebar — `admin-shell.jsx::Sidebar`

| Element | What it does | API |
|---|---|---|
| Dashboard / Menu / **Reservations** / Events / Promotions / Notifications / Settings | `onNav(id)` switches view | (per-view fetches below) |
| **View site** | Link → `index.html` (new tab) | — |
| Sign-out (footer + topbar) | Clears server session, redirects to `admin-login.html` | `POST /api/auth/logout` |
| Mobile scrim | Closes sidebar | — |
| Close (×) | Closes mobile sidebar | — |

## Admin topbar — `admin-shell.jsx::Topbar`
| Element | What it does | API |
|---|---|---|
| Hamburger | Opens mobile sidebar | — |
| Search input | Visual only (no global search yet) | — |
| Bell icon | Visual only | — |
| Sign-out icon | Same as sidebar sign-out | `POST /api/auth/logout` |

## Toast — `admin-shell.jsx::Toast`
Auto-dismisses after 2.4s. Triggered by every admin mutation below.

---

## Dashboard view — `admin-views.jsx::Dashboard`
| Element | What it does | API |
|---|---|---|
| **On mount** | Loads stats, activity, upcoming events, low-stock list | `GET /api/dashboard` |
| **Send notification** btn | Navigates to Notifications view | — |
| **Add menu item** btn | Navigates to Menu view | — |
| **View reservations** btn | Navigates to Reservations view | — |
| **Open** btn (events) | Navigates to Events view | — |

## Menu manager — `admin-views.jsx::MenuManager`
| Element | What it does | API |
|---|---|---|
| **On mount** | Loads flat menu | `GET /api/menu?view=flat` |
| Category sidebar item | Switches `activeCat` | — |
| Search input | Filters visible items (client-side) | — |
| **Export CSV** | Downloads `pure-heritage-menu-YYYY-MM-DD.csv` | — |
| **New item** btn | Opens `ItemEditor` in create mode | — |
| Row **Toggle** (availability) | Toggles available, toasts | `PUT /api/menu?id=…` |
| Row **Edit** icon | Opens `ItemEditor` in edit mode | — |
| Row **Delete** icon | Opens `Confirm` dialog | — |
| Confirm → **Confirm** | Deletes item, toasts | `DELETE /api/menu?id=…` |
| Confirm → **Cancel** | Closes confirm | — |
| Editor → **Cancel** | Closes editor | — |
| Editor → **Add to menu** / **Save changes** | Creates / updates | `POST /api/menu` or `PUT /api/menu?id=…` |

## Reservations view — `admin-views.jsx::ReservationsView` *(NEW)*
| Element | What it does | API |
|---|---|---|
| **On mount** | Loads all reservations | `GET /api/reservations` |
| **Refresh** btn | Reloads list | `GET /api/reservations` |
| **Export CSV** btn | Downloads `pure-heritage-reservations-…csv` | — |
| Filter tab (All / Pending / Confirmed / Declined) | Switches filter | — |
| Row **Confirm** icon | Sets status=confirmed | `PUT /api/reservations?id=…` |
| Row **Decline** icon | Sets status=declined | `PUT /api/reservations?id=…` |
| Row **Delete** icon | Opens `Confirm` dialog | — |
| Confirm → **Confirm** | Removes reservation | `DELETE /api/reservations?id=…` |

## Events view — `admin-views.jsx::EventsView`
| Element | What it does | API |
|---|---|---|
| **On mount** | Loads all events | `GET /api/events` |
| **New event** | Opens `EventEditor` create mode | — |
| Filter tab (All / Published / Drafts) | Switches filter | — |
| Tile click | Opens editor for that event | — |
| Tile **Edit** icon | Opens editor | — |
| Tile **Delete** icon | Opens `Confirm` | — |
| Confirm → **Confirm** | Removes event | `DELETE /api/events?id=…` |
| Editor → **Cancel** | Closes editor | — |
| Editor → **Publish** (draft only) | Sets status=published + saves | `PUT /api/events?id=…` |
| Editor → **Create** / **Save** | Creates / updates | `POST /api/events` or `PUT /api/events?id=…` |

## Promotions view — `admin-views.jsx::PromotionsView`
| Element | What it does | API |
|---|---|---|
| **On mount** | Loads promotions | `GET /api/promotions` |
| **New promotion** | Opens `PromoEditor` create mode | — |
| Filter tab (All / Active / Scheduled / Expired) | Switches filter | — |
| Tile click / **Edit** icon | Opens editor | — |
| Tile **Delete** icon | Opens `Confirm` | — |
| Confirm → **Confirm** | Removes promo | `DELETE /api/promotions?id=…` |
| Editor — channel chips | Toggles `site` / `app` / `sms` / `email` in `channel[]` | — *(client-side until save)* |
| Editor → **Create** / **Save** | Creates / updates | `POST /api/promotions` or `PUT /api/promotions?id=…` |

## Notifications view — `admin-views.jsx::NotificationsView`
| Element | What it does | API |
|---|---|---|
| **On mount** | Loads log | `GET /api/notifications` |
| Audience select | Sets `target` | — |
| When select | Sets `when` ("now" or "later") | — |
| Date / Time (when=later) | Schedule timestamp | — |
| **Clear** | Resets draft | — |
| **Send notification** / **Schedule** | Creates entry | `POST /api/notifications` |

## Settings view — `admin-views.jsx::SettingsView`
| Element | What it does | API |
|---|---|---|
| **On mount** | Loads house + hours | `GET /api/settings` |
| Any text input | Updates local state | — |
| **Save changes** | Persists house + hours | `PUT /api/settings` |

---

## Reservation end-to-end flow

```
Public site                         Backend                          Admin
────────────                       ────────                          ──────
ReserveModal / InlineForm                                            
   submit ───────────────────────→ POST /api/reservations
                                   ↳ validate + persist
                                   ↳ logActivity('reservation')      
                                                                     Dashboard
                                                                     loads → GET /api/dashboard
                                                                     sees activity entry +
                                                                     "reservations today" stat ticks
                                                                     
                                                                     Reservations view
                                                                     loads → GET /api/reservations
                                                                     row appears with status=pending
                                                                     
                                                                     ⊕ click Confirm
                                                                     PUT /api/reservations?id=…
                                                                     status: confirmed
                                                                     toast: "Reservation confirmed"
```

---

## Full menu-item flow (admin → public)

```
Admin Menu                                                            Public Menu page
──────────                                                            ────────────────
new-item button                                                       
   editor → Save  ──→ POST /api/menu  ──→  db.food.unshift            (next page load)
                                                                       GET /api/menu
                                                                       new item appears in its category
                                                                       
toggle row off  ──→ PUT /api/menu?id=…  (available=false)             GET /api/menu?available=1
                                                                       hidden item is filtered out
                                                                       
delete row  ──→ DELETE /api/menu?id=…                                  GET /api/menu
                                                                       item disappears
```
