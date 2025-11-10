# FeedbackAI - Smart Feedback Analysis System

A modern web application that uses AI-powered sentiment analysis to analyze user feedback in real-time. Built with React, TypeScript, Vite, and Supabase.

## ✨ Features

- **AI-Powered Sentiment Analysis**: Automatically analyze feedback sentiment (positive, negative, neutral) using advanced AI
- **Real-Time Processing**: Instant sentiment detection as users submit feedback
- **Beautiful UI**: Modern glassmorphism design with interactive animations
- **Admin Dashboard**: Comprehensive analytics with charts and insights
- **Secure Authentication**: Protected admin routes with Supabase Auth
- **Guest Feedback**: Allow anonymous users to submit feedback without authentication
- **Visual Analytics**: Interactive charts using Recharts to visualize feedback data
- **Responsive Design**: Fully responsive UI that works on all devices

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Backend**: Supabase (Database + Auth + Edge Functions)
- **Styling**: Tailwind CSS
- **UI Components**: Custom components with Radix UI primitives
- **Charts**: Recharts
- **Routing**: React Router v7
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React

## 📦 Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd my-feedbackanalysis
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Start the development server:
```bash
npm run dev
```

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (Button, Textarea, etc.)
│   ├── FeedbackForm.tsx
│   ├── Glasscard.tsx
│   ├── MagicBento.tsx
│   ├── Navbar.tsx
│   ├── ParticleCard.tsx
│   └── SentimentBadge.tsx
├── pages/              # Page components
│   ├── Index.tsx       # Main landing page
│   ├── Admin.tsx       # Admin dashboard
│   ├── AdminLogin.tsx  # Admin login page
│   ├── Dashboard.tsx   # User dashboard
│   └── ...
├── integrations/       # Third-party integrations
│   └── supabase/      # Supabase client and types
├── hooks/             # Custom React hooks
├── utils/             # Utility functions
└── lib/               # Helper libraries

supabase/
├── functions/         # Supabase Edge Functions
│   └── analyze-sentiment/  # Sentiment analysis function
└── migrations/        # Database migrations
```

## 🎯 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report

## 🔧 Configuration

### Supabase Setup

1. Create a new Supabase project
2. Run the migrations in `supabase/migrations/`
3. Deploy the edge function in `supabase/functions/analyze-sentiment/`
4. Update your `.env` file with Supabase credentials

### Database Tables

- `feedback` - Stores user feedback with sentiment analysis results
- `profiles` - User profile information

## 🎨 Key Features Explained

### Sentiment Analysis
- Uses a fallback local sentiment analysis algorithm
- Can be integrated with Supabase Edge Functions for advanced AI models
- Analyzes feedback and provides sentiment scores (0-1)

### Admin Dashboard
- View all submitted feedback
- Interactive charts showing sentiment distribution
- Filter and search functionality
- Export data capabilities

### Authentication
- Secure admin authentication using Supabase Auth
- Protected routes with authentication guards
- Guest feedback submission without login

## 🌐 Deployment

Build the project:
```bash
npm run build
```

The `dist/` folder will contain the production-ready files.

## 📄 License

This project is private and not licensed for public use.

## 🤝 Contributing

This is a private project. Contributions are limited to authorized team members.