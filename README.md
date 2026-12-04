# Table Reservation Clients

Two independent React applications for the `restaurant-table-reservation` API:

- `booking-widget` — a customer-facing embed-ready booking journey.
- `restaurant-console` — a restaurant operations console.

The console now includes a live-service board and a drag-and-drop floor-plan editor. Table positions, shapes, and live visual statuses are retained per venue in the browser's local storage because the current backend table schema does not yet contain layout fields (`x`, `y`, `shape`, or `status`).

Set `VITE_API_URL` to the API gateway (defaults to `http://localhost:3000`). The widget is intentionally standalone: it can be hosted on its own subdomain or embedded in an iframe.

```bash
npm install
npm run dev:widget
npm run dev:console
```
