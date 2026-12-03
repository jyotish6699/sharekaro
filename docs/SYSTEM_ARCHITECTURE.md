# ShareKaro — System Architecture

## 1. Architecture Overview

ShareKaro uses a client-server architecture.

The frontend communicates with the backend through REST APIs. The backend handles authentication, business logic, database operations, file storage, notifications, and Gemini AI integration.

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Python + FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Hashing | Argon2 or bcrypt |
| AI | Google Gemini API |
| Image Storage | Supabase Storage |
| API Documentation | FastAPI Swagger/OpenAPI |

## 2. High-Level Architecture

```text
                  STUDENT / ADMIN
                         |
                         v
              React + TypeScript
                  Frontend
                         |
                    REST API
                         |
                         v
                Python + FastAPI
                    Backend
                         |
        +----------------+----------------+
        |                |                |
        v                v                v
   PostgreSQL       Supabase         Gemini API
   Database         Storage          AI Services
        |
        v
  Application Data
```

The frontend must never communicate directly with Gemini using a secret API key.

All Gemini requests must pass through the backend.

## 3. Frontend Architecture

Use React with TypeScript and Vite.

### Main responsibilities

- Render application pages.
- Handle navigation.
- Manage forms.
- Validate user input before submission.
- Display API responses.
- Manage authentication state.
- Display listings and requests.
- Support chat and notifications.
- Display student and admin dashboards.
- Communicate with FastAPI.

### Suggested folder structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── listings/
│   │   ├── requests/
│   │   ├── transactions/
│   │   └── chat/
│   ├── pages/
│   │   ├── auth/
│   │   ├── student/
│   │   └── admin/
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── listing.service.ts
│   │   └── transaction.service.ts
│   ├── hooks/
│   ├── context/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
└── vite.config.ts
```

This structure is a guide. Keep the implementation straightforward and avoid unnecessary abstraction.

## 4. Backend Architecture

Use Python and FastAPI.

### Main responsibilities

- Registration and authentication.
- Authorization and role checking.
- Profile management.
- Listing management.
- Wanted-item requests.
- Search and filtering.
- Chat and messaging.
- Transaction management.
- Handover and return confirmation.
- Reviews and ratings.
- Notifications.
- Admin operations.
- Gemini AI integration.
- File-upload authorization.

### Suggested folder structure

```text
backend/
├── app/
│   ├── main.py
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── database.py
│   ├── models/
│   ├── schemas/
│   ├── routers/
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── listings.py
│   │   ├── requests.py
│   │   ├── transactions.py
│   │   ├── messages.py
│   │   ├── reviews.py
│   │   ├── notifications.py
│   │   ├── admin.py
│   │   └── ai.py
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── listing_service.py
│   │   ├── transaction_service.py
│   │   ├── notification_service.py
│   │   └── gemini_service.py
│   └── utils/
├── tests/
├── requirements.txt
└── .env
```

Use dependency injection for database sessions and authenticated users.

## 5. Database Architecture

PostgreSQL is the primary source of truth.

SQLAlchemy manages database interactions.

The database stores:

- Users.
- Listings.
- Categories.
- Wanted-item requests.
- Conversations.
- Messages.
- Transactions.
- Transaction evidence.
- Reviews.
- Notifications.
- Reports and disputes.

Use foreign keys, indexes, unique constraints, and appropriate database transactions.

Use UTC timestamps in the database and display dates in the user's local timezone.

Database migrations should use Alembic.

## 6. Authentication and Authorization

Use JWT-based authentication.

### Authentication flow

1. Student registers.
2. Backend validates registration details.
3. Password is hashed securely.
4. User record is created.
5. Student logs in.
6. Backend issues access credentials.
7. Frontend uses credentials for authenticated API calls.

### Authorization rules

**Public users**
- Can access public landing and login/registration pages.

**Registered students**
- Can use marketplace functionality, including listings, wanted requests, chat, and transactions.

**Administrators**
- Can access administrative endpoints and dashboards.

Every protected backend endpoint must independently enforce authorization. Hiding a frontend button is not sufficient security.

## 7. Supabase Storage Architecture

Supabase Storage stores uploaded images and documents.

### Suggested storage buckets

- `profile-images`
- `listing-images`
- `transaction-evidence`

### Security requirements

- Listing images can be publicly accessible if appropriate.
- Transaction evidence must be accessible only to transaction participants and authorized administrators.
- Validate file type and size.
- Never trust a filename or MIME type supplied by the browser alone.

Use backend-generated signed upload/download URLs or securely validated uploads.

Do not expose Supabase service-role keys in frontend code.

## 8. Gemini AI Architecture

Gemini is an optional AI service used to improve the user experience.

### Request flow

```text
Student
   |
   v
React Frontend
   |
   v
FastAPI AI Endpoint
   |
   v
Gemini Service
   |
   v
Google Gemini API
   |
   v
FastAPI Validation
   |
   v
Frontend Response
```

### AI capabilities

1. Image recognition.
2. Natural-language search.
3. Smart matching.
4. Listing description generation.
5. Content moderation.
6. Conversational assistant.

### AI security and reliability

- Store the Gemini API key only on the backend.
- Validate all AI responses.
- Handle timeouts and API errors.
- Apply request-size limits.
- Apply rate limiting.
- Never trust AI output as authorization.
- Never allow AI to approve transactions automatically.
- Backend database records remain the source of truth.
- Provide useful fallback behavior if Gemini is unavailable.

## 9. Communication and Notifications

### In-app messaging

Store conversations and messages in PostgreSQL.

A conversation should be associated with the relevant students and, where applicable, a listing or transaction.

Verify conversation membership before allowing access to messages.

For the initial MVP, polling can be used to retrieve new messages. Real-time WebSocket communication can be added later.

### Notifications

Store notifications in PostgreSQL.

The frontend retrieves notifications through authenticated APIs.

Email delivery should use a configurable email provider.

The system must continue functioning if email delivery is not configured.

## 10. Transaction Architecture

The backend controls the transaction lifecycle.

```text
REQUESTED
    |
    v
NEGOTIATING
    |
    v
AGREED
    |
    v
HANDOVER PENDING
    |
    v
ACTIVE
    |
    v
RETURN PENDING
    |
    v
COMPLETED
```

Cancellation is allowed before handover.

After handover, the transaction must follow the return or dispute process.

All state transitions must be validated by backend business logic.

Store agreed price, deposit, dates, participants, and confirmation timestamps.

Money is exchanged offline. ShareKaro does not hold or transfer funds.

## 11. Security Architecture

Implement the following:

- Secure password hashing.
- JWT expiration and validation.
- Role-based access control.
- Ownership checks.
- Input validation.
- SQL injection protection through SQLAlchemy.
- CORS restricted to configured frontend origins.
- Rate limiting for sensitive endpoints.
- Secure file access.
- Environment variables for secrets.
- Error handling without exposing internal secrets.
- Audit logs for important admin actions.
- Protection against unauthorized transaction updates.

Never commit `.env` or API keys to version control.

## 12. Configuration and Environment

Backend configuration should be loaded from environment variables.

Expected configuration includes:

```env
DATABASE_URL=
JWT_SECRET_KEY=
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

GEMINI_API_KEY=
GEMINI_MODEL=

FRONTEND_URL=
BACKEND_URL=

EMAIL_PROVIDER=
EMAIL_API_KEY=
EMAIL_FROM_ADDRESS=
```

This is an example configuration list, not a file containing real credentials.

Validate required configuration during application startup.

The application should clearly indicate which optional integrations are not configured.

## 13. Development and Deployment

### Local development

- Frontend runs through Vite.
- Backend runs through Uvicorn.
- PostgreSQL runs locally or through a configured hosted database.
- Supabase provides file storage.
- Gemini is enabled when a valid API key is configured.

### Development principles

- Keep frontend and backend independently runnable.
- Provide database initialization and migration instructions.
- Provide seed data for fictional demo accounts.
- Provide clear startup commands.
- Include health-check endpoints.
- Include useful API documentation through FastAPI Swagger.

### Deployment readiness

The application should support deployment to separate frontend and backend hosting providers.

Production secrets must be configured through the hosting environment, never committed to source control.

## 14. Architecture Priorities

Build in this order:

1. Application setup and database connection.
2. Authentication and user profiles.
3. Listings and categories.
4. Search, filtering, and wanted-item requests.
5. Borrowing/renting transactions.
6. Handover and return.
7. Basic admin dashboard.
8. Chat and notifications.
10. Reviews and overdue management.
11. Gemini AI capabilities.
12. Advanced moderation, reporting, and analytics.

**Important:** Deliver a working, testable MVP before investing time in visual polish or complex architecture. Do not build unnecessary abstractions or infrastructure for features that are not yet implemented.