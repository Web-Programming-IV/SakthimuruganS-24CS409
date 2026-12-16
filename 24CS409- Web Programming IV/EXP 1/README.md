# Local Service Booking

An Expo (React Native) mobile app for customers, service providers, and admins, backed by a Flask REST API and SQLite.

The starter catalog is configured for Tamil Nadu: prices are shown in INR, booking addresses include a selectable Tamil Nadu city, and phone fields use the +91 format. Starter prices are examples and can be changed by an admin.

## What is included

- Customer registration/login, service search, booking, cancellation, and payment records
- Provider booking inbox with accept/reject actions and completion status
- Admin views and controls for users, services, bookings, and provider assignment
- Profile and password updates
- Cash payment selection and demo payment records
- Password hashing, JWT bearer authentication, and role-based API access
- Seeded service categories and a starter admin account

Payments are **records only**. The demo endpoint does not charge a card or connect to a payment gateway.

## Run the API

From `backend`:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:JWT_SECRET_KEY = "replace-with-a-long-random-secret"
flask --app app run --host 0.0.0.0 --port 5000
```

The database file (`service_booking.db`) is created in `backend` on first run. A starter admin is seeded:

- Email: `admin@example.com`
- Password: `Admin123!`

Change the starter password from the app's Profile screen before using the app beyond local development. The API also supports `FLASK_DATABASE_URL` and `ADMIN_EMAIL` / `ADMIN_PASSWORD` environment variables; see [backend/.env.example](./backend/.env.example) for the variable names.

## Run the mobile app

From the project root:

```powershell
npm install
npm run start
```

The app defaults to the Android emulator API address on Android and `127.0.0.1` on iOS simulators. For a physical device, set `EXPO_PUBLIC_API_URL` to your computer's reachable LAN address including `/api`, for example:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://192.168.1.25:5000/api"
npm run start
```

Use your computer's LAN IP on a physical device. Ensure the API is running and reachable from the device.

## Notes

- This is a local-development starter, not a production deployment. Configure a strong JWT secret, HTTPS, restrictive CORS, backups, and operational monitoring before deployment.
- The starter admin is created only when the database has no admin user. Update the seeded credentials before sharing a database.
- Cash is only recorded as a payment choice. Demo-online entries are records only; neither option processes a payment.
