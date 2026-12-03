# ShareKaro — Database Schema

## 1. Database Overview

**Database:** PostgreSQL  
**ORM:** SQLAlchemy  
**Migrations:** Alembic

PostgreSQL is the primary source of truth for all application data.

Use UUID primary keys for major entities, foreign-key constraints, indexes, timestamps, and appropriate database transactions.

Use UTC for stored timestamps.

## 2. Database Naming Conventions

- Table names: lowercase plural snake_case.
- Column names: lowercase snake_case.
- Primary key: `id`.
- Foreign keys: `<entity>_id`.
- Creation timestamp: `created_at`.
- Update timestamp: `updated_at`.
- Use UUID identifiers where appropriate.
- Use SQLAlchemy enums or validated string values for statuses.
- Store monetary values using `NUMERIC(10,2)`, never floating-point types.

## 3. Entity Relationship Overview

```text
users
  |
  +---- listings -------- categories
  |
  +---- item_requests --- categories
  |
  +---- conversations
  |          |
  |          +---- messages
  |
  +---- transactions
  |          |
  |          +---- transaction_evidence
  |          +---- reviews
  |
  +---- notifications
  |
  +---- reports
  |
  +---- audit_logs
```

Users participate in listings, requests, conversations, transactions, and reviews.

## 4. Users Table

**Table:** `users`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| full_name | VARCHAR(150) | Not null |
| email | VARCHAR(255) | Unique, not null |
| password_hash | VARCHAR(255) | Not null |
| profile_image_url | TEXT | Nullable |
| department | VARCHAR(150) | Nullable |
| course | VARCHAR(150) | Nullable |
| hostel | VARCHAR(100) | Nullable |
| block | VARCHAR(100) | Nullable |
| phone_number | VARCHAR(20) | Nullable |
| phone_visible | BOOLEAN | Default false |
| role | VARCHAR(20) | Default student |
| account_status | VARCHAR(30) | Default active |
| average_rating | NUMERIC(3,2) | Default 0 |
| completed_transactions | INTEGER | Default 0 |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |

### Allowed values

`role`:
- student
- admin

`account_status`:
- active
- suspended
- disabled

### Rules

- Email must be unique and normalized.
- Passwords must be securely hashed.
- Authenticated students can use marketplace features.
- Users cannot assign themselves the admin role.
- Rating and completed transaction counts should be calculated or updated from trusted transaction/review records.
- Phone visibility defaults to false.

## 5. Legacy Verification Data

Student identity verification is not part of the active product flow. Existing deployments may retain legacy verification columns or rows; they are not used to authorize marketplace access and are left untouched rather than dropped automatically.

## 6. Categories Table

**Table:** `categories`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR(100) | Unique, not null |
| description | TEXT | Nullable |
| is_predefined | BOOLEAN | Default false |
| status | VARCHAR(20) | Default approved |
| created_by | UUID | FK users.id, nullable |
| created_at | TIMESTAMPTZ | Not null |

### Initial predefined categories

- Books & Notes
- Electronics
- Tools & Equipment
- Sports Equipment
- Photography
- Travel Items

Custom categories require admin approval before general use.

## 7. Listings Table

**Table:** `listings`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| owner_id | UUID | FK users.id |
| category_id | UUID | FK categories.id |
| title | VARCHAR(200) | Not null |
| description | TEXT | Not null |
| condition | VARCHAR(30) | Not null |
| sharing_type | VARCHAR(20) | Not null |
| price_per_day | NUMERIC(10,2) | Default 0 |
| deposit_amount | NUMERIC(10,2) | Default 0 |
| hostel | VARCHAR(100) | Nullable |
| block | VARCHAR(100) | Nullable |
| pickup_location | VARCHAR(255) | Not null |
| availability_status | VARCHAR(30) | Default available |
| moderation_status | VARCHAR(30) | Default pending |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |

### Sharing types

- free
- paid

### Availability statuses

- available
- reserved
- borrowed
- rented
- unavailable

### Moderation statuses

- pending
- approved
- rejected
- disabled

### Rules

- Free listings must have a zero rental price.
- Paid listings must have a valid non-negative daily price.
- Deposit is optional.
- Authenticated students can create listings.
- Listings owned by suspended users must not be available for new transactions.
- Active listings are visible to students.
- Do not allow an item to be booked in conflicting active transactions.

## 8. Listing Images Table

**Table:** `listing_images`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| listing_id | UUID | FK listings.id |
| image_url | TEXT | Not null |
| display_order | INTEGER | Default 0 |
| created_at | TIMESTAMPTZ | Not null |

A listing may have multiple images.

## 9. Item Requests Table

**Table:** `item_requests`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| requester_id | UUID | FK users.id |
| category_id | UUID | FK categories.id, nullable |
| title | VARCHAR(200) | Not null |
| description | TEXT | Nullable |
| budget | NUMERIC(10,2) | Nullable |
| sharing_preference | VARCHAR(20) | Default either |
| start_date | DATE | Not null |
| end_date | DATE | Not null |
| hostel | VARCHAR(100) | Nullable |
| block | VARCHAR(100) | Nullable |
| preferred_location | VARCHAR(255) | Nullable |
| status | VARCHAR(20) | Default open |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |

### Sharing preferences

- free
- paid
- either

### Statuses

- open
- matched
- fulfilled
- cancelled

### Rules

- End date must not precede start date.
- Budget must be non-negative.
- Authenticated students can publish requests.

## 10. Conversations Table

**Table:** `conversations`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| participant_one_id | UUID | FK users.id |
| participant_two_id | UUID | FK users.id |
| listing_id | UUID | FK listings.id, nullable |
| item_request_id | UUID | FK item_requests.id, nullable |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |

### Rules

- Participants must be different users.
- Only conversation participants can read or send messages.
- Avoid duplicate conversations for the same participant pair and context.
- Backend must validate participant membership on every request.

## 11. Messages Table

**Table:** `messages`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| conversation_id | UUID | FK conversations.id |
| sender_id | UUID | FK users.id |
| message_text | TEXT | Not null |
| is_read | BOOLEAN | Default false |
| created_at | TIMESTAMPTZ | Not null |

Messages are visible only to conversation participants and authorized administrators when needed for a reported case.

## 12. Transactions Table

**Table:** `transactions`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| listing_id | UUID | FK listings.id |
| owner_id | UUID | FK users.id |
| borrower_id | UUID | FK users.id |
| conversation_id | UUID | FK conversations.id, nullable |
| start_date | DATE | Not null |
| due_date | DATE | Not null |
| agreed_price | NUMERIC(10,2) | Default 0 |
| deposit_amount | NUMERIC(10,2) | Default 0 |
| payment_status | VARCHAR(30) | Default not_required |
| deposit_status | VARCHAR(30) | Default not_required |
| transaction_status | VARCHAR(30) | Default requested |
| cancellation_reason | TEXT | Nullable |
| owner_handover_confirmed_at | TIMESTAMPTZ | Nullable |
| borrower_receipt_confirmed_at | TIMESTAMPTZ | Nullable |
| borrower_return_confirmed_at | TIMESTAMPTZ | Nullable |
| owner_return_confirmed_at | TIMESTAMPTZ | Nullable |
| completed_at | TIMESTAMPTZ | Nullable |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |

### Transaction statuses

- requested
- negotiating
- agreed
- handover_pending
- active
- return_pending
- completed
- cancelled
- overdue
- disputed

### Payment statuses

- not_required
- pending_offline
- paid_offline
- disputed

### Deposit statuses

- not_required
- pending
- paid_offline
- returned_offline
- disputed

### Rules

- Owner and borrower must be different users.
- Authenticated students can initiate transactions.
- Agreed price and deposit cannot be negative.
- Free borrowing has zero rental price.
- Both parties must agree to the final terms.
- Both parties must confirm handover before the transaction becomes active.
- Both parties must confirm return before completion.
- Cancellation is permitted only before handover.
- All status changes must be validated by backend logic.
- Use database transactions for critical status updates.
- Prevent conflicting active reservations for the same listing and dates.

## 13. Transaction Evidence Table

**Table:** `transaction_evidence`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| transaction_id | UUID | FK transactions.id |
| uploaded_by | UUID | FK users.id |
| evidence_type | VARCHAR(30) | Not null |
| image_url | TEXT | Not null |
| description | TEXT | Nullable |
| created_at | TIMESTAMPTZ | Not null |

### Evidence types

- before_handover
- handover
- return_condition
- after_return
- dispute

Only transaction participants and authorized admins can access relevant evidence.

## 14. Reviews Table

**Table:** `reviews`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| transaction_id | UUID | FK transactions.id |
| reviewer_id | UUID | FK users.id |
| reviewee_id | UUID | FK users.id |
| rating | INTEGER | Not null |
| comment | TEXT | Nullable |
| created_at | TIMESTAMPTZ | Not null |

### Rules

- Rating must be between 1 and 5.
- Only completed transaction participants can review each other.
- One review per reviewer per transaction.
- Reviewer and reviewee must be different.
- Add a unique constraint on `(transaction_id, reviewer_id)`.

## 15. Notifications Table

**Table:** `notifications`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| user_id | UUID | FK users.id |
| notification_type | VARCHAR(50) | Not null |
| title | VARCHAR(200) | Not null |
| message | TEXT | Not null |
| related_entity_type | VARCHAR(50) | Nullable |
| related_entity_id | UUID | Nullable |
| is_read | BOOLEAN | Default false |
| created_at | TIMESTAMPTZ | Not null |

Notifications support in-app alerts and unread counts.

## 16. Reports Table

**Table:** `reports`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| reporter_id | UUID | FK users.id |
| reported_user_id | UUID | FK users.id, nullable |
| listing_id | UUID | FK listings.id, nullable |
| transaction_id | UUID | FK transactions.id, nullable |
| reason | VARCHAR(100) | Not null |
| description | TEXT | Nullable |
| status | VARCHAR(30) | Default pending |
| reviewed_by | UUID | FK users.id, nullable |
| resolution_notes | TEXT | Nullable |
| created_at | TIMESTAMPTZ | Not null |
| resolved_at | TIMESTAMPTZ | Nullable |

### Report statuses

- pending
- under_review
- resolved
- rejected

A report must reference at least one relevant target, such as a user, listing, or transaction.

## 17. Audit Logs Table

**Table:** `audit_logs`

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| actor_id | UUID | FK users.id, nullable |
| action | VARCHAR(100) | Not null |
| entity_type | VARCHAR(50) | Not null |
| entity_id | UUID | Nullable |
| details | JSONB | Nullable |
| created_at | TIMESTAMPTZ | Not null |

Use audit logs for important administrative and security-related actions.

Do not store passwords, tokens, or sensitive document contents in logs.

## 18. Database Indexes and Constraints

Create indexes for frequently used queries:

- `users.email` — unique.
- `listings.owner_id`.
- `listings.category_id`.
- `listings.availability_status`.
- `listings.moderation_status`.
- `listings.created_at`.
- `item_requests.requester_id`.
- `item_requests.status`.
- `transactions.owner_id`.
- `transactions.borrower_id`.
- `transactions.transaction_status`.
- `transactions.due_date`.
- `messages.conversation_id`.
- `notifications.user_id`.
- `notifications.is_read`.
- `reviews.reviewee_id`.

Add appropriate foreign-key indexes.

Use database constraints to prevent invalid ratings, negative prices, invalid dates, and duplicate reviews.

For conflicting reservations, use a database-safe strategy such as PostgreSQL exclusion constraints where suitable, or transactional locking and overlap validation.

## 19. Important Business Rules

1. Authenticated students can participate in marketplace activities.
2. Free borrowing and paid renting are supported.
3. Buying and selling are not supported.
4. Money is exchanged offline.
5. ShareKaro does not hold or transfer money.
6. Security deposits are optional and require borrower agreement.
7. Owners and borrowers must confirm handover.
8. Owners and borrowers must confirm return.
9. Cancellation is allowed only before handover.
10. Reviews are allowed only after completed transactions.
11. AI output must never override database business rules.

## 20. Implementation Instructions for Cline

- Implement SQLAlchemy models matching this document.
- Use UUID primary keys.
- Define relationships and foreign keys correctly.
- Add Alembic migrations.
- Add database constraints and indexes.
- Create Pydantic schemas separately from ORM models.
- Keep business logic in service modules.
- Use database transactions for critical operations.
- Add tests for important constraints and transaction workflows.
- Do not create unnecessary tables or duplicate fields.
- If implementation requirements reveal a schema conflict, resolve it consistently and update this document.

**Priority:** Implement the tables needed for authentication, listings, requests, and transactions first. Add secondary tables as their features are implemented. The application must remain runnable throughout development.