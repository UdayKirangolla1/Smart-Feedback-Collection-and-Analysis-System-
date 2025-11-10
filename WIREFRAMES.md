# FeedbackAI - Wireframes

This document contains wireframes for all major pages in the FeedbackAI application.

---

## 1. Main Landing Page (Index)

```mermaid
graph TB
    subgraph Navbar
        A[Logo: FeedbackAI]
        B[Sign In Button]
        C[Admin Login Button]
    end
    
    subgraph Hero
        D[Powered by AI Badge]
        E[Title: Smart Feedback Analysis System]
        F[Subtitle Description]
    end
    
    subgraph FeedbackForm
        G[Label: Share Your Feedback]
        H[Textarea: Feedback Input]
        I[Character Counter: 0/1000]
        J[Submit Button: Analyze Sentiment]
    end
    
    subgraph AnalysisResult
        K[Analysis Result Card]
        L[Sentiment Badge]
        M[Score Display]
    end
    
    subgraph Features
        N[Feature 1: AI-Powered Analysis]
        O[Feature 2: Visual Analytics]
        P[Feature 3: Secure & Private]
        Q[Feature 4: Real-Time Processing]
    end
    
    A --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
    M --> N
    N --> O
    O --> P
    P --> Q
```

**Layout Description:**
- **Header**: Navbar with logo and authentication buttons
- **Hero Section**: Eye-catching title with gradient text and description
- **Feedback Form**: Large textarea with character counter and submit button
- **Result Section**: Shows sentiment analysis after submission
- **Features Grid**: 4-column grid showcasing key features

---

## 2. Admin Dashboard

```mermaid
graph TB
    subgraph Header
        A[Logo: FeedbackAI]
        B[Admin Dashboard Title]
        C[Logout Button]
    end
    
    subgraph Stats
        D[Total Feedback Card]
        E[Positive Sentiment Card]
        F[Negative Sentiment Card]
        G[Neutral Sentiment Card]
    end
    
    subgraph Charts
        H[Sentiment Distribution Chart - Pie/Bar]
        I[Feedback Over Time Chart - Line]
    end
    
    subgraph Filters
        J[Search Bar]
        K[Sentiment Filter Dropdown]
        L[Date Range Picker]
    end
    
    subgraph FeedbackTable
        M[Table Header: Date | Feedback | Sentiment | Score]
        N[Feedback Row 1]
        O[Feedback Row 2]
        P[Feedback Row 3]
        Q[Pagination Controls]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
    M --> N
    N --> O
    O --> P
    P --> Q
```

**Layout Description:**
- **Header**: Navigation with logout functionality
- **Stats Cards**: 4 cards showing key metrics in a row
- **Charts Section**: Visual analytics with sentiment distribution and timeline
- **Filters**: Search and filter options for feedback data
- **Data Table**: Comprehensive list of all feedback with pagination

---

## 3. Admin Login Page

```mermaid
graph TB
    subgraph Page
        A[Logo/Brand]
        B[Title: Admin Login]
        C[Subtitle: Access your dashboard]
    end
    
    subgraph LoginForm
        D[Email Input Field]
        E[Password Input Field]
        F[Remember Me Checkbox]
        G[Login Button]
        H[Forgot Password Link]
    end
    
    subgraph Footer
        I[Don't have an account?]
        J[Sign Up Link]
        K[Back to Home Link]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
```

**Layout Description:**
- **Centered Card**: Glassmorphism card in center of screen
- **Form Fields**: Email and password inputs with validation
- **Actions**: Login button with loading state
- **Links**: Navigation to signup and home page

---

## 4. Admin Signup Page

```mermaid
graph TB
    subgraph Page
        A[Logo/Brand]
        B[Title: Create Admin Account]
        C[Subtitle: Get started with FeedbackAI]
    end
    
    subgraph SignupForm
        D[Full Name Input]
        E[Email Input Field]
        F[Password Input Field]
        G[Confirm Password Input]
        H[Terms & Conditions Checkbox]
        I[Sign Up Button]
    end
    
    subgraph Footer
        J[Already have an account?]
        K[Sign In Link]
        L[Back to Home Link]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
```

**Layout Description:**
- **Centered Card**: Glassmorphism card with signup form
- **Form Fields**: Multiple inputs with validation
- **Submit**: Sign up button with loading state
- **Navigation**: Links to login and home page

---

## 5. User Dashboard

```mermaid
graph TB
    subgraph Header
        A[Logo: FeedbackAI]
        B[Welcome Message]
        C[Logout Button]
    end
    
    subgraph UserStats
        D[Your Feedback Count]
        E[Recent Activity Card]
    end
    
    subgraph FeedbackSection
        F[Submit New Feedback Button]
        G[Your Feedback History]
        H[Feedback Item 1]
        I[Feedback Item 2]
        J[Feedback Item 3]
    end
    
    subgraph FeedbackItem
        K[Date]
        L[Feedback Text]
        M[Sentiment Badge]
        N[Score]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
    M --> N
```

**Layout Description:**
- **Header**: User welcome message with logout
- **Stats**: Personal feedback statistics
- **Feedback List**: History of user's submitted feedback
- **Actions**: Option to submit new feedback

---

## Component Library

### Reusable UI Components

```mermaid
graph TB
    subgraph Components
        A[Button - Primary/Secondary/Outline]
        B[Textarea - With validation]
        C[Input - Text/Email/Password]
        D[Label - Form labels]
        E[GlassCard - Glassmorphism container]
        F[SentimentBadge - Positive/Negative/Neutral]
        G[Navbar - Navigation header]
        H[ParticleCard - Animated card]
        I[MagicBento - Layout wrapper]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
```

---

## User Flow Diagram

```mermaid
graph TB
    Start[User Visits Site] --> Landing[Landing Page]
    Landing --> Choice{User Choice}
    
    Choice --> Guest[Submit as Guest]
    Choice --> Login[Sign In/Sign Up]
    Choice --> AdminPath[Admin Login]
    
    Guest --> SubmitFeedback[Fill Feedback Form]
    SubmitFeedback --> Analyze[Click Analyze Sentiment]
    Analyze --> Result[View Sentiment Result]
    Result --> End[Done]
    
    Login --> UserDash[User Dashboard]
    UserDash --> ViewHistory[View Feedback History]
    UserDash --> NewFeedback[Submit New Feedback]
    NewFeedback --> SubmitFeedback
    
    AdminPath --> AdminLogin[Admin Login Page]
    AdminLogin --> Authenticate{Valid Credentials?}
    Authenticate -->|No| AdminLogin
    Authenticate -->|Yes| AdminDash[Admin Dashboard]
    AdminDash --> ViewAll[View All Feedback]
    AdminDash --> Analytics[View Analytics]
    AdminDash --> Export[Export Data]
    Export --> End
    Analytics --> End
    ViewHistory --> End
```

---

## Responsive Design Breakpoints

### Mobile (< 768px)
- Single column layout
- Stacked navigation
- Full-width cards
- Simplified charts

### Tablet (768px - 1024px)
- 2-column grid for features
- Side-by-side stats cards
- Responsive tables

### Desktop (> 1024px)
- 4-column feature grid
- Full charts and analytics
- Optimized spacing
- Enhanced animations

---

## Color Scheme & Design System

**Primary Colors:**
- Primary: Gradient (Purple/Blue)
- Secondary: Accent colors
- Background: Dark with glass effects

**Sentiment Colors:**
- Positive: Green (#22c55e)
- Negative: Red (#ef4444)
- Neutral: Gray (#6b7280)

**UI Elements:**
- Glassmorphism cards
- Gradient buttons
- Smooth animations
- Particle effects
- Hover states with glow effects
