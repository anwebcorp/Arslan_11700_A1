# Restaurant Android App

The customer and manager app is built with Expo SDK 58 and React Native; use Expo Go for SDK 58 when testing. The Express API and MongoDB models are in `server`.

## Run the API

1. In a terminal, open `server` and run `npm install`.
2. Copy `server/.env.example` to `server/.env`.
3. Set `MONGO_URI` to your MongoDB connection string, set `JWT_SECRET` to a unique randomly generated value of at least 32 bytes, and configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the administrator account.
4. Run `npm start` from `server`. The API listens on port 5000.

Set `PAYONEER_PAYMENT_URL` in `server/.env` to your public Payoneer payment link. The server validates that it is an HTTPS Payoneer URL. Customers pay through that link, then a manager must verify the payment in Payoneer and confirm it in the manager dashboard; the shared payment link does not provide automatic order matching or payment verification. Orders cannot move to preparation until the manager confirms payment. Payoneer processing fees may apply.

The server creates or promotes the configured admin account at startup and stores its password as a bcrypt hash. Keep `server/.env` private and never commit it; choose an admin password that is not used for any other account.
The server can fall back to an in-memory MongoDB for local development if the configured database is unavailable; that database is temporary and its data is lost when the server stops. In production, a database connection failure stops the server instead of silently switching to temporary storage. The `npm run seed` script deletes existing database collections before reseeding, so use it only with a disposable development database.
For a disposable development database, `npm run seed` creates `customer@test.com` and `manager@test.com` with password `password123`; it clears all existing collections first.

## Run on Android

1. In the app root, copy `.env.example` to `.env`.
2. The default API URL (`http://10.0.2.2:5000/api`) is for the Android Studio emulator. For a physical phone, set `EXPO_PUBLIC_API_URL` in `.env` to `http://<computer-LAN-IP>:5000/api`; keep the phone and computer on the same Wi-Fi network and allow port 5000 through the computer's firewall.
3. Start Expo from the app root with `npm start`, then open the project in Expo Go on Android or press `a` to launch an installed Android emulator.

Local development uses HTTP in debug builds. Release Android builds disable cleartext traffic and require an HTTPS API URL. The app stores native sign-in tokens using Android secure storage; browser builds use browser storage. Registration requires a 12-character password (maximum 72 UTF-8 bytes).

The API uses secure response headers, an explicit browser-origin allowlist, bounded JSON requests, and rate limits on authentication routes. Set `CORS_ORIGINS` to comma-separated trusted web origins when hosting the browser app. Native mobile requests without an `Origin` header remain allowed. Production must use a unique `JWT_SECRET` of at least 32 random bytes; the server rejects missing or placeholder secrets and will not use temporary in-memory data if MongoDB is unavailable.

These are OWASP MASVS-aligned mobile storage/network controls and OWASP API Security/ASVS server controls; they are not a formal MASVS verification or certification. Release builds require HTTPS, so deploy the API behind a correctly configured TLS endpoint before distributing a production APK.

## Prepare a free public demo backend

The root `render.yaml` configures the API as a Render Free web service. Render Free services sleep after 15 minutes without traffic and can take about a minute to wake; Render does not recommend them for production. MongoDB Atlas Free clusters also have storage and performance limits. Check current provider terms before relying on free tiers.

1. Create a private GitHub repository for App1 and push the project. Do not commit either `.env` file.
2. Create a MongoDB Atlas Free cluster, then create a database user and connection string for it.
3. In Render, choose **New → Blueprint**, connect the private repository, and deploy its `render.yaml`. Enter the Atlas connection string for `MONGO_URI`; Render generates the `JWT_SECRET`.
4. In Atlas **Network Access**, allow the outbound IP ranges shown under the Render service's **Connect → Outbound** tab. Avoid allowing all IP addresses.
5. After Render deploys, open `https://<render-service>.onrender.com/api/health` and confirm it returns `{"status":"ok"}`. Use that HTTPS URL in the EAS build environment variables below.

This creates hosting configuration only; it does not create provider accounts, upload the source, or move your local MongoDB data. If you need the current local menu/users/orders online, decide what data to migrate before using the live database. `npm run seed` clears all collections and is not a data migration tool.

## Build and share an installable Android APK

The app and API must both be reachable by the phones that will use it. Do not use `localhost` or `10.0.2.2` in a distributed build: those addresses refer to each phone itself, not your development computer.

1. Deploy the Express server to a public host and use a hosted MongoDB database. Configure `MONGO_URI` and a long random `JWT_SECRET` in the host's environment settings. Confirm `https://<your-api-host>/api/health` responds successfully.
2. From the app root, install and sign in to Expo's build service:

   ```bash
   npx eas-cli@latest login
   ```

3. Set the public API URL for preview builds (this URL is included in the app, so it is not a secret):

   ```bash
   npx eas-cli@latest env:set --name EXPO_PUBLIC_API_URL --value "https://<your-api-host>/api" --environment preview --visibility plaintext
   npx eas-cli@latest env:set --name EXPO_PUBLIC_API_URL --value "https://<your-api-host>/api" --environment production --visibility plaintext
   ```

4. Build the APK:

   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```

   On the first build, allow EAS to create an Android signing key. When the build finishes, EAS provides a page to download the APK.
5. Send the APK download link to Android users, or download the APK and share it. On each phone, open the link/file and allow that browser or file manager to install unknown apps if Android asks.

For Google Play, use `npx eas-cli@latest build --platform android --profile production` to create an Android App Bundle (`.aab`), then upload it through Google Play Console. Play distribution requires a Play developer account. An APK is for direct Android installation; it cannot be installed on iPhones.

## App features

- Customer registration and sign-in, with sessions restored from device storage.
- Live menu browsing, category filtering, search, and a shopping cart.
- Server-priced orders with promo code validation and order status tracking.
- Table reservations, availability checks, reservation history, and cancellation of pending reservations.
- Manager tools for incoming orders, reservations, menu availability, and menu pricing.
- Admin tools for customer summaries (profile, order count, and spend) and creating, activating, and deactivating percentage promo-code deals.
