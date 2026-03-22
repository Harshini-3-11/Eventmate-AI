# EventMate Backend

## Tech Stack
- Java 17 + Spring Boot 3.2
- Spring Security + JWT
- Spring Data JPA + MySQL
- ZXing (QR Code), JavaMail

## Setup
1. Create MySQL database: `CREATE DATABASE eventmate_db;`
2. Update `application.properties` with your MySQL credentials
3. (Optional) Configure Gmail SMTP in `application.properties`
4. Run: `mvn spring-boot:run`

## API Base URL
`http://localhost:8081/api`

## Key Endpoints
| Method | URL | Description | Auth |
|--------|-----|-------------|------|
| POST | /auth/register | Register user | None |
| POST | /auth/login | Login | None |
| GET | /events/public/all | List all events | None |
| POST | /events | Create event | ADMIN/ORGANIZER |
| POST | /bookings | Book a ticket | USER |
| POST | /payments/process | Simulate payment | USER |
| GET | /notifications | Get notifications | USER |
| POST | /reviews | Submit review | USER |
| GET | /admin/dashboard | Admin stats | ADMIN |

## Roles
- **USER** — Browse, book, pay, review
- **ORGANIZER** — All USER + create/manage events
- **ADMIN** — Full access + user/review management
