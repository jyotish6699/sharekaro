# ShareKaro — Google Gemini AI Integration

## 1. Overview

ShareKaro integrates Google Gemini API to provide intelligent features that improve item discovery, listing creation, request matching, moderation, and student assistance.

**AI Provider:** Google Gemini API  
**Backend:** Python + FastAPI  
**Frontend:** React + TypeScript  
**Secret Management:** Backend environment variables

### Important distinction

Gemini is an AI service used by the ShareKaro application.

Cline is the coding agent used to develop the application.

Do not configure the Gemini API key as Cline's coding-model API key.

All runtime Gemini API requests must be made through the ShareKaro backend.

Never expose the Gemini API key in frontend code.

## 2. AI Features

Implement these six capabilities progressively.

1. AI listing description generator.
2. AI image recognition.
3. Natural-language search.
4. Smart request matching.
5. AI content moderation.
6. Conversational AI assistant.

The application must remain usable when Gemini is unavailable or not configured.

## 3. Gemini Configuration

Install the official Google Gen AI Python SDK.

Use the current supported Google Gen AI SDK and its documented API.

Keep the dependency version compatible with the project environment.

Configure these environment variables:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
```

Do not hardcode model names throughout the application. Read the configured model from environment variables.

### Configuration rules

- Load secrets through backend configuration.
- Never commit API keys to Git.
- Never include API keys in frontend environment variables.
- Never return secrets in API responses.
- Validate configuration at startup.
- If Gemini is not configured, disable AI functionality gracefully.

## 4. Suggested Backend Structure

```text
backend/
└── app/
    ├── routers/
    │   └── ai.py
    ├── services/
    │   └── gemini_service.py
    ├── schemas/
    │   └── ai.py
    └── core/
        └── config.py
```

Keep Gemini API communication inside `gemini_service.py`.

API routes should validate requests, call the service, and return validated responses.

Do not place Gemini API calls directly in React components.

## 5. AI Feature 1 — Listing Description Generator

### Purpose

Help students create clear and attractive item descriptions.

### Example input

```json
{
  "title": "Scientific Calculator",
  "condition": "Good",
  "sharing_type": "paid",
  "price_per_day": 20
}
```

### Expected output

```json
{
  "description": "Scientific calculator available for rent. The item is in good condition and suitable for students who need it temporarily."
}
```

### Implementation requirements

- Accept item title, condition, sharing type, and optional student-provided facts.
- Generate a concise and clear description.
- Do not invent specifications.
- Do not invent warranties, accessories, or item conditions.
- Return editable text.
- Require student confirmation before publishing.

### API

`POST /api/v1/ai/generate-description`

## 6. AI Feature 2 — Image Recognition

### Purpose

Help students identify an item from an uploaded image.

### Workflow

1. Student uploads an item image.
2. Backend validates the file.
3. Backend sends the image to Gemini.
4. Gemini identifies visible item characteristics.
5. Backend validates the result.
6. Frontend displays suggested title, category, and description.
7. Student reviews and edits the suggestions.

### Example output

```json
{
  "item_name": "Scientific Calculator",
  "suggested_category": "Electronics",
  "visible_attributes": [
    "Handheld calculator",
    "Numeric keypad",
    "LCD display"
  ],
  "suggested_description": "A handheld scientific calculator."
}
```

### Rules

- Do not assume an item's exact model unless clearly identifiable.
- Do not claim the item is functional based on an image.
- Do not infer ownership.
- Do not automatically publish listings.
- Support manual entry if image recognition fails.

### API

`POST /api/v1/ai/recognize-image`

## 7. AI Feature 3 — Natural-Language Search

### Purpose

Allow students to search using normal conversational language.

### Example queries

- Find a free calculator near my hostel.
- I need a camera for two days.
- Show electronics available under ₹100.
- Find sports equipment for rent this weekend.

### Workflow

1. Student enters a natural-language query.
2. Backend sends the query to Gemini.
3. Gemini extracts structured search criteria.
4. Backend validates the criteria.
5. Backend searches PostgreSQL.
6. Frontend displays actual matching listings.

### Expected structured output

```json
{
  "keywords": ["calculator"],
  "category": "Electronics",
  "sharing_type": "free",
  "max_price": null,
  "duration_days": null,
  "hostel": null
}
```

### Rules

- Gemini interprets the query.
- PostgreSQL determines the actual results.
- Never invent available listings.
- Never let Gemini bypass user permissions.
- If AI fails, use ordinary keyword search.

### API

`POST /api/v1/search/natural-language`

## 8. AI Feature 4 — Smart Request Matching

### Purpose

Connect students who need an item with students who have listed a similar item.

### Matching factors

- Item name similarity.
- Category similarity.
- Description similarity.
- Requested dates.
- Listing availability.
- Free or paid preference.
- Maximum budget.
- Hostel/block preference.

### Matching workflow

1. Student creates a wanted-item request.
2. Backend retrieves eligible available listings.
3. Matching logic compares item requirements.
4. Gemini may help interpret ambiguous item descriptions.
5. Backend validates date, price, availability, and location constraints.
6. Relevant matches are displayed.
7. Interested students receive notifications.

### Example

Wanted request:

"Need a scientific calculator for three days, budget ₹60."

Possible listing:

"Scientific calculator available for ₹20 per day."

The listing may be relevant, but the system must not assume the owner accepts a ₹60 total price. Students must negotiate and agree.

### Rules

- AI suggestions are not confirmed reservations.
- Never automatically create transactions.
- Never promise availability.
- Do not recommend listings that violate hard constraints.
- Backend performs final eligibility checks.

### API

`POST /api/v1/ai/match-requests`

## 9. AI Feature 5 — Content Moderation

### Purpose

Help administrators identify prohibited, suspicious, or inappropriate content.

### Content to inspect

- Listing titles.
- Listing descriptions.
- Item images.
- User-submitted requests.
- Reported content.

### Restricted categories

- Weapons and dangerous equipment.
- Alcohol and tobacco.
- Recreational drugs.
- Prescription or controlled medicines.
- Stolen or illegal goods.
- Identity documents.
- Personal accounts and confidential information.
- Items prohibited by law or applicable campus policies.

### Expected output

```json
{
  "flagged": true,
  "reason": "Potentially restricted item",
  "category": "restricted_item",
  "confidence": 0.91
}
```

### Rules

- AI should flag content for review.
- Administrators make final moderation decisions.
- Do not automatically suspend students based only on AI output.
- Store moderation results where appropriate.
- Allow manual reporting.
- Handle uncertain results conservatively.

### API

`POST /api/v1/ai/moderate-content`

This endpoint should be restricted to authorized backend/admin workflows.

## 10. AI Feature 6 — Conversational AI Assistant

### Purpose

Provide a helpful assistant inside ShareKaro.

### Example questions

- How can I borrow an item?
- How do I list my calculator?
- Find a camera for rent.
- What does security deposit mean?
- How do I confirm item return?

### Assistant capabilities

- Explain platform features.
- Help students understand borrowing/renting.
- Interpret item-search requests.
- Suggest relevant marketplace searches.
- Explain transaction statuses.
- Provide basic platform guidance.

### Rules

- Respect authentication and authorization.
- Do not expose another student's private data.
- Do not invent transaction details.
- Do not make payment confirmations.
- Do not approve users or listings.
- Do not change transaction statuses.
- Use backend tools for authorized database information.
- Require explicit user action for transactions.

### API

`POST /api/v1/ai/assistant`

## 11. Gemini Service Design

Create a reusable service that:

1. Reads Gemini configuration.
2. Initializes the Google Gen AI client.
3. Sends text and image prompts.
4. Handles API errors.
5. Handles timeouts.
6. Validates structured output.
7. Returns normalized application responses.

Use structured JSON output where supported by the selected model and SDK.

Validate all returned data using Pydantic.

Do not assume that a model will always return valid JSON.

## 12. Error Handling and Fallbacks

The application must not break when Gemini fails.

Handle:

- Missing API key.
- Invalid API key.
- Rate limits.
- Network errors.
- Request timeouts.
- Invalid model responses.
- Unsupported image formats.
- Oversized images.
- Provider service outages.

### Fallback behavior

| AI feature | Fallback |
|---|---|
| Description generator | Manual description entry |
| Image recognition | Manual item details |
| Natural-language search | Keyword search and filters |
| Smart matching | Database-based matching |
| Content moderation | Manual admin review |
| AI assistant | Static help/FAQ |

Return understandable error messages without exposing internal details.

## 13. Security Requirements

- Gemini API key stays on backend.
- Never expose private student information in prompts unnecessarily.
- Validate uploaded images.
- Apply rate limiting.
- Limit input and output sizes.
- Prevent prompt injection from overriding application rules.
- Treat model output as untrusted data.
- Never execute generated code or commands.
- Never allow AI to bypass database authorization.
- Do not send passwords, authentication tokens, or student-ID documents to Gemini.
- Follow applicable data privacy requirements.

## 14. Development Priority

Because the project has a short presentation deadline, implement AI features in this order:

### First priority
1. Working Gemini backend connection.
2. Listing description generation.
3. Basic image recognition.

### Second priority
4. Natural-language search.
5. Database-based smart matching with optional Gemini assistance.

### Third priority
6. AI moderation assistance.
7. Conversational AI assistant.

Do not create fake AI responses and present them as real Gemini integration.

If a feature is not implemented, clearly label it as planned or use a documented non-AI fallback.

## 15. Acceptance Criteria

Gemini integration is considered functional when:

1. Backend can initialize the configured Gemini client.
2. API key remains private.
3. At least one AI endpoint successfully calls Gemini.
4. Responses are validated before reaching the frontend.
5. Errors are handled gracefully.
6. Students can review AI-generated suggestions.
7. AI cannot independently approve transactions, users, or listings.
8. Core marketplace functionality continues working without Gemini.

**Final principle:** Gemini should make ShareKaro smarter, not replace backend business logic or student decision-making.