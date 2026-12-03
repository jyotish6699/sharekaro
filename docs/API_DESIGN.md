# ShareKaro — API Design Specification

## 1. API Overview

**Backend:** Python + FastAPI  
**API Style:** REST  
**Data Format:** JSON  
**Authentication:** JWT Bearer Token  
**API Prefix:** `/api/v1`

Base URL during local development:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

All protected endpoints require an authenticated user.

Example authorization header:

`Authorization: Bearer <access_token>`

## 2. Standard API Response

Successful response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Invalid request",
  "detail": "A useful explanation of the error"
}
```

Use appropriate HTTP status codes:

- `200` — Successful request.
- `201` — Resource created.
- `204` — Successful operation with no response body.
- `400` — Invalid business operation.
- `401` — Unauthenticated.
- `403` — Unauthorized.
- `404` — Resource not found.
- `409` — Conflict.
- `422` — Validation error.
- `429` — Rate limit exceeded.
- `500` — Internal server error.

Never expose internal stack traces, secrets, or database credentials.

## 3. Authentication APIs

Base path: `/api/v1/auth`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/register` | Register student | Public |
| POST | `/login` | Login | Public |
| POST | `/refresh` | Refresh access token if refresh-token flow is implemented | Authenticated |
| POST | `/logout` | Logout/revoke refresh token | Authenticated |
| GET | `/me` | Get current user | Authenticated |

### Register request

```json
{
  "full_name": "Demo Student",
  "email": "student@example.edu",
  "password": "StrongPassword123"
}
```

### Login request

```json
{
  "email": "student@example.edu",
  "password": "StrongPassword123"
}
```

### Login response example

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "example-token",
    "token_type": "bearer",
    "user": {
      "id": "user-uuid",
      "full_name": "Demo Student",
      "role": "student",
    }
  }
}
```

Never use the example token as a real credential.

Use secure refresh-token storage and revocation if refresh tokens are implemented. Do not store long-lived secrets in browser local storage.

## 4. Marketplace Access

All authenticated users can use marketplace endpoints. The API does not require student identity verification.

## 5. Student Profile APIs

Base path: `/api/v1/users`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/me` | Get own profile | Authenticated |
| PUT | `/me` | Update own profile | Authenticated |
| GET | `/{user_id}` | View public profile | Authenticated |
| POST | `/me/profile-image` | Upload profile image | Authenticated |
| GET | `/{user_id}/reviews` | View public reviews | Authenticated |

Private information such as email, student ID, and hidden phone number must not be exposed in public profile responses.

Users cannot modify their role, ratings, or transaction counts.

## 6. Category APIs

Base path: `/api/v1/categories`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/` | List approved categories | Authenticated |
| POST | `/` | Suggest custom category | Authenticated student |
| GET | `/{category_id}` | Get category | Authenticated |

Administrative approval endpoints are defined in the admin section.

## 7. Listing APIs

Base path: `/api/v1/listings`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/` | Browse approved listings | Public |
| POST | `/` | Create listing | Authenticated student |
| GET | `/{listing_id}` | View listing | Public |
| PUT | `/{listing_id}` | Update own listing | Owner |
| DELETE | `/{listing_id}` | Delete/deactivate own listing | Owner |
| POST | `/{listing_id}/images` | Upload listing images | Owner |
| PATCH | `/{listing_id}/availability` | Change availability | Owner |

### Listing creation request

```json
{
  "title": "Scientific Calculator",
  "description": "Casio scientific calculator in good condition",
  "category_id": "category-uuid",
  "condition": "good",
  "sharing_type": "paid",
  "price_per_day": 20,
  "deposit_amount": 50,
  "hostel": "Hostel A",
  "block": "Block 2",
  "pickup_location": "Hostel A reception"
}
```

### Listing search query parameters

`GET /api/v1/listings`

Supported filters:

- `search`
- `category_id`
- `sharing_type`
- `min_price`
- `max_price`
- `hostel`
- `block`
- `availability_status`
- `page`
- `page_size`
- `sort_by`

Example:

`/api/v1/listings?search=calculator&sharing_type=paid&hostel=Hostel%20A&page=1&page_size=12`

Validate every filter on the backend.

Only active, available listings should appear in normal discovery results.

## 8. Wanted-Item Request APIs

Base path: `/api/v1/item-requests`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/` | Browse open requests | Public |
| POST | `/` | Create wanted request | Authenticated student |
| GET | `/{request_id}` | View request | Public |
| PUT | `/{request_id}` | Update own request | Request owner |
| DELETE | `/{request_id}` | Cancel own request | Request owner |

### Request creation example

```json
{
  "title": "Need a scientific calculator",
  "description": "Need it for an examination",
  "category_id": "category-uuid",
  "budget": 50,
  "sharing_preference": "either",
  "start_date": "2026-12-05",
  "end_date": "2026-12-08",
  "hostel": "Hostel A",
  "block": "Block 2",
  "preferred_location": "Near Hostel A"
}
```

Validate dates and budget on the backend.

## 9. Search and AI Search APIs

Base path: `/api/v1/search`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/listings` | Structured listing search | Authenticated student |
| POST | `/natural-language` | Interpret natural-language search | Authenticated student |

Example request:

```json
{
  "query": "Find a free calculator near my hostel for three days"
}
```

Example response:

```json
{
  "success": true,
  "message": "Search criteria extracted",
  "data": {
    "keywords": ["calculator"],
    "sharing_type": "free",
    "duration_days": 3,
    "location": "my hostel"
  }
}
```

The backend must convert AI-extracted criteria into validated database filters.

AI must not independently determine item availability or access permissions.

## 10. Gemini AI APIs

Base path: `/api/v1/ai`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/generate-description` | Generate listing description | Authenticated student |
| POST | `/recognize-image` | Analyze item image | Authenticated student |
| POST | `/match-requests` | Find matching requests/listings | Authenticated student |
| POST | `/moderate-content` | Flag potentially inappropriate content | Backend/admin workflow |
| POST | `/assistant` | Conversational assistant | Authenticated student |

### Description generation request

```json
{
  "title": "Scientific Calculator",
  "condition": "Good",
  "sharing_type": "paid",
  "price_per_day": 20
}
```

The response should contain suggested text for the student to review.

AI-generated content must not be published automatically.

### Image recognition request

Use a validated image upload or an authorized storage reference.

Never accept arbitrary private storage URLs without authorization checks.

### AI endpoint rules

- Keep Gemini API keys on the backend.
- Validate incoming data.
- Apply rate limits.
- Handle timeouts.
- Validate AI output before returning it.
- Provide clear errors when AI is unavailable.
- Do not invent listing facts.
- Never let AI change transaction status or approve users.

## 11. Chat APIs

Base path: `/api/v1/conversations`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/` | List own conversations | Participant |
| POST | `/` | Start/find conversation | Authenticated student |
| GET | `/{conversation_id}/messages` | Retrieve messages | Participant |
| POST | `/{conversation_id}/messages` | Send message | Participant |
| PATCH | `/{conversation_id}/read` | Mark messages as read | Participant |

### Message request

```json
{
  "message_text": "Is the calculator available tomorrow?"
}
```

Only conversation participants can read or send messages.

Validate that the sender is not suspended and that messaging is allowed.

## 12. Transaction APIs

Base path: `/api/v1/transactions`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/` | List own transactions | Participant |
| POST | `/` | Request an item | Authenticated student |
| GET | `/{transaction_id}` | View transaction | Participant |
| PATCH | `/{transaction_id}/terms` | Propose/update terms | Participant |
| POST | `/{transaction_id}/agree` | Accept final terms | Participant |
| POST | `/{transaction_id}/cancel` | Cancel before handover | Participant |
| POST | `/{transaction_id}/confirm-handover` | Confirm handover | Participant |
| POST | `/{transaction_id}/confirm-receipt` | Confirm receipt | Borrower |
| POST | `/{transaction_id}/confirm-return` | Confirm return | Borrower |
| POST | `/{transaction_id}/confirm-return-received` | Confirm returned item received | Owner |
| POST | `/{transaction_id}/report-dispute` | Raise dispute | Participant |
| POST | `/{transaction_id}/evidence` | Upload evidence | Participant |

### Transaction creation example

```json
{
  "listing_id": "listing-uuid",
  "start_date": "2026-12-05",
  "due_date": "2026-12-08"
}
```

The backend should retrieve the listing's owner and validate the listing before creating the transaction.

### Agreement example

```json
{
  "agreed_price": 50,
  "deposit_amount": 0,
  "start_date": "2026-12-05",
  "due_date": "2026-12-08"
}
```

The backend must ensure that both participants agree to the same final terms before moving to the agreed state.

Never trust a frontend-provided owner ID, borrower ID, payment status, or transaction status.

### Important transaction rules

- Free borrowing must have zero rental price.
- Paid renting must have a non-negative agreed amount.
- Deposits are optional.
- Borrower must explicitly accept the deposit.
- Both parties confirm handover.
- Borrower confirms return.
- Owner confirms receipt of returned item.
- Only then can the transaction be completed.
- Cancellation is allowed only before handover.
- Overdue status is calculated using the due date and transaction state.

## 13. Reviews APIs

Base path: `/api/v1/reviews`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/` | Submit review | Completed transaction participant |
| GET | `/user/{user_id}` | View user reviews | Authenticated |
| GET | `/transaction/{transaction_id}` | View transaction reviews | Transaction participant |

### Review example

```json
{
  "transaction_id": "transaction-uuid",
  "rating": 5,
  "comment": "Friendly and responsible student."
}
```

Backend must validate:

- Transaction is completed.
- Reviewer is a participant.
- Reviewee is the other participant.
- No duplicate review exists.
- Rating is between 1 and 5.

## 14. Notification APIs

Base path: `/api/v1/notifications`

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/` | List own notifications | Authenticated |
| GET | `/unread-count` | Get unread count | Authenticated |
| PATCH | `/{notification_id}/read` | Mark notification as read | Owner |
| POST | `/mark-all-read` | Mark all own notifications as read | Authenticated |

Never allow one user to access another user's notifications.

## 15. Admin APIs

Base path: `/api/v1/admin`

Every endpoint in this section requires administrator authorization.

### User management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users` | List users |
| GET | `/users/{user_id}` | View user |
| PATCH | `/users/{user_id}/status` | Suspend/reactivate user |

### Listing moderation

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/listings` | List listings for moderation |
| POST | `/listings/{listing_id}/approve` | Approve listing |
| POST | `/listings/{listing_id}/reject` | Reject listing |
| POST | `/listings/{listing_id}/disable` | Disable listing |

### Category management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/categories` | List all categories |
| POST | `/categories` | Create category |
| PATCH | `/categories/{category_id}` | Update category |
| DELETE | `/categories/{category_id}` | Deactivate/delete category |

### Reports and disputes

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/reports` | List reports |
| GET | `/reports/{report_id}` | View report |
| PATCH | `/reports/{report_id}` | Update report |
| GET | `/disputes` | List disputed transactions |

### Monitoring and analytics

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/transactions` | Monitor transactions |
| GET | `/overdue` | List overdue transactions |
| GET | `/analytics` | Platform statistics |
| GET | `/audit-logs` | View admin audit logs |

All administrative changes must be authorized and recorded in audit logs where appropriate.

## 16. File Upload APIs

Use authenticated backend-controlled upload operations or securely generated Supabase signed upload URLs.

Supported upload purposes:

- Profile pictures.
- Listing images.
- Transaction evidence.

Validate:

- File size.
- Allowed content types.
- Actual file content where feasible.
- Uploading user's authorization.
- Resource ownership.

Never expose private storage credentials.

## 17. Health Check API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Basic application health |
| GET | `/health/ready` | Database/readiness check |

Do not expose secrets or detailed internal configuration in health responses.

## 18. Pagination and Filtering

List endpoints should support pagination.

Example:

`?page=1&page_size=20`

Recommended response:

```json
{
  "success": true,
  "message": "Records retrieved",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "page_size": 20,
      "total": 0,
      "total_pages": 0
    }
  }
}
```

Validate maximum page size.

## 19. API Security Rules

1. Use JWT authentication for protected endpoints.
2. Verify roles and permissions in the backend.
3. Enforce authentication, roles, and resource permissions.
4. Validate resource ownership.
5. Validate all incoming data with Pydantic.
6. Apply rate limits to authentication and AI endpoints.
7. Prevent unauthorized file access.
8. Use parameterized database operations through SQLAlchemy.
9. Restrict CORS to configured frontend origins.
10. Avoid exposing sensitive information in API responses.
11. Use appropriate HTTP status codes.
12. Validate transaction state transitions.
13. Log important security and administrative events.

## 20. Implementation Priorities

Build and test API groups in this order:

1. Authentication.
2. Student profiles.
3. Categories.
4. Listings and image uploads.
5. Listing search and filtering.
6. Wanted-item requests.
7. Transaction creation and agreement.
8. Handover and return confirmation.
9. Admin dashboard and moderation.
10. Notifications and chat.
11. Reviews and overdue management.
12. Gemini AI endpoints.
13. Advanced reports and analytics.

Do not implement every endpoint as an empty placeholder.

Implement real backend logic for each endpoint that is exposed to the frontend.

Keep API contracts consistent with the database schema and frontend TypeScript types.