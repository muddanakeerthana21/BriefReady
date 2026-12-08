# BriefReady MongoDB Database Architecture

BriefReady uses **MongoDB** with **Mongoose** ODMs located in `backend/src/models/`.

## Collections
1. **users** — Registered freelancers, developers, and team accounts (`passwordHash` via bcryptjs, never plain text; expiring SHA-256 reset token hashes).
2. **projects** — Client requirement briefs, status lifecycle (`draft`, `analyzed`, `in_review`, `brief_finalized`), and editable 12-section `projectBrief`.
3. **analyses** — AI/NLP analysis snapshots containing Confirmed/Unclear/Missing requirements, vague terms, contradictions, Assumption Firewall entries, Scope Alerts, Dependency Graph, Domino Effect chains, Smart Questions, Completeness score, and Definition of Done.
4. **requirements** — Normalized requirement records linked to `projectId` and `analysisId` with phrase evidence and `sourceType`.
5. **decisions** — Audit trail of requirement edits, status transitions, assumption approvals, and project brief updates.
6. **scenarios** — Saved What-If Simulator runs comparing decision alternatives.

## Ownership & Security
Every query filters by `userId` matching the authenticated JWT user. Passwords are stored exclusively as salted `bcryptjs` hashes.

## Seed Sample Data
Ensure MongoDB is running on `127.0.0.1:27017` (or set `MONGODB_URI` in `backend/.env`), then run:
```bash
cd backend
npm run seed
```
