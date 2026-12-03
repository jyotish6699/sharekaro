# ShareKaro — Development Roadmap

## 1. Development Strategy

The primary goal is to build a complete, runnable, demonstrable ShareKaro application.

**Priority: Functionality first, visual polish later.**

The project must be developed incrementally. Each phase should leave the application in a runnable state.

Do not attempt to implement every advanced feature simultaneously.

Do not spend excessive time on animations, decorative UI, or complex architecture before the core user journeys work.

## 2. Technology Stack

- Frontend: React + TypeScript
- Build tool: Vite
- Styling: Tailwind CSS
- Backend: Python + FastAPI
- Database: PostgreSQL
- ORM: SQLAlchemy
- Migrations: Alembic
- Authentication: JWT
- AI: Google Gemini API
- Image storage: Supabase Storage
- Coding agent: Cline

Follow `.clinerules` and the documentation in `docs/`.

## 3. Phase 1 — Project Setup

### Tasks

1. Inspect the existing project workspace.
2. Initialize frontend with React, TypeScript, and Vite.
3. Configure Tailwind CSS.
4. Initialize Python backend.
5. Install FastAPI and required dependencies.
6. Configure SQLAlchemy.
7. Configure PostgreSQL connection.
8. Create backend health endpoint.
9. Configure frontend-to-backend communication.
10. Add environment configuration.
11. Add CORS configuration.

### Completion criteria

- Frontend starts successfully.
- Backend starts successfully.
- Frontend can communicate with backend.
- Database connection works.
- Health endpoint responds successfully.

## 4. Phase 2 — Authentication and Profiles

### Tasks

1. Create user database model.
2. Implement registration.
3. Implement login.
4. Implement secure password hashing.
5. Implement JWT authentication.
6. Implement authenticated user endpoint.
7. Implement logout/token revocation as appropriate.
8. Implement student profile viewing.
9. Implement profile editing.
10. Add fictional demo users and seed data.

### Completion criteria

- Student can register.
- Student can log in.
- Protected endpoints reject unauthenticated users.
- Student can view and edit their profile.
- Newly registered students can immediately use marketplace actions.

## 5. Phase 3 — Marketplace Listings

### Tasks

1. Create category model.
2. Seed predefined categories.
3. Create listing model.
4. Implement listing creation.
5. Implement listing editing.
6. Implement listing deletion/deactivation.
7. Implement image upload.
8. Implement listing details page.
9. Implement listing feed.
10. Implement listing search.
11. Implement category filtering.
12. Implement free/paid filtering.
13. Implement price filtering.
14. Implement hostel/block filtering.
15. Implement availability filtering.

### Completion criteria

- Authenticated student can publish an item.
- Other students can view the listing.
- Listing details are visible.
- Search and filters return real database results.
- Listing owner can edit or deactivate their listing.

## 6. Phase 4 — Wanted-Item Requests

### Tasks

1. Create wanted-item request model.
2. Implement request creation.
3. Implement request editing.
4. Implement request cancellation.
5. Implement request listing.
6. Implement request details.
7. Implement matching by category and keywords.
8. Display relevant listings for requests.
9. Display relevant requests for listing owners.

### Completion criteria

- Student can post an item request.
- Other students can browse requests.
- Relevant listings and requests can be discovered.
- Request owner can manage their own request.

## 7. Phase 5 — Borrowing and Renting Transactions

This is the most important marketplace workflow.

### Tasks

1. Create transaction model.
2. Implement transaction request creation.
3. Implement owner/borrower identification.
4. Implement term negotiation.
5. Implement final agreement.
6. Record agreed rental price.
7. Record optional security deposit.
8. Implement cancellation before handover.
9. Implement before-handover evidence upload.
10. Implement owner handover confirmation.
11. Implement borrower receipt confirmation.
12. Activate transaction after required confirmations.
13. Implement return confirmation.
14. Implement owner return-received confirmation.
15. Complete transaction after both return confirmations.
16. Display transaction history.

### Completion criteria

A student must be able to:

- Request a listed item.
- Agree on rental or free-borrowing terms.
- Confirm a handover.
- Confirm receipt.
- Return the item.
- Complete the transaction.

The system must enforce valid transaction state transitions on the backend.

Payments remain offline and must not be represented as processed by ShareKaro.

## 8. Phase 6 — Admin Dashboard

### Tasks

1. Create admin authorization.
2. Create admin dashboard.
3. Display registered users.
4. Display listings awaiting moderation.
5. Approve/reject/disable listings.
6. Manage categories.
7. View reports and disputes.
8. Monitor active and overdue transactions.
9. Display basic platform statistics.

### Completion criteria

- Admin can access admin-only routes.
- Students cannot access admin APIs.
- Admin can moderate listings.
- Admin can inspect reported content.
- Basic platform statistics are displayed.

## 9. Phase 7 — Chat and Notifications

### Tasks

1. Create conversation model.
2. Create message model.
3. Implement conversation creation.
4. Implement sending messages.
5. Implement message retrieval.
6. Implement read/unread indicators.
7. Create notification model.
8. Generate in-app notifications for important events.
9. Implement notification history.
10. Implement unread notification count.
11. Add configurable email notifications.

### Completion criteria

- Students can communicate through the application.
- Conversations are private to their participants.
- Important marketplace actions generate notifications.
- Notification history and unread count work.
- Application remains usable without email-provider configuration.

For a short-deadline MVP, use simple polling for new messages. Add WebSockets later if time permits.

## 10. Phase 8 — Ratings, Overdue Management, and Reports

### Tasks

1. Create review model.
2. Implement rating submission.
3. Validate completed transaction eligibility.
4. Prevent duplicate reviews.
5. Display reviews on profiles.
6. Calculate average rating.
7. Detect overdue transactions.
8. Generate due-date reminders.
9. Generate overdue notifications.
10. Implement user/listing reporting.
11. Implement basic dispute workflow.

### Completion criteria

- Completed transaction participants can review each other.
- Duplicate reviews are rejected.
- Ratings display correctly.
- Overdue transactions are identified.
- Admin can review reports and disputes.

No automatic late fees are required.

## 11. Phase 9 — Gemini AI Integration

Implement real AI capabilities progressively.

### First priority

1. Configure Gemini backend client.
2. Implement listing description generator.
3. Implement image recognition.

### Second priority

4. Implement natural-language search.
5. Implement smart matching.

### Third priority

6. Implement content moderation assistance.
7. Implement conversational assistant.

### Completion criteria

- At least one real Gemini API call works.
- API key is stored only on the backend.
- AI results are validated.
- AI suggestions require student confirmation where appropriate.
- AI failures do not break marketplace functionality.

Never display mock AI responses as genuine Gemini results.

## 12. Phase 10 — Testing and Stabilization

### Functional testing

Test these complete user journeys:

**Journey A — Authentication**
1. Register student.
2. Log in.
3. View profile.
4. Create a listing.

**Journey B — Listing**
1. Authenticated student creates listing.
2. Uploads images.
3. Other student discovers listing.
4. Filters and searches work.

**Journey C — Wanted request**
1. Student posts a wanted-item request.
2. Another student discovers the request.
3. Relevant listing is suggested.

**Journey D — Borrowing/renting**
1. Borrower requests an item.
2. Owner negotiates terms.
3. Both agree.
4. Handover is confirmed.
5. Borrower confirms receipt.
6. Return is confirmed.
7. Transaction is completed.

**Journey E — Administration**
1. Admin opens dashboard.
2. Reviews open reports.
3. Moderates listing.
4. Inspects transaction/report.

### Technical testing

- Check frontend build.
- Check backend startup.
- Check database migrations.
- Test protected endpoints.
- Test role permissions.
- Test invalid transaction transitions.
- Test invalid file uploads.
- Test database constraints.
- Check browser console for errors.
- Check backend logs.

Fix critical issues before presentation.

## 13. Presentation-Deadline Strategy

When time is extremely limited, follow this priority order:

### Must work first

1. Application startup.
2. Registration/login.
3. Demo account setup.
4. Student profile.
5. Listing creation.
6. Listing discovery and search.
7. Wanted-item request.
8. Borrowing/renting request.
9. Agreement and transaction status.
10. Handover and return.
11. Basic admin reports and moderation.

### Implement if time permits

- Chat.
- In-app notifications.
- Reviews.
- Overdue reminders.
- Custom categories.
- Real Gemini integration beyond the first working feature.

### Add after presentation

- Full email delivery.
- Advanced analytics.
- Advanced dispute handling.
- WebSocket chat.
- All six AI features.
- Advanced UI animations.
- Performance optimization.
- Production deployment hardening.

Do not sacrifice a working core workflow to implement many incomplete features.

## 14. Cline Development Instructions

Cline must:

1. Read `.clinerules` before coding.
2. Read all relevant documents in `docs/`.
3. Inspect the existing workspace before modifying it.
4. Build incrementally.
5. Create and update files in the correct directories.
6. Install only necessary dependencies.
7. Avoid unnecessary abstractions.
8. Keep frontend and backend compatible.
9. Create database migrations.
10. Provide seed data for fictional demo accounts.
11. Test important functionality after implementation.
12. Fix errors before moving to the next major phase.
13. Maintain clear setup instructions.
14. Never claim a feature works without testing it.
15. Clearly identify incomplete features.

Cline should not overwrite existing working code without inspecting it first.

## 15. Definition of Done

A feature is complete only when:

- Backend implementation exists.
- Frontend integration exists where required.
- Database changes are applied.
- Validation and permissions work.
- Error handling exists.
- The feature has been tested.
- The application remains runnable.

**Final development principle:** Build a working ShareKaro first. Improve its design and expand advanced features only after the main student borrowing/renting journey works end to end.