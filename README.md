# Gatherly – Event Management & Registration Platform

Gatherly is a full-stack event management and registration platform built with Next.js and PostgreSQL. It allows organizations to create and publish events, customize public event pages, configure registration forms, manage ticket categories, and manage participant registrations through a dashboard.

## Features

### 1. Organization Authentication
- Organization signup and login.
- Secure password hashing using Argon2.
- Session-based authentication using HTTP-only cookies.
- Logout functionality.
- Organization-specific data access.

### 2. Dashboard
- Overview of events and registrations.
- Active, upcoming, and past event information.
- Recent registration activity.
- Quick event creation.

### 3. Event Management
- Create and edit events.
- Configure event descriptions, categories, dates, and timings.
- Add venue and organizer information.
- Support online and offline events.
- Upload event banners and logos.
- Publish, unpublish, close, and cancel events.

### 4. Landing Page Builder
- Three available templates: Classic, Modern, and Minimal.
- Customize headings, descriptions, highlights, colors, and fonts.
- Add, edit, remove, hide, show, and reorder page sections.
- Supported sections include About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact, and Custom sections.
- Preview and publish customized event pages.

### 5. Dynamic Registration Form Builder
- Add, edit, delete, and reorder registration fields.
- Configure required and optional fields.
- Supported field types:
  - Short text
  - Long text
  - Email
  - Phone
  - Number
  - Dropdown
  - Radio
  - Checkbox
  - Date
- Configure options for applicable field types.
- Server-side validation.

### 6. Ticket Categories and Capacity
- Create and manage multiple ticket categories.
- Configure ticket quantities.
- Set maximum event registration capacity.
- Configure registration start and end dates.
- Track available and remaining seats.
- Prevent registrations when capacity or registration deadlines are reached.

### 7. Public Event Pages
- Generate unique public event URLs.
- Allow visitors to view published events without logging in.
- Display customized landing pages and registration forms.
- Support publishing and unpublishing events.

### 8. Participant Registration
- Collect participant information through dynamic forms.
- Generate unique registration codes.
- Associate registrations with selected ticket categories.
- Display registration confirmation pages.
- Manage registration confirmation and cancellation statuses.

### 9. Registration Management
- View registrations for individual events.
- Search and filter participants.
- Filter by event, ticket category, and registration status.
- View participant details.
- Export registration data as CSV.
- View registration statistics and ticket availability.
- Access a global registrations overview.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| React | User interface |
| JavaScript | Application programming language |
| Tailwind CSS | Styling and responsive design |
| PostgreSQL | Relational database |
| Supabase | Cloud PostgreSQL hosting |
| Prisma ORM | Database access and migrations |
| Argon2 | Password hashing |
| Sonner | Toast notifications |
| GSAP, Motion, Lenis | UI animations and interactions |

## Project Structure

```text
event-management/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── dashboard/
│   │   ├── events/
│   │   ├── login/
│   │   └── signup/
│   ├── components/
│   ├── generated/
│   │   └── prisma/
│   └── lib/
├── .env.example
├── package.json
├── prisma7.config.ts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24 or a compatible supported Node.js version.
- npm.
- A Supabase project with PostgreSQL enabled.

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-management
```

### 2. Install dependencies

```bash
npm install
```

Prisma Client is generated automatically through the postinstall script.

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the following variables:

```env
DATABASE_URL="your_supabase_postgresql_connection_string"
SUPABASE_URL="your_supabase_project_url"
SUPABASE_SERVICE_ROLE_KEY="your_supabase_service_role_key"
```

Never commit real credentials or expose the Supabase service role key in frontend code.

### 4. Apply database migrations

```bash
npx prisma migrate deploy
```

This applies the committed Prisma migrations to the configured PostgreSQL database.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx prisma generate` | Generate Prisma Client |
| `npx prisma migrate deploy` | Apply pending database migrations |

## Database

The application uses PostgreSQL hosted on Supabase and Prisma ORM for database operations.

Prisma migrations are maintained in:

```text
prisma/migrations/
```

The database schema is defined in:

```text
prisma/schema.prisma
```

## Security

- Passwords are hashed using Argon2.
- Authentication uses HTTP-only session cookies.
- Session tokens are stored as hashes.
- Organization-specific access controls are applied to application data.
- Sensitive environment variables are kept outside source control.
- Server-side validation is used for registration inputs.



## Author

Developed as a full-stack event management platform for the Addon Shareware Private Limited hiring assignment.
