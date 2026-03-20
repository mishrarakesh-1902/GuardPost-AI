# Content Monitoring & Flagging System

This project is a simplified backend system that ingests external content, identifies keyword-based matches, and supports a human review workflow with suppression rules. Built with **Django** and **React**.

## Tech Stack
- **Backend:** Django, Django REST Framework, SQLite
- **Frontend:** React (Vite), Framer Motion, Lucide React, Axios
- **Design:** Glassmorphism, Dark Theme, Responsive UI

## Key Features
- **Keyword Management:** Add and list keywords for monitoring.
- **Intelligence Scan:** Trigger a scan against external data (mocked) to detect matches.
- **Deterministic Scoring:** 
    - 100: Exact title match
    - 70: Partial title match
    - 40: Body match
- **Suppression Logic:** If a flag is marked `irrelevant`, it remains suppressed unless the underlying content item is updated.

## Setup Instructions

### Pre-requisites
- Python 3.10+
- Node.js 18+
- npm

### 1. Backend Setup
```bash
cd backend
pip install django djangorestframework django-cors-headers
python manage.py migrate
# Initial keywords (python, django, etc.) are already created via migrations/shell
python manage.py runserver
```

### 2. Frontend Setup
```bash
cd monitoring-frontend
npm install
npm run dev
```

## Sample API Usage

You can test the backend directly using `curl` or tools like Postman:

- **Add a Keyword:**
  ```bash
  curl -X POST http://localhost:8000/api/keywords/ -H "Content-Type: application/json" -d '{"name": "automation"}'
  ```
- **Trigger Intelligence Scan:**
  ```bash
  curl -X POST http://localhost:8000/api/scan/
  ```
- **List Detected Flags:**
  ```bash
  curl http://localhost:8000/api/flags/
  ```
- **Update Flag Status (Review):**
  ```bash
  curl -X PATCH http://localhost:8000/api/flags/1/ -H "Content-Type: application/json" -d '{"status": "relevant"}'
  ```

## Core Logic Verification

A specialized script `verify_logic.py` is included to prove the **Suppression Rule** correctness. It performs the following automated steps:
1. Resets the database state.
2. Runs an initial scan to find a match.
3. Marks the found flag as `irrelevant`.
4. Runs a second scan to prove the flag stays suppressed.
5. Updates the source content's `last_updated` timestamp.
6. Runs a third scan to prove the flag **resurfaces** (status becomes `pending`) after a content update.

**To run the verification:**
```bash
python verify_logic.py
```

## Assumptions & Trade-offs
- **Mock Data:** A local JSON-like dataset is used for content items as per assignment flexibility (see `backend/core/services.py`).
- **Suppression Rule:** Implementation uses the `last_updated` field of `ContentItem` compared against the `updated_at` field of the `Flag`. If `last_updated > flag.updated_at`, the flag is resurfaced.
- **UI:** Focused on a premium "sliding window" experience using Framer Motion for smooth tab transitions.








