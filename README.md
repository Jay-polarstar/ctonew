# Exam Cram MVP

Turn uploaded study materials into key points and flashcards, prioritizing weak chapters with spaced repetition.

## Features

- **Document Import**: Upload PDF/TXT files or provide cloud URLs
- **Key Point Generation**: Extract concise study insights with LLM
- **Flashcard Creation**: Generate Q&A or Cloze-style flashcards
- **Spaced Repetition**: SM-2 algorithm for optimized review scheduling
- **Weak Topic Focus**: Dashboard surfaces topics with low accuracy
- **Simple Monitoring**: Track reviews, due counts, and study stats

## Tech Stack

- **Frontend**: Next.js (App Router) + Tailwind CSS
- **Backend**: Node/Express + Prisma ORM
- **Database**: SQLite (dev) / Postgres (prod-ready)
- **LLM**: OpenAI API with fallback mode

## Quick Start

### Prerequisites

- Node.js 20+
- npm/yarn/pnpm

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd exam-cram-mvp
```

2. Install dependencies:
```bash
npm install
cd apps/api && npm install && cd ../..
cd apps/web && npm install && cd ../..
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

4. Set up database:
```bash
cd apps/api
npx prisma generate
npx prisma db push
cd ../..
```

5. Start the development servers:
```bash
npm run dev
```

This will start:
- API server at `http://localhost:4000`
- Web app at `http://localhost:3000`

### One-command startup

1. Copy env and configure:
```bash
cp .env.example .env
# Edit .env and set ADMIN_TOKEN (default: changeme) and optionally OPENAI_API_KEY
```
2. Start stack:
```bash
npm run up
```
3. (Optional) Follow logs:
```bash
npm run logs
```
4. Verify end-to-end:
```bash
npm run verify
```
If everything is working you should see a PASS message.

Services:
- API: http://localhost:4000
- Web: http://localhost:3000

To stop and clean volumes:
```bash
npm run down
```

## Usage Guide

### 1. Upload a Document

1. Navigate to `/admin/upload`
2. Enter your admin token (default: `changeme`)
3. Upload a PDF or TXT file
4. Optionally specify topics (comma-separated)
5. Click "Upload"

### 2. Generate Study Materials

After upload, you can:
- **Generate Key Points**: Extract important concepts
- **Generate Flashcards**: Create Q&A or Cloze deletion cards

Or use `/admin/generate` to:
- Select a document
- Pick weak topics to prioritize
- Generate materials focused on those topics

### 3. Practice

1. Go to `/practice`
2. Review due flashcards
3. Grade yourself (Again, Hard, Good, Easy)
4. The system schedules next review based on your performance

### 4. Monitor Progress

Visit `/dashboard` to see:
- Number of due flashcards
- Last 7 days review activity
- Weak topics with accuracy and lapse counts
- Per-topic statistics

## API Endpoints

### Admin (requires auth token)

- `POST /api/admin/import/document` - Upload document
- `POST /api/admin/generate/keypoints` - Generate key points
- `POST /api/admin/generate/flashcards` - Generate flashcards
- `GET /api/admin/documents` - List documents
- `GET /api/admin/topics` - List topics

### Study

- `GET /api/study/due?topic=&limit=` - Get due flashcards
- `POST /api/study/review` - Record a review

### Progress

- `GET /api/progress/weak-topics` - Get weak topics
- `GET /api/progress/summary` - Get overall progress

## Configuration

Key environment variables:

- `ADMIN_TOKEN`: Admin access token (default: `changeme`)
- `DATABASE_URL`: Database connection string
- `OPENAI_API_KEY`: OpenAI API key (optional, has fallback mode)
- `OPENAI_MODEL`: Model to use (default: `gpt-4o-mini`)
- `MAX_CHUNK_TOKENS`: Max tokens per chunk (default: 220)
- `RATE_LIMIT_MAX`: Max requests per window (default: 10)

## Testing

Run tests:
```bash
cd apps/api
npm test
```

## Security

- Admin endpoints require Bearer token authentication
- Rate limiting enabled on generation and study endpoints
- Document content not logged to prevent data leakage
- API keys managed via environment variables

## Development

### Project Structure

```
exam-cram-mvp/
├── apps/
│   ├── api/           # Express backend
│   │   ├── src/
│   │   ├── prisma/    # Database schema & migrations
│   │   └── test/      # Unit & integration tests
│   └── web/           # Next.js frontend
│       ├── app/       # Pages (App Router)
│       ├── components/
│       ├── hooks/
│       └── lib/
└── package.json       # Workspace root
```

### Adding a Migration

```bash
cd apps/api
npx prisma migrate dev --name <migration-name>
```

### Viewing the Database

```bash
npm run db:studio
```

## Troubleshooting

- Docker daemon not running: ensure Docker Desktop or the Docker service is running.
- Ports in use: the stack uses 3000 (web), 4000 (api), and 6379 (redis). Free these ports or adjust docker-compose.yml.
- Prisma client error (Cannot find Prisma Client): run `npm run up` again to generate the client and run migrations. Ensure DATABASE_URL is set in .env.
- Verify fails with 401 Unauthorized: make sure ADMIN_TOKEN in .env matches what the system expects (default: changeme).
- Slow verification: the verify script polls for up to 90 seconds. Without an OpenAI key the system uses fallback mode and should still pass.

## License

MIT
