# أبشر - منصة الخدمات الحكومية الإلكترونية

## Overview
An Arabic government services portal (Absher) that provides electronic services for vehicle registration, license applications, and violation certificates. Features RTL Arabic interface, Discord OAuth authentication, role-based access control, and an admin dashboard.

## Tech Stack
- **Frontend**: React, TypeScript, Vite, TailwindCSS, shadcn/ui
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: RTL Arabic support with Cairo font

## Project Structure
```
client/src/
├── components/
│   ├── forms/           # Service request forms
│   ├── layout/          # Header, MainLayout
│   ├── theme-provider   # Dark/light mode
│   └── ui/              # shadcn components + ServiceCard
├── lib/
│   ├── auth.tsx         # Authentication context
│   └── queryClient.ts   # TanStack Query setup
└── pages/
    ├── home.tsx         # Homepage with service cards
    ├── login.tsx        # Discord OAuth login
    ├── services.tsx     # Services listing with search
    ├── service-form.tsx # Dynamic service form page
    └── admin/           # Admin dashboard

server/
├── db.ts              # PostgreSQL connection
├── routes.ts          # API endpoints
└── storage.ts         # Database operations

shared/
└── schema.ts          # Drizzle schemas & Zod validation
```

## Features
1. **User Authentication**: Discord OAuth with role-based access (admin, reviewer, user)
2. **Services**:
   - نقل ملكية مركبة (Vehicle Transfer)
   - طلب إزالة حجز (Remove Reservation)
   - طلب رخصة قيادة (Driving License)
   - شهادة المخالفات (Violation Certificate)
3. **Admin Dashboard**: Manage users, review requests, view audit logs
4. **Dark Mode**: Full dark/light theme support

## API Endpoints
- `POST /api/auth/login` - User login/registration
- `GET /api/users` - Get all users
- `PATCH /api/users/:id/role` - Update user role
- `GET/POST /api/requests` - Request CRUD
- `PATCH /api/requests/:id` - Update request status
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/audit-logs` - Audit trail

## Running the Project
```bash
npm run dev          # Start development server
npm run db:push      # Push schema to database
```

## User Roles
- **Admin**: Full access to dashboard, can manage users and approve/reject requests
- **Reviewer**: Can review and update request statuses
- **User**: Can submit service requests only

## Security Features
- **Server-side userId derivation**: Request submissions derive userId from authenticated user (req.user.id), preventing impersonation
- **Role-based authorization middleware**: Admin/reviewer routes protected with requireAdmin/requireReviewer middleware
- **Zod validation**: All API endpoints validate request bodies using Zod schemas
- **Audit logging**: All user actions are logged with timestamps

## Recent Updates
- 2026-01-16: Security hardening - userId now derived server-side instead of trusting client data
