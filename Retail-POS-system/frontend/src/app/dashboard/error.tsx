'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Interactive background component for the error page
function ErrorBackground() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [orbs, setOrbs] = useState<Array<{
    id: number;
    x: number;
    y: number;
    size: number;
    color: string;
    speed: number;
  }>>([]);
  
  // Generate orbs with different sizes, colors, and speeds
  useEffect(() => {
    const colors = [
      'rgba(79, 70, 229, 0.4)',  // indigo
      'rgba(67, 56, 202, 0.4)',  // deeper indigo
      'rgba(99, 102, 241, 0.4)', // lighter indigo
      'rgba(129, 140, 248, 0.3)', // very light indigo
      'rgba(139, 92, 246, 0.4)',  // purple
    ];
    
    const newOrbs = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 250 + 50,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 0.5 + 0.1,
    }));
    
    setOrbs(newOrbs);
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    
    // Add floating animation keyframes dynamically
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float {
        0% { transform: translateY(0) translateX(0); }
        25% { transform: translateY(-20px) translateX(10px); }
        50% { transform: translateY(-10px) translateX(-15px); }
        75% { transform: translateY(-25px) translateX(15px); }
        100% { transform: translateY(0) translateX(0); }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.head.removeChild(style);
    };
  }, []);

  // Update orb positions with animation frame
  useEffect(() => {
    let animationFrameId: number;
    
    const animate = () => {
      setOrbs(prevOrbs => prevOrbs.map(orb => {
        // Move orbs toward mouse position very slightly
        const dx = (mousePosition.x - orb.x) * 0.003;
        const dy = (mousePosition.y - orb.y) * 0.003;
        
        // Add some natural movement
        const newX = orb.x + dx + Math.sin(Date.now() * 0.001 * orb.speed) * 0.5;
        const newY = orb.y + dy + Math.cos(Date.now() * 0.001 * orb.speed) * 0.5;
        
        // Keep orbs on screen
        return {
          ...orb,
          x: newX < -100 ? window.innerWidth + 100 : newX > window.innerWidth + 100 ? -100 : newX,
          y: newY < -100 ? window.innerHeight + 100 : newY > window.innerHeight + 100 ? -100 : newY,
        };
      }));
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [mousePosition]);

  return (
    <div className="fixed inset-0 w-full h-full -z-10">
      <div className="fixed inset-0 w-full h-full bg-gradient-to-b from-blue-900 via-indigo-800 to-purple-900 overflow-hidden">
        {/* Animated gradient orbs */}
        {orbs.map(orb => (
          <div
            key={orb.id}
            className="absolute rounded-full blur-3xl"
            style={{
              left: orb.x - orb.size / 2,
              top: orb.y - orb.size / 2,
              width: orb.size,
              height: orb.size,
              background: orb.color,
              transition: 'transform 0.5s ease-out',
              transform: `scale(${mousePosition.x && mousePosition.y ? 1 + Math.sin(Date.now() * 0.001 * orb.speed) * 0.05 : 1})`,
            }}
          />
        ))}
        
        {/* Overlay grid pattern */}
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
        
        {/* Radial gradient overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.15),_transparent_35%)]"></div>
        
        {/* Animated particles */}
        <div className="absolute inset-0 overflow-hidden opacity-60">
          {Array.from({ length: 20 }).map((_, i) => (
            <div 
              key={i}
              className="absolute rounded-full bg-white/40"
              style={{
                width: `${Math.random() * 4 + 1}px`,
                height: `${Math.random() * 4 + 1}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animation: `float ${Math.random() * 10 + 10}s linear infinite`,
                opacity: Math.random() * 0.5 + 0.3,
              }}
            ></div>
          ))}
        </div>
      </div>
      
      {/* Add a subtle overlay to improve text readability */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"></div>
    </div>
  );
}

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <ErrorBackground />
      <div className="min-h-screen flex flex-col items-center justify-center p-4 relative z-10">
        <div className={`bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 max-w-md w-full shadow-2xl transition-all duration-700 ${
          isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
        <div className={`p-4 rounded-full bg-red-500/20 inline-block mx-auto mb-6 transition-all duration-500 delay-200 ${
          isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}>
          <svg 
            className="w-8 h-8 text-red-300" 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            strokeWidth={1.5} 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <h2 
          className={`text-2xl sm:text-3xl font-bold text-white mb-3 text-center transition-all duration-500 delay-400 ${
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            textShadow: '0 0 20px rgba(220, 38, 38, 0.6), 0 0 40px rgba(220, 38, 38, 0.3)'
          }}
        >
          Something went wrong
        </h2>
        <p 
          className={`text-lg text-white/80 text-center mb-8 transition-all duration-500 delay-600 ${
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          We encountered an error while loading your dashboard.
        </p>
        
        {/* Error details (can be shown in development only) */}
        <div 
          className={`bg-black/30 p-4 rounded-lg mb-8 overflow-auto max-h-32 border border-red-500/20 transition-all duration-500 delay-700 ${
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <p className="text-red-300 text-sm font-mono">{error.message || "Unknown error occurred"}</p>
        </div>
        
        <div 
          className={`flex flex-col sm:flex-row gap-4 justify-center transition-all duration-500 delay-800 ${
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <button
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-lg transition-colors hover-glow font-medium"
            onClick={() => reset()}
          >
            Try again
          </button>
          <Link 
            href="/"
            className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg transition-colors text-center font-medium"
          >
            Return to Home
          </Link>
        </div>
      </div>
        
        {/* Footer with copyright */}
        <footer 
          className={`absolute bottom-4 text-sm text-white/60 transition-all duration-500 delay-1000 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        >
          © {new Date().getFullYear()} SmartRetail Pulse. All rights reserved.
        </footer>
      </div>
    </>
  );
}
