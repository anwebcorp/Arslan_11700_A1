# Runtime Validation Report

**Generated**: 2026-12-06  
**Target**: `mids/javaStuff/App1` (Expo client and Express API)

## Summary

| Step | Status | Exit Code | Details |
|---|---|---:|---|
| Backend tests | PASS | 0 | `server`: `npm test`; 13 tests passed, 0 failed. |
| Expo web export | PASS | 0 | `npx expo export --platform web` completed successfully. |
| Admin API verification | PASS | 0 | API health returned `ok`; admin login returned HTTP 200 with role `admin`. |
| Admin/deal workflows | PASS | 0 | Protected customer/deal routes, promo validation, server-side discount calculation, and customer summaries verified. |
| Android LAN APK build | PASS | 0 | Release build completed successfully. |
| APK URL and signature | PASS | 0 | Signed APK embeds `http://192.168.1.4:5000/api`; `10.0.2.2` is absent; APK Signature Scheme v2 verified. |
| Android Tailscale APK build | PASS | 0 | Release build completed successfully; signed APK embeds the laptop Tailscale IP and excludes LAN/emulator URLs. |
| Logo integration | PASS | 0 | Launcher icon, splash screen, login branding, and signed-in mobile header use the new logo. |
| Android safe-area layout | PASS | 0 | Updated APK launched on Android 16 gesture navigation; logo, menu, five bottom tabs, and system gesture area remained visible without overlap. |
| Tailscale API connectivity | PASS | n/a | User confirmed the phone reached `/api/health` and received `ok` over Tailscale. |
| Emulator Tailscale API access | UNVERIFIED | n/a | Emulator is not on the tailnet; its request to the laptop's Tailscale address failed as expected. |
| Physical-device installation | UNVERIFIED | n/a | No physical Android device was available for installation and live phone-to-laptop testing. |

**Overall**: PASS for backend, browser workflows, APK packaging, and Android safe-area rendering. Physical-device connectivity remains unverified.

## Android Tailscale APK

- Deliverable: [MeatMunchersGo-tailscale.apk](./MeatMunchersGo-tailscale.apk)
- Build output: copied from the verified Android release build.
- Size: 67,563,205 bytes.
- Version: `1.0.1` (`versionCode` 2).
- The packaged JavaScript bundle contains `http://100.87.186.90:5000/api`; the previous LAN address and emulator-only `10.0.2.2` address are absent.
- APK signature verification passed with one signer and APK Signature Scheme v2.
- Installed as an update on the Android 16 emulator and launched successfully.
- The APK includes the custom launcher icon, branded splash screen, and in-app wordmark.
- The phone's successful `/api/health` response confirms the Tailscale route and firewall rule work. The emulator is not connected to Tailscale, so its menu request to the laptop API failed; this does not verify physical-device connectivity. Full app installation and login from the physical phone have not been verified.

## Logo

- Editable source: `assets/brand/logo-mark.svg`.
- PNG assets in `assets/brand/` provide the Android launcher/adaptive icon, splash screen, web favicon, and in-app wordmark.
- Expo web export passed, and browser checks at a 390px mobile viewport confirmed the logo on login and in the signed-in menu header. The temporary UI test account was deleted after the check.

## Android LAN APK

- Deliverable: [MeatMunchersGo-admin-phone-lan.apk](./MeatMunchersGo-admin-phone-lan.apk)
- Build output: `android/app/build/outputs/apk/release/app-release.apk`
- Size: 66,591,309 bytes.
- APK signature verification passed with one signer and APK Signature Scheme v2.
- The packaged JavaScript bundle contains `http://192.168.1.4:5000/api`; it does not contain the emulator-only `10.0.2.2` address.
- The APK is configured for this laptop's current LAN address. Install this build on the phone; the laptop must run the API on port 5000 and the phone must be able to reach it over the same Wi-Fi.

## Test Evidence

- Backend regression suite: `npm test` passed with 13 tests and exit code 0.
- Expo web export completed with exit code 0.
- The restarted API connected to MongoDB at `127.0.0.1`, listened on port 5000, returned health status `ok`, and accepted the configured admin login with role `admin`.
- Live API checks passed for admin customer/deal access, unauthenticated `401`, customer-to-admin `403`, and customer summaries omitting password fields.
- Unit tests cover deal activation, date-only expiry boundaries, duplicate/invalid codes, and rejection of expired or inactive deals at order creation.
- Browser flow passed through admin login, customer summary display, deal creation, customer login, promo validation, order submission, and order appearance in the customer's order list.
- The order applied the server-side 17% discount (PKR 204 on PKR 1,200) and produced the expected PKR 1,236 total. The admin customer summary reflected one order and PKR 1,236 spend.
- Temporary browser users, promo deal, and order were removed after verification.
- The browser's post-submit alert assertion did not appear; order creation and navigation to the order list succeeded and were independently verified through the live API.
- The updated release APK installed over the existing emulator app with `adb install -r` and launched without an app crash. On Android 16 (1080×2424, gesture navigation), Cart, Reserve, Orders, and Profile navigation was exercised; the logo, cart promo/review controls, reservation fields/review button, bottom tabs, and system gesture bar remained visible without overlap. The emulator could not reach the laptop API because it is not connected to Tailscale; it showed the app's retry state. A transient Android System UI unresponsive prompt appeared under emulator load, but the app process remained alive and navigation continued.
- The branded Tailscale APK was verified with `apksigner`; its bundle targets `100.87.186.90:5000`, and the Android resource table includes the launcher icon and configured splash drawable.

## Configuration and Remaining Constraints

- Admin account configuration remains in ignored `server/.env`; the password is hashed before being stored in MongoDB and is not included in the APK or source-controlled files.
- The local API must be started with `npm start` from the `server` directory. The Tailscale APK requires both devices to be connected to the same tailnet and the laptop's Tailscale address to remain the same.
- The LAN APK requires same-Wi-Fi access; the Tailscale APK works over the tailnet and does not require the devices to share Wi-Fi.
- Windows Firewall has a Node.js TCP port 5000 inbound rule scoped to the laptop's Tailscale address and the phone's Tailscale IP.
- Actual installation and login from a physical phone remain unverified.
- The APK is for local sideload testing, not Play Store distribution.
