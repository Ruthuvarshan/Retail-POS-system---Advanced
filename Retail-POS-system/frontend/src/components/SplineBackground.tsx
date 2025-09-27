'use client';

import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import type Spline from '@splinetool/react-spline';

// Enhanced interactive background with animated elements
function InteractiveBackground() {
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
    
    const newOrbs = Array.from({ length: 15 }, (_, i) => ({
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
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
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
        {Array.from({ length: 30 }).map((_, i) => (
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
  );
}

// Loading component for Spline with pulsing effect
function LoadingFallback() {
  return (
    <div className="fixed inset-0 w-full h-screen bg-gradient-to-b from-blue-900 via-indigo-800 to-purple-900">
      <div className="absolute inset-0">
        {/* Radial gradient background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.15),_transparent_35%)]"></div>
        
        {/* Centered loading spinner */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="w-20 h-20 border-4 border-t-indigo-400 border-r-transparent border-b-indigo-400 border-l-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-white/80 animate-pulse text-sm">Loading 3D Scene...</div>
        </div>
        
        {/* Animated particles in background */}
        <div className="absolute inset-0 overflow-hidden opacity-30">
          {Array.from({ length: 20 }).map((_, i) => (
            <div 
              key={i}
              className="absolute rounded-full bg-white/40"
              style={{
                width: `${Math.random() * 6 + 2}px`,
                height: `${Math.random() * 6 + 2}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animation: `float ${Math.random() * 10 + 10}s linear infinite`,
                opacity: Math.random() * 0.5 + 0.3,
              }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Dynamically import Spline to prevent SSR issues
const SplineComponent = dynamic(() => import('@splinetool/react-spline'), {
  ssr: false,
  loading: () => <LoadingFallback />
});

export default function SplineBackground() {
  const [mounted, setMounted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<boolean>(false);
  const [useSpline, setUseSpline] = useState<boolean>(false);
  const splineRef = useRef<typeof Spline | null>(null);

  // Handle Spline scene reference
  const onSplineLoad = (splineApp: any) => {
    if (splineApp) {
      splineRef.current = splineApp;
      setLoaded(true);
    }
  };

  useEffect(() => {
    setMounted(true);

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
      document.head.removeChild(style);
    };
  }, []);

  // Use a publicly hosted Spline example scene (from Spline's examples)
  // You can replace this with your own scene URL once you have one
  const splineOptions = {
    // Set to true and provide URL to use Spline
    enabled: useSpline,
    scene: 'https://prod.spline.design/example/scene.splinecode'
  };

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 w-full h-full -z-10">
      {/* Interactive background (fallback when not using Spline) */}
      {!splineOptions.enabled && <InteractiveBackground />}
      
      {/* 3D Spline scene (when enabled and no error) */}
      {splineOptions.enabled && !error ? (
        <SplineComponent
          scene={splineOptions.scene}
          onLoad={onSplineLoad}
          onError={() => {
            console.error("Spline load error - falling back to interactive background");
            setError(true);
          }}
        />
      ) : null}
      
      {/* Add a subtle overlay to improve text readability */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"></div>
    </div>
  );
}
