# Backend integration notes

The two clients use the existing gateway exactly as it is exposed. The booking widget is fully compatible with the current guest flow: registration/login, restaurant/table discovery, create booking, list a guest's own bookings, and cancellation.

The gateway also does not enable CORS at present. Add `app.enableCors({ origin: [...] })` to `apps/api-gateway/src/main.ts` for the widget and console origins before running them separately in a browser.

The management console covers restaurant profile, location, hours, house rules, floors, tables, reservation views, and notifications. Before using it in production, the API needs these server-side additions or corrections:

1. `GET /reservations?restaurantId=…` currently always adds the authenticated user's `userId` to its filter. A restaurant owner therefore only sees reservations they personally made, not their venue's bookings. Add an owner-authorized restaurant-scoped query.
2. There is no reservation status update endpoint, so operators cannot confirm, complete, mark no-show, or cancel a guest booking on behalf of a venue.
3. Restaurant, floor, table, and combination mutation routes are authenticated but do not enforce ownership in the gateway/service. Add owner checks before using the console with multiple restaurant accounts.
4. The API exposes create/list/delete table combinations, but has no `PUT` operation. The console should add a visual combination editor once an owner-authorized restaurant operation API is available.
5. The current table endpoint does not calculate availability by date/time. The widget filters capacity locally; the booking create call remains the authoritative conflict check. Add an availability endpoint to show only truly free tables before submission.

These are API limitations, not client workarounds: enforcing them in the browser would be insecure.
