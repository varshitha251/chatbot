# AskFlow AI

A full-stack AI application powered by React, Node.js, Supabase, and Gemini AI.

## Prerequisites

1. Node.js (v18+)
2. A Supabase project (https://supabase.com)
3. A Gemini API key (https://aistudio.google.com/)

## Setup Instructions

### 1. Database Setup

1. Go to your Supabase project dashboard.
2. Open the SQL Editor.
3. Copy the contents of `supabase/migrations/01_init.sql` and run it to create the necessary tables and RLS policies.
4. Make sure **Email Provider** is enabled under Authentication -> Providers in Supabase.

### 2. Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment variables example file:
   ```bash
   cp .env.example .env
   ```
4. Update the `.env` file with your Supabase credentials and Gemini API key:
   - `PORT=5000`
   - `SUPABASE_URL=your_supabase_project_url`
   - `SUPABASE_ANON_KEY=your_supabase_anon_key`
   - `GEMINI_API_KEY=your_gemini_api_key`
5. Start the backend development server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment variables example file:
   ```bash
   cp .env.example .env
   ```
4. Update the `.env` file with your Supabase credentials and backend URL:
   - `VITE_SUPABASE_URL=your_supabase_project_url`
   - `VITE_SUPABASE_ANON_KEY=your_supabase_anon_key`
   - `VITE_API_URL=http://localhost:5000`
5. Start the frontend development server:
   ```bash
   npm run dev
   ```

## Usage

1. Open the frontend in your browser (usually `http://localhost:5173`).
2. Sign up for a new account.
3. Log in to access the Dashboard.
4. Navigate to the AI Chatbot to start a conversation with AskFlow AI.
