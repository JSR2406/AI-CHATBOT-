# AI Chatbot — isolated local evidence demo

This review checkpoint preserves the React chat workflow and text-document upload while replacing unsafe, unauthenticated shared history/vector-store and remote-tool paths with an explicitly isolated **local demo**. It is not a production-authenticated conversational AI or a live multimodal provider integration.

## Run locally

```sh
cd backend
python -m pip install -r requirements-local.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
# In another terminal, from frontend:
npm ci
npm run dev
```

Open http://localhost:5173. The UI creates an ephemeral session in the current tab. Upload a UTF-8 .txt, .md, .text or .csv file, ask about its wording, or ask “What was my previous message?”. The answer quotes exact matching session-document excerpts with filename/chunk references or explicitly abstains. Lexical overlap is not independent factual verification. Start a new chat to discard the previous capability and request clearing the server session. No remote model, embeddings, external tools, image/video generation, voice or persistent conversation database is connected.

Optional local container: `docker compose up --build` starts the API bound to host loopback; use the frontend dev command separately. Existing historical PostgreSQL/Redis volumes and model code are not migrated or deleted by this checkpoint. Do not expose the development API to the public. Historical deployment URLs are not evidence this branch is deployed.

## API and controls

- POST /api/v1/sessions returns a public session ID and an opaque bearer capability once; no user identity or account login is provided. Subsequent chat, document upload/list, feedback, history, one-session listing and clear use both session ID and Authorization: Bearer capability. The capability stays in the mounted browser tab, not localStorage or a URL; only its digest is stored server-side.
- POST /api/v1/chat accepts a bounded text message and optional UUID request ID; identical retained requests replay, changed input conflicts. A first turn without a session may also create a capability.
- POST /api/v1/upload uses multipart session_id + file; three files per session, each ≤40,000 UTF-8 bytes. Same-session duplicate content reuses its document ID. Exact local lexical search returns up to three evidence chunks. Unknown evidence is not invented.
- Maximum 64 process-local sessions; 30-minute idle TTL (expired entries removed during subsequent access); 30 operations/minute per session; at most 24 messages and 24,000 message characters retained. Feedback and replay records are pruned with the history. 64 KiB request-body limit validated before JSON/multipart parsing. Clear deletes the in-memory session. Structured errors omit raw inputs and provider exception details.
- CHATBOT_MODE defaults to local_demo. Other values fail closed. Legacy remote paths and all voice routes fail closed; no Pollinations URL embedding the user's prompt is returned. There is no live-provider opt-in in this revision. Prior live smoke scripts are retired in favor of synthetic tests.
- In-process memory is deliberately ephemeral and isolated. Server restarts or routing to another process lose the session, and global capacity is not IP/account abuse protection. There is no shared distributed state, persistent account authentication, real RAG model or public deployment guarantee. Do not upload sensitive or private documents in this demo. Real multi-tenant SaaS requires verified login/authorization, isolated storage and retention/deletion controls, per-account quotas, network and concurrency testing, approved provider/privacy/budget policy, and independent security review.

## Verification

From repository root: `python -m pytest -q` after installing backend/requirements-local.txt, then `cd frontend && npm ci && npm run build`. New PR CI runs synthetic API tests and production frontend build without model credentials or deployment. Backend tests use an isolated in-memory store, FastAPI TestClient, synthetic documents and clock. They cover capability isolation, replay, previous-message recall, lexical evidence, limits, TTL, deletion, feedback and disabled providers. The full runtime model/voice/database features have not been activated or tested in this checkpoint.
