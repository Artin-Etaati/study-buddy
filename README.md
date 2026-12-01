
# Study Buddy

Study Buddy is a web application designed to help university students find study partners based on their courses, academic interests, and study preferences.

The application allows students to create profiles, discover other students from their university, connect through match requests, and communicate through direct messaging.

## Features

### Authentication
- Create an account and log in securely.
- Protected pages for authenticated users.
- Password management.

### Profile Setup and Management
- Create a personalized student profile.
- Select a university, major, and courses.
- Choose a preferred study style.
- Upload an optional profile picture.
- Edit personal and academic information.

### Discover Study Partners
- Discover students from the same university.
- View student profiles and academic information.
- Filter students by major, gender, age, and study style.
- Like or skip suggested study partners.

### Matches
- Send and receive match requests.
- Accept or decline incoming requests.
- View and manage existing matches.
- Receive notifications for incoming requests.

### Messaging
- Communicate directly with matched students.
- View previous conversations.
- Send and receive messages in real time.
- Receive message notifications.

## Technology Stack

| Technology | Purpose |
|------------|---------|
| React | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| CSS | Styling and responsive design |
| React Router | Navigation and protected routes |
| Supabase | Backend services |
| PostgreSQL | Database management |
| Supabase Auth | User authentication |
| Supabase Storage | Profile picture storage |
| Supabase Realtime | Real-time messaging |
| Express.js | Server-side operations |
| Git and GitHub | Version control and collaboration |

## How It Works

1. The user creates an account.
2. The user completes their student profile.
3. The user selects their university, major, courses, and study preferences.
4. The application displays potential study partners.
5. The user can like or skip suggested profiles.
6. Students can connect through the matching system.
7. Matched students can communicate through direct messaging.

## Project Structure

- `src/components/` — Application pages and reusable components.
- `src/services/` — Backend connections and service functions.
- `src/css/` — Application styling.
- `src/assets/` — Images, icons, and visual assets.
- `src/AuthContext.jsx` — Authentication state management.
- `src/router.jsx` — Application routing.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Artin-Etaati/study-buddy.git
cd study-buddy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_secret_key
EXPRESS_PORT=3000
```

A configured Supabase project with the required database tables, functions, storage buckets, and security policies is needed.

Do not commit environment variables or secret keys to GitHub.

### 4. Start the application

```bash
npm run dev
```

### 5. Start the Express server

In a separate terminal:

```bash
npm run express
```

## Development Process

Study Buddy was developed collaboratively using an Agile development approach.

The team used:

- Feature-based development.
- Individual Git branches.
- Sprint planning and task distribution.
- Pull requests and code reviews.
- Continuous testing and troubleshooting.
- Iterative design improvements.

## Project Goal

The goal of Study Buddy is to make academic collaboration easier by helping university students discover compatible study partners, build connections, and improve their learning experience.

## Contributors

[View Project Contributors](https://github.com/Artin-Etaati/study-buddy/graphs/contributors)

## Academic Information

- California State University, Northridge (CSUN)
- COMP 380 — Software Engineering
- Fall 2026
