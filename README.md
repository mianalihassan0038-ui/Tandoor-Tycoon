# Tandoor Tycoon 🔥🫖

Desi hybrid-casual game for low-end phones (Pakistan • India • Bangladesh + diaspora), built from the
"Dhaba Rush — Tagra Game Plan". One game, three parts that feed each other:

| Part | What you do | What you earn |
|---|---|---|
| **Chai Sort** (hook) | Sort chai colours into glasses. No timer, no lives, no energy. | ⭐ Stars |
| **Serve Rush** (tension) | 90–150 sec shift: pick the chai, hold POUR, release on the line. | 🪙 Coins + tips |
| **Mera Dhaba** (reason to return) | Spend stars to build & decorate zones. Next zone visible but locked. | Area Chest, offline income |

## Play it

No build step. Any static server works:

```bash
npm start          # python3 -m http.server 8080
# open http://localhost:8080 (use phone size in DevTools)
```

It is a PWA: after the first load it works offline and can be "Added to Home screen".
To publish later, GitHub Pages (Settings → Pages → main / root) is enough.

## Tests

```bash
npm test   # node --test — game rules, solver, economy, daily loop, monetization rules
```

## What is in V1 (plan → code)

| # | V1 item from the plan | Where |
|---|---|---|
| 1 | Sort core, solver-checked, Undo / Hint / Extra Kettle / Shuffle, dead-end detection | `js/core/sortEngine.js`, `js/ui/sortView.js` |
| 2 | Serve core: patience bars, Perfect Pour, combo ×2, 3 stars (1★ passes), VIP every 10th, Wedding Boss every 25th | `js/core/serveEngine.js`, `js/ui/serveView.js` |
| 3 | Dhaba meta: stars → build, 3 zones, Area Chest, locked-but-visible next zone | `js/core/meta.js`, `js/ui/dhabaView.js` |
| 4 | 7-day Chai Calendar, streak that pauses (never resets) + weekly free freeze, Daily Challenge (same board for everyone) | `js/core/daily.js` |
| 5 | 3 daily + 3 weekly missions | `js/core/daily.js` |
| 6 | Offline earnings (8h cap, 2× by rewarded ad) + Welcome Back (3/7/30 days) | `js/core/daily.js`, `js/ui/app.js` |
| 7 | Lucky Spin (1 free/day, real odds shown) + chest every 5 levels + Area Chest | `js/core/daily.js`, `js/ui/panels.js` |
| 8 | Boosters earned free (calendar, missions, spin, chests) | everywhere |
| 9 | Fair monetization rules: rewarded cap 5/day, interstitial only at level clear, ≥3 min apart, never first 3 sessions / payers, banner only on menus, Remove Ads, Starter Pack after L5 (48h) | `js/core/monetization.js` |
| 10 | Recipe Book + Truck-Art Album, sets give gems + permanent tip bonus | `js/core/collection.js` |
| 11 | Weekly Rush League (Bronze → Diamond), honest "practice league" label | `js/core/liveops.js` |
| 12 | Share Clip (records your sort solve as a 9:16 video), fail share, Glow-Up card, Streetside page | `js/ui/share.js`, `js/ui/panels.js` |
| 13 | Event template #1 (weekly tournament) auto-reskinned: Ramzan, Eid, Cricket, Monsoon, Basant, Shaadi, Winter Fog… | `js/core/liveops.js` |
| 14 | 8 Regulars × 3 story beats + Ammi guide | `js/ui/i18n.js`, `js/core/collection.js` |
| 15 | Offline-first, tiny build, Roman Urdu / English / اردو | `sw.js`, `js/ui/i18n.js` |

Difficulty rhythm: hard every 10, boss every 25, easy "recovery" level right after.
Pity ("Ammi ki madad"): 2 fails → free Hint, 3 fails → easier board / more patience.

## V2 additions (offline-friendly ones)

| V2 item | Where |
|---|---|
| Season Pass: 4-week seasons, 20 tiers, free track + Golden track (cosmetics/convenience only, demo purchase) | `js/core/season.js`, `openSeason` |
| Mini-games: Paratha Flip + Kettle Tap (30 sec), after every 3 shift wins + 1 free/day | `js/ui/minigames.js` |
| Pets: Mano the cat auto-serves during shifts, Mithu the parrot brings a daily booster (coins only) | `js/core/pets.js`, `openPets` |
| Friend Challenge links: `?challenge=sort-12&target=30`, both get rewarded | `js/ui/app.js`, `js/ui/share.js` |
| Deeper customisation: glass, outfit, truck paint, tablecloth slots shown in the dhaba | `js/core/monetization.js`, `dhabaScene` |
| Festival decor in the dhaba during the active event | `dhabaScene` |

Not done (need a server / player base first, as the plan says): guilds, live co-op, real online
leaderboard, referral tracking, offerwall/D2C store, IP collabs.

## Android APK

- `capacitor.config.json` + `android/` (Capacitor 7). Portrait only, own icon and splash, Android back button.
- Every push builds a debug APK on GitHub Actions (`.github/workflows/android.yml`) and publishes it as a
  **pre-release** under Releases → download on the phone → install (allow "unknown sources").
- Local build (needs Android SDK): `npm run android:sync && cd android && ./gradlew assembleDebug`.
- Icons/splash: `node scripts/android-assets.cjs` (uses Playwright).
- For Play Store later: create a release keystore and build `bundleRelease` (AAB).

## Not real yet (on purpose)

- **Ads and purchases are demo stubs.** The rules are real; the provider is a 3-second fake ad and a confirm box.
  Plug in AdMob / Play Billing later behind `js/core/monetization.js` + `app.watchAd`.
- **League rivals and Streetside comments are simulated** (labelled in-game). Online board = V2.
- **Festival dates** for Ramzan/Eid are approximate for 2027 — update `EVENT_THEMES` each year.
- Sounds are synthesized (WebAudio) — swap for recorded ASMR pours later.

## Structure

```
index.html, styles.css, sw.js, manifest.webmanifest
js/core/   pure game logic (no DOM) — tested with node --test
js/ui/     screens, panels, audio, share, i18n
tests/     unit tests
```
