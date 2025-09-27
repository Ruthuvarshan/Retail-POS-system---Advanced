# SmartRetail Pulse - Retail POS Automation

This is a [Next.js](https://nextjs.org) application for the SmartRetail Pulse retail POS automation system with an interactive UI featuring a dynamic background.

## Project Overview

SmartRetail Pulse is a retail POS automation application with an immersive landing page featuring a full-screen interactive background with mouse-reactive elements. The application includes a main landing page and a dashboard view that users can navigate to.

### Features Implemented

- **Interactive Background**: Dynamic, mouse-reactive background with animated elements
- **Modern UI**: Responsive design with glassmorphism, animations, and interactive elements
- **Landing Page**: Heading "SmartRetail Pulse", slogan, and "Get Started" button
- **Dashboard**: Sample retail dashboard with mock data and statistics
- **Component Library**: Reusable Button component with multiple variants and hover effects

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Project Structure

The application is organized as follows:

```
frontend/
├── public/
│   └── favicon.svg           # Custom favicon
├── src/
│   ├── app/
│   │   ├── dashboard/        # Dashboard page
│   │   │   ├── error.tsx     # Error handling UI
│   │   │   ├── loading.tsx   # Loading state UI
│   │   │   └── page.tsx      # Dashboard main view
│   │   ├── globals.css       # Global styles
│   │   ├── layout.tsx        # Root layout with metadata
│   │   └── page.tsx          # Landing page
│   └── components/
│       ├── Button.tsx        # Reusable button component
│       └── SplineBackground.tsx  # 3D background component
```

## Technologies Used

- **Next.js**: React framework for server-side rendering and static site generation
- **TypeScript**: For type safety and better developer experience
- **Tailwind CSS**: For responsive styling and UI components
- **React Hooks**: For state management, animations and interactive effects
- **CSS Animations**: For smooth transitions and visual effects
- **Spline (Optional)**: Support for 3D background elements when available

## Background Implementation

The landing page features a sophisticated interactive background with these key features:

- **Mouse-reactive elements**: Background elements that subtly follow mouse movement
- **Animated gradient orbs**: Fluid, dynamic colored shapes that move organically
- **Particle system**: Animated particles that add depth and movement
- **Grid overlay**: Subtle grid pattern for visual structure
- **Fallback mechanism**: Graceful fallback if Spline 3D content isn't available

## Future Enhancements

1. Implement actual data fetching for the dashboard
2. Add more interactive elements to the background
3. Create additional pages for a complete application
4. Add authentication flow
5. Implement dark/light mode toggle
6. Add a custom Spline 3D scene when available

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Spline Documentation](https://docs.spline.design)
