# ✨ Restaurant Feedback Survey Application

> **🎉 NEW! Complete UI Redesign** - Now featuring a stunning, modern design with glassmorphism effects, smooth animations, and premium user experience! See [AMAZING_UI_REDESIGN.md](./AMAZING_UI_REDESIGN.md) for details.

A production-ready, mobile-first restaurant feedback application inspired by the Popeyes survey system. Built with React 19, Redux Toolkit, Supabase, and i18next for multilingual support.

## 🌟 What's New in v2.0

### **Premium UI/UX Redesign** ✨
- **Glassmorphism Design** - Frosted glass effects with backdrop blur
- **Vibrant Gradients** - Beautiful orange gradients throughout (#FF671F → #FF8C42)
- **Smooth Animations** - 60fps transitions and micro-interactions
- **Celebration Effects** - Confetti and animated code reveal on completion
- **Enhanced Components** - Premium buttons with shine effects
- **Visual Progress** - Animated progress bars with shimmer
- **Floating Elements** - Background orbs and decorative animations
- **Professional Polish** - Every detail refined for premium feel

**📚 Design Documentation:**
- [Amazing UI Redesign Overview](./AMAZING_UI_REDESIGN.md) - User-friendly overview
- [UI Redesign Technical Summary](./UI_REDESIGN_SUMMARY.md) - Complete design system
- [Animation Guide](./ANIMATION_GUIDE.md) - All animation specifications
- [Deployment Checklist](./DEPLOYMENT_CHECKLIST.md) - Production deployment guide

## 🎯 Features

### Core Functionality
- **Dynamic Survey Engine**: Questions render dynamically with branching logic and skip patterns
- **Receipt Validation**: Validates restaurant number, date (within 14 days), and order details
- **Multilingual Support**: Full English and Arabic translations with RTL support
- **Validation Codes**: Generates unique alphanumeric codes for offer redemption
- **Kiosk Mode**: Full-screen mode with idle timeout and automatic session reset
- **Admin Dashboard** ⭐ **NEW!** - Comprehensive management portal for viewing survey responses

### Survey Features
- Multiple question types: Single choice, Likert 5-point scale, Yes/No, Text areas
- Conditional questions based on previous answers
- Progress tracking with visual indicators
- Real-time answer validation
- Mobile-optimized UI with large tappable areas

### Admin Features ⭐ **NEW!**
- **Secure Login** - Password-protected admin access (`/admin`)
- **Real-time Statistics** - Total responses, daily/weekly counts, average ratings
- **Response Management** - View all customer feedback in detail
- **Time Filters** - Filter by all/today/week/month
- **Detailed View** - Expand to see complete answers and validation codes
- **Validation Tracking** - Monitor code redemption status
- **Responsive Design** - Beautiful UI matching survey theme

### Design
- **Modern glassmorphism** with frosted glass cards
- **Animated gradients** for hero sections
- **Premium buttons** with shine effects on hover
- **Smooth 60fps animations** throughout
- **Responsive design** (mobile-first approach)
- **Full accessibility** (WCAG AA compliant)

## 🛠️ Tech Stack

- **Frontend**: React 19 + Vite 7
- **State Management**: Redux Toolkit 2.0
- **Routing**: React Router 7
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS
- **Internationalization**: i18next

## 📦 Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Install Tailwind CSS (required)**
   ```bash
   npm install -D tailwindcss postcss autoprefixer
   ```

3. **Set up Supabase**
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Copy the SQL schema from `supabase-schema.sql` and run it in your Supabase SQL Editor
   - This will create all necessary tables, policies, and sample data

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 🗄️ Database Schema

The application uses the following main tables:

- **brands**: Restaurant brands/chains
- **restaurants**: Individual restaurant locations
- **surveys**: Survey definitions with versioning
- **survey_pages**: Question definitions with branching logic (JSON DSL)
- **responses**: Survey responses
- **answers**: Individual question answers
- **validation_codes**: Generated redemption codes
- **profiles**: Staff/admin users

Row Level Security (RLS) is enabled for data protection.

## 🌐 Kiosk Mode

Enable kiosk mode by adding `?kiosk=true` to the URL:

```
http://localhost:5173/?kiosk=true
```

## 📱 Mobile Optimization

- Touch-friendly buttons (min 44x44px)
- Large, tappable option areas
- Optimized keyboard input
- Responsive breakpoints

## 🚀 Deployment

```bash
npm run build
```

Set environment variables in your hosting platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

---

**Built with ❤️ using React + Vite + Supabase**

