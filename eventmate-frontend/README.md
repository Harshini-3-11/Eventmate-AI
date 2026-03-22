# EventMate Frontend

## Tech Stack
- React 18 + React Router v6
- Axios (API calls)
- react-hot-toast (notifications)
- date-fns (date formatting)

## Setup
1. `npm install`
2. Make sure backend is running at `http://localhost:8081`
3. `npm start` — opens at http://localhost:3000

## Features
- Landing page with hero, categories, featured events
- Browse & search events with filters
- Role-based auth (User / Organizer / Admin)
- Seat selection grid
- Payment simulation (Card / UPI / Wallet)
- QR ticket display in My Bookings
- Notification center with unread count
- Review system with star ratings
- Admin dashboard with stats, user/event/review management

## Routes
| Path | Description |
|------|-------------|
| / | Landing page |
| /events | Browse events |
| /events/:id | Event detail |
| /book/:eventId | Seat selection & booking |
| /payment/:bookingId | Payment page |
| /dashboard | User dashboard |
| /my-bookings | My tickets + QR codes |
| /notifications | Notification center |
| /reviews | Submit & view reviews |
| /admin | Admin dashboard |
| /admin/events | Manage events |
| /admin/users | Manage users |
| /admin/reviews | Review moderation |
