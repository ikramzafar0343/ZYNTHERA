# ZYNTHERA - Project Audit Report

## 1. Broken Pages / Components
- **None**: No major UI breakages found, but functionality is limited by mock backend logic.

## 2. Non-functional Features
- **AI Emotion Analysis**: Currently uses basic string matching (`analysisService.js`).
- **AI Chatbot**: Hardcoded responses in `chatHandler.js`.
- **Security Middleware**: `mongoSanitize` is disabled in `app.js`.

## 3. Hardcoded / Static Data
- **Frontend**:
    - `Dashboard.jsx`: Hardcoded "Daily Insight" quote.
    - `Dashboard.jsx`: Hardcoded system status "Stable".
    - `Welcome.jsx`: Static feature descriptions (acceptable for landing page).
- **Backend**:
    - `userController.js`: Fallback wellness index (85) and stress level (45) if no analysis exists.
    - `chatHandler.js`: Static AI responses.

## 4. API Integration Issues
- **CRITICAL**: Env var mismatch for JWT secrets.
    - Signing: `JWT_SECRET` and `REFRESH_TOKEN_SECRET` in `userService.js`.
    - Verification: `JWT_ACCESS_SECRET` in `auth.js` middleware.
- **Backend Port**: `app.js` uses `process.env.PORT || 5000`, but Swagger is hardcoded to `5000`.

## 5. Security Vulnerabilities
- **JWT Inconsistency**: Mismatched secrets render authentication broken/unreliable.
- **XSS/Injection**: `mongoSanitize` disabled.
- **CORS**: Whitelist contains `localhost` and `127.0.0.1` multiple times, needs cleanup.
- **Error Handling**: Basic global error handler doesn't differentiate between operational and programming errors.

## 6. Database Design Problems
- **Audit Logs**: `oldData` and `newData` are `Mixed` types, which is fine for flexibility but lacks schema-level validation.
- **Relationships**: Mostly correct using ObjectIds.

## 7. Performance Bottlenecks
- **Querying**: No pagination in many controllers (e.g., `getAnalyses`).
- **Audit Logging**: Currently awaits `AuditLog.create` (actually it's a `.catch`, but it's still in the request flow).

## 8. Priority Actions (Critical / High)
1. **Fix JWT secrets mismatch** (Critical)
2. **Enable and fix security middlewares** (High)
3. **Refactor "AI" logic to be more robust or use an actual LLM/NLP library** (High)
4. **Remove all hardcoded fallbacks from backend controllers** (High)
5. **Implement dynamic quotes/insights API** (Medium)

## 9. Recommended Fixes
- Standardize all JWT related env vars to `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
- Create a dedicated `Insight` model/service to provide dynamic daily quotes.
- Use a library like `compromise` or a real NLP API for better emotion detection.
- Implement a global `AppError` class for consistent error handling.
