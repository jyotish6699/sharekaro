# ShareKaro — Product Requirements Document (PRD)

**Project:** ShareKaro  
**Target Institution:** Lovely Professional University (LPU), Phagwara, Punjab, India  
**Platform:** Responsive Web Application  
**Primary Users:** LPU Students
**Development Priority:** Complete working MVP first, visual polish later.

---

# 1. Project Overview

ShareKaro is a peer-to-peer borrowing and renting marketplace designed specifically for LPU students.

The platform connects students who own items with students who temporarily need those items.

Instead of purchasing something they need for a short period, students can borrow it for free or rent it from another student at an agreed price.

### Example

Student A owns a scientific calculator and lists it for ₹20 per day.

Student B needs a calculator for three days and posts a request with a budget of ₹50.

Student A discovers the request. Both students communicate, negotiate, and agree on ₹50.

They arrange a campus handover, use ShareKaro to track the transaction, and confirm the return afterward.

ShareKaro makes this process easier, safer, and more organized.

# 2. Main Objectives

1. Reduce unnecessary purchases among students.
2. Encourage sharing and reuse of resources.
3. Connect students who need items with students who own them.
4. Support free borrowing and paid renting.
5. Build trust through reviews, item photos, and clear transaction records.
6. Make campus-wide item discovery simple.
7. Use Gemini AI to improve searching, matching, and listing creation.

# 3. User Roles

## 3.1 Student

Students can:

- Register and log in.
- Manage their profiles.
- Create and manage listings.
- Browse and search available items.
- Post wanted-item requests.
- Contact other students.
- Negotiate rental terms.
- Request and manage transactions.
- Confirm handover and return.
- Upload transaction evidence.
- Rate and review other students.
- Receive notifications.
- Use AI-powered features.

## 3.2 Administrator

Administrators can:

- View registered users.
- Suspend or reactivate accounts.
- Approve, remove, or disable listings.
- Manage predefined and custom categories.
- Review reported users and listings.
- Handle disputes.
- Monitor transactions and overdue items.
- View platform analytics.

# 4. Registration and Authentication

Registration must be free and simple.

### Registration fields

- Full name.
- Student email.
- Password.
- Confirm password.

### Registration workflow

1. Student enters registration details.
2. Backend validates the information.
3. Student can immediately browse, list items, message other students, and request items.

### Important requirements

- No SMS OTP.
- Passwords must be securely hashed.
- Validate email format without requiring a campus domain or student identity verification.

# 5. Student Profile Management

Every student has a profile.

### Profile information

- Profile picture.
- Full name.
- Student email.
- Department.
- Course.
- Hostel.
- Block.
- Average rating.
- Reviews received.
- Completed transactions.
- Active listings.
- Optional phone number.

### Profile functionality

- View profile.
- Edit profile.
- Upload/change profile picture.
- View active listings.
- View transaction history.
- View reviews and ratings.
- Control phone-number visibility.

Phone numbers must remain hidden by default.

Student-ID documents must remain private.

# 6. Marketplace and Item Listings

Students can create listings for items they are willing to share.

### Listing creation fields

- Item title.
- Item description.
- Category.
- Item condition.
- Item images.
- Sharing type.
- Rental price per day (for paid rentals).
- Optional refundable security deposit.
- Availability.
- Hostel.
- Block.
- Pickup location.

### Sharing types

**Free borrowing**
- No rental charge.
- Optional refundable deposit.

**Paid renting**
- Student specifies rental price.
- Optional refundable deposit.
- Borrower and owner agree on final terms.

### Predefined categories

1. Books & Notes
2. Electronics
3. Tools & Equipment
4. Sports Equipment
5. Photography
6. Travel Items

Students may suggest custom categories, which require admin moderation.

### Listing management

Students can:

- Create listings.
- Edit their listings.
- Delete or deactivate their listings.
- Mark items unavailable.
- View requests received.
- View current borrowing/rental status.

# 7. Search and Discovery

Students should be able to discover items across the entire LPU campus.

### Search capabilities

- Search by item name.
- Search by description.
- Filter by category.
- Filter by free borrowing or paid renting.
- Filter by price.
- Filter by availability.
- Filter by hostel.
- Filter by block.
- Filter by pickup location.

### Discovery experience

- Campus-wide listing feed.
- Recently added items.
- Recommended items.
- Popular categories.
- Nearby pickup locations where location data is available.

Students should be able to browse without manually visiting individual hostel groups.

# 8. Wanted-Item Requests

Students can publish requests for items they need.

### Request fields

- Item name.
- Description.
- Category.
- Required start date.
- Required end date.
- Budget (optional).
- Sharing preference: free, paid, or either.
- Preferred hostel/block/pickup location.

### Request functionality

- Create a request.
- Edit a request.
- Delete/cancel a request.
- Browse other students' requests.
- Discover matching listings.
- Notify owners when relevant matches are found.

# 9. Communication System

ShareKaro supports both in-app communication and optional external contact.

### In-app chat

- One-to-one messaging.
- Conversation linked to a listing or request where appropriate.
- Message timestamps.
- Message history.
- Unread message indicators.

### External contact

Students may optionally share:

- Phone number.
- WhatsApp contact.

Contact information must not be exposed without explicit consent.

# 10. Borrowing and Renting Workflow

This is the central feature of ShareKaro.

### Transaction lifecycle

**Step 1 — Request**

Borrower selects an item and submits a borrowing/rental request.

**Step 2 — Negotiation**

Owner and borrower communicate about:

- Duration.
- Rental price.
- Security deposit.
- Pickup location.
- Other conditions.

**Step 3 — Agreement**

Both parties explicitly agree to the terms.

**Step 4 — Handover preparation**

Owner uploads photos showing the item's condition before handover.

**Step 5 — Handover**

- Owner confirms handover.
- Borrower confirms receipt.
- System records timestamps.

**Step 6 — Active transaction**

The item is marked as borrowed/rented.

**Step 7 — Return**

- Borrower returns the item.
- Both parties confirm the return.
- Optional condition photos are uploaded.

**Step 8 — Completion**

Transaction is marked completed.

Both parties become eligible to review each other.

### Transaction statuses

- Requested.
- Negotiating.
- Agreed.
- Handover pending.
- Active.
- Return pending.
- Completed.
- Cancelled.
- Overdue.
- Disputed.

### Cancellation rules

- Either party can cancel before handover.
- Cancellation reason is required.
- After handover, use return/dispute workflows instead.

# 11. Offline Payment and Security Deposit

ShareKaro does not process payments.

Students directly exchange money with each other.

The platform records:

- Agreed rental amount.
- Payment status.
- Optional deposit amount.
- Deposit status.
- Payment confirmation details where necessary.

### Payment statuses

- Not required.
- Pending offline payment.
- Paid offline.
- Disputed.

### Deposit statuses

- Not required.
- Pending.
- Paid offline.
- Returned offline.
- Disputed.

The borrower must agree to any requested security deposit.

# 12. Overdue Management

The application should:

- Track agreed return dates.
- Identify overdue transactions.
- Notify borrowers before the due date.
- Notify borrowers when an item becomes overdue.
- Notify owners about overdue items.
- Show overdue transactions in the dashboard.

No automatic late penalty is required in the initial version.

# 13. Handover and Return Evidence

The system must support:

- Before-handover item photos.
- Owner handover confirmation.
- Borrower receipt confirmation.
- Return confirmation from both parties.
- Optional return-condition photos.
- Timestamped transaction history.

Disputes should be forwarded to administrators.

# 14. Ratings and Reviews

After successful completion:

- Owner can rate borrower.
- Borrower can rate owner.
- Rating uses a five-star system.
- Written review is optional.
- Average ratings appear on profiles.
- Completed transaction counts appear on profiles.

Only transaction participants can submit reviews.

One review per participant per transaction.

# 15. Notifications

### In-app notifications

- New borrowing request.
- Request accepted/rejected.
- New message.
- New matching item.
- Agreement confirmation.
- Handover reminder.
- Due-date reminder.
- Overdue notification.
- Return confirmation.
- Review reminder.

### Email notifications

Email notifications should be supported when an email provider is configured.

The application must remain usable without external email delivery.

# 16. Admin Dashboard

Create a separate admin dashboard.

### User management
- View students.
- Suspend/reactivate users.

### Listing moderation
- View listings.
- Approve listings.
- Remove listings.
- Disable inappropriate listings.

### Category management
- Manage predefined categories.
- Review custom categories.
- Approve/reject custom categories.

### Reports and disputes
- Review user reports.
- Review listing reports.
- Review transaction disputes.
- Update report status.

### Transaction monitoring
- View transactions.
- Monitor active transactions.
- Identify overdue transactions.
- Review transaction history.

### Analytics
- Total registered users.
- Active student accounts.
- Total listings.
- Active transactions.
- Completed transactions.
- Overdue transactions.
- Platform activity.

# 17. Gemini AI Features

Integrate Google Gemini API into the ShareKaro application through the backend.

Implement six AI capabilities progressively.

### 17.1 Image Recognition

Student uploads an item image.

Gemini suggests:

- Item name.
- Likely category.
- Visible attributes.
- Draft description.

The student must review the suggestions before publishing.

### 17.2 Natural-Language Search

Example:

"Find a scientific calculator available near my hostel for two days."

Gemini interprets the request and extracts useful search criteria.

The backend performs the actual database search.

### 17.3 Smart Matching

Match wanted-item requests with available listings using:

- Item/category similarity.
- Availability.
- Location.
- Budget.
- Sharing preference.
- Requested dates.

Display relevant matches and explain why they match.

### 17.4 AI Description Generator

Generate listing descriptions from facts supplied by the student.

Never invent product specifications, item condition, accessories, or guarantees.

### 17.5 AI Content Moderation

Flag potentially prohibited, suspicious, or inappropriate listings for admin review.

AI does not make final administrative decisions.

### 17.6 Conversational AI Assistant

Provide an assistant that helps students:

- Find items.
- Understand platform functionality.
- Discover matching requests.
- Understand borrowing/renting steps.
- Navigate the marketplace.

The assistant must respect user permissions and privacy.

# 18. Restricted Items and Platform Safety

The platform must block or flag:

- Weapons and dangerous equipment.
- Alcohol and tobacco.
- Recreational drugs.
- Prescription/controlled medicines.
- Stolen or illegal goods.
- Identity documents.
- Personal accounts and confidential information.
- Items prohibited by law or applicable campus policies.

Provide a reporting mechanism for suspicious users and listings.

# 19. Responsive Design

The application must work on:

- Desktop computers.
- Laptops.
- Tablets.
- Mobile browsers.

Prioritize usability and functional layouts over decorative animations.

# 20. MVP Acceptance Criteria

The project is ready for its initial demonstration when:

1. A student can register and log in.
2. A newly registered student can use marketplace features immediately.
3. Students can manage profiles.
4. Students can create listings.
5. Students can browse and search listings.
6. Hostel and block filters work.
7. Students can post wanted-item requests.
8. Students can request items.
9. Free borrowing and paid renting are supported.
10. Parties can confirm handover and return.
11. Transaction history is visible.
12. Admin can moderate listings and reports.
13. Gemini integration has at least one real working AI feature if configured.

All other agreed capabilities remain part of the product scope and should be implemented in subsequent development milestones.

---

**Final product principle:** ShareKaro should make borrowing and renting between LPU campus members simple, convenient, transparent, and trustworthy.