# MyLife Tracker

A completely FREE personalized tracker web app. 

### Features Include:
- Task Tracker (Add, Edit, Complete, Delete, Filters)
- Expense Tracker (Add Expense, Categories, Monthly Stats, Pie/Area Charting)
- Habit Tracker (Streaks, Monthly Heatmap)
- LocalStorage based persistence (No database setup)
- Mobile Responsive & Desktop layouts
- Modern minimalistic UI with Dark/Light modes

## Setup Instructions

1. **Prerequisites**: Make sure you have Node.js installed (v18 or higher recommended).
2. **Installation**:
   ```bash
   npm install
   ```
3. **Run Development Server**:
   ```bash
   npm run dev
   ```
4. **Build for Production**:
   ```bash
   npm run build
   ```

## Deployment to Vercel (FREE & Automatic)

This project is built with Next.js App Router and runs completely client-side. No backend or database is necessary!

1. **Push your code to GitHub:**
   - Initialize a git repository: `git init`
   - Add files: `git add .`
   - Commit: `git commit -m "Initial commit"`
   - Push to a new GitHub repository.

2. **Deploy via Vercel Dashboard:**
   - Go to [vercel.com](https://vercel.com/) and log in with your GitHub account.
   - Click **Add New** > **Project**
   - Import your newly created GitHub repository for `mylife-tracker`.
   - Vercel will automatically detect the **Next.js** framework. 
   - No Environment Variables are needed.
   - Click **Deploy**.

Within 1-2 minutes, your free personal tracker will be live! Your data will securely live within your own browser's local storage (so opening it on a new device will start with a fresh blank state, but you can export/import JSON data via the Settings).
