'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';

// Custom hook to track mouse position
const useMousePosition = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', updateMousePosition);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
    };
  }, []);

  return mousePosition;
};

// Icons for retail POS system
const CashRegisterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <path d="M6 12h12" />
    <path d="M8 18v1" />
    <path d="M16 18v1" />
    <path d="M12 6v-2" />
    <rect x="6" y="8" width="4" height="2" />
    <rect x="14" y="8" width="4" height="2" />
  </svg>
);

const InventoryIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M6 8h.01" />
    <path d="M6 12h.01" />
    <path d="M6 16h.01" />
    <path d="M10 8h8" />
    <path d="M10 12h8" />
    <path d="M10 16h8" />
  </svg>
);

const ReportingIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 3v18h18" />
    <path d="m19 9-5 5-4-4-3 3" />
  </svg>
);

interface FeatureProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const Feature: React.FC<FeatureProps> = ({ title, description, icon, color }) => {
  return (
    <Tilt
      tiltMaxAngleX={10}
      tiltMaxAngleY={10}
      scale={1.05}
      transitionSpeed={1500}
      className={`bg-white p-6 rounded-xl shadow-lg`}
      style={{ height: '100%' }}
    >
      <div className="flex flex-col h-full">
        <div 
          className={`w-16 h-16 mb-4 rounded-lg p-3 flex items-center justify-center ${color}`}
        >
          {icon}
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-gray-600 flex-grow">{description}</p>
      </div>
    </Tilt>
  );
};

interface FloatingElementProps {
  children: React.ReactNode;
  x: number;
  y: number;
  size?: number;
  delay?: number;
  intensity?: number;
}

const FloatingElement: React.FC<FloatingElementProps> = ({ 
  children, 
  x, 
  y, 
  size = 80, 
  delay = 0,
  intensity = 20
}) => {
  const mousePosition = useMousePosition();
  const [windowSize, setWindowSize] = useState({ width: 1200, height: 800 });
  
  useEffect(() => {
    // Set window size on client side
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    });

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Calculate position based on mouse movement
  const offsetX = (mousePosition.x - windowSize.width / 2) / intensity;
  const offsetY = (mousePosition.y - windowSize.height / 2) / intensity;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        x: x + offsetX,
        y: y + offsetY,
      }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 20,
        delay: delay,
      }}
      style={{
        position: 'absolute',
        width: size,
        height: size,
      }}
      className="pointer-events-none"
    >
      {children}
    </motion.div>
  );
};

// Particle system for blast effects
interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  life: number;
  maxLife: number;
}

// Custom hook to create particle blast effects
const useParticleBlast = () => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextId = useRef(0);

  const createParticles = (x: number, y: number, count: number = 20, color: string = '#4f46e5') => {
    const newParticles: Particle[] = [];
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      const size = Math.random() * 8 + 3;
      const life = Math.random() * 30 + 10;
      
      newParticles.push({
        id: nextId.current++,
        x,
        y,
        size,
        color,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        life,
        maxLife: life
      });
    }
    
    setParticles(prev => [...prev, ...newParticles]);
  };
  
  useEffect(() => {
    if (particles.length === 0) return;
    
    const animationId = requestAnimationFrame(() => {
      setParticles(prevParticles => 
        prevParticles
          .map(p => ({
            ...p,
            x: p.x + p.speedX,
            y: p.y + p.speedY,
            life: p.life - 1,
            speedX: p.speedX * 0.97,
            speedY: p.speedY * 0.97
          }))
          .filter(p => p.life > 0)
      );
    });
    
    return () => cancelAnimationFrame(animationId);
  }, [particles]);
  
  return { particles, createParticles };
};

export const Interactive3DBackground = () => {
  const [windowSize, setWindowSize] = useState({ width: 1200, height: 800 });
  const { particles, createParticles } = useParticleBlast();
  
  useEffect(() => {
    // Set window size on client side
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    });

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {/* Background decorative elements */}
      <FloatingElement x={100} y={100} size={120} delay={0.2} intensity={40}>
        <div className="w-full h-full rounded-full bg-blue-100 opacity-60" />
      </FloatingElement>
      
      <FloatingElement x={windowSize.width - 200} y={150} size={100} delay={0.3} intensity={30}>
        <div className="w-full h-full rounded-full bg-indigo-100 opacity-50" />
      </FloatingElement>
      
      <FloatingElement x={windowSize.width - 300} y={windowSize.height - 200} size={150} delay={0.4} intensity={25}>
        <div className="w-full h-full rounded-full bg-purple-100 opacity-70" />
      </FloatingElement>
      
      <FloatingElement x={200} y={windowSize.height - 250} size={130} delay={0.5} intensity={35}>
        <div className="w-full h-full rounded-full bg-indigo-50 opacity-60" />
      </FloatingElement>

      {/* POS system related icons */}
      <FloatingElement x={windowSize.width / 2 - 300} y={windowSize.height / 2 - 200} size={60} delay={0.6} intensity={15}>
        <div className="w-full h-full rounded-lg bg-blue-200 flex items-center justify-center text-blue-600">
          <CashRegisterIcon />
        </div>
      </FloatingElement>
      
      <FloatingElement x={windowSize.width / 2 + 250} y={windowSize.height / 2 - 150} size={70} delay={0.7} intensity={20}>
        <div className="w-full h-full rounded-lg bg-indigo-200 flex items-center justify-center text-indigo-600">
          <InventoryIcon />
        </div>
      </FloatingElement>
      
      <FloatingElement x={windowSize.width / 2 - 150} y={windowSize.height / 2 + 200} size={65} delay={0.8} intensity={18}>
        <div className="w-full h-full rounded-lg bg-purple-200 flex items-center justify-center text-purple-600">
          <ReportingIcon />
        </div>
      </FloatingElement>

      {/* Particle effects for blasts */}
      <div className="pointer-events-none">
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1 }}
            animate={{ 
              opacity: 0,
              scale: Math.random() * 0.5 + 0.5,
            }}
            transition={{
              duration: p.maxLife / 60,
              ease: "easeOut",
            }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              left: p.x,
              top: p.y,
              borderRadius: '50%',
              backgroundColor: p.color,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export const FeatureSection = () => {
  const features = [
    {
      title: "Point of Sale",
      description: "Fast, intuitive checkout process with barcode scanning, search, and quick product selection.",
      icon: <CashRegisterIcon />,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Inventory Management",
      description: "Real-time stock tracking, automated reordering, and comprehensive product management.",
      icon: <InventoryIcon />,
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      title: "Analytics & Reporting",
      description: "Detailed sales reports, inventory analysis, and AI-powered business insights.",
      icon: <ReportingIcon />,
      color: "bg-purple-100 text-purple-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-16">
      {features.map((feature, index) => (
        <Feature 
          key={index}
          title={feature.title}
          description={feature.description}
          icon={feature.icon}
          color={feature.color}
        />
      ))}
    </div>
  );
};

// Export individually instead of as default object
export { Interactive3DBackground, FeatureSection };
