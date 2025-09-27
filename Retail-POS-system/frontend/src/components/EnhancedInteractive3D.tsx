'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import Image from 'next/image'; // Import Next Image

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

  const createParticles = useCallback((x: number, y: number, count: number = 20, color: string = '#4f46e5') => {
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
  }, []);
  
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

const TrolleyIcon = () => (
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
    <circle cx="8" cy="20" r="2"/>
    <circle cx="18" cy="20" r="2"/>
    <path d="M1 1h4l2.68 10.71a2 2 0 0 0 2 1.29h9.42a2 2 0 0 0 2-1.29L23 6H6"/>
  </svg>
);

interface FeatureProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  imageUrl: string;
}

const Feature: React.FC<FeatureProps> = ({ title, description, icon, color, imageUrl }) => {
  const [isHovered, setIsHovered] = useState(false);
  // Particle logic can be kept or removed if it feels too cluttered for smaller cards
  const { particles, createParticles } = useParticleBlast(); 
  const elementRef = useRef<HTMLDivElement>(null);

  // handleMouseEnter for particle creation (optional)
  const handleMouseEnter = () => {
    setIsHovered(true);
    if (elementRef.current && particles.length < 50) { // Limit particle count
      const rect = elementRef.current.getBoundingClientRect();
      createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 3, color.includes('blue') ? '#93c5fd' : color.includes('indigo') ? '#a5b4fc' : '#c4b5fd');
    }
  };

  return (
    <div
      ref={elementRef}
      onMouseEnter={handleMouseEnter} 
      onMouseLeave={() => setIsHovered(false)}
      // Adjusted width to w-32 (128px), height to h-52 (208px)
      className="relative w-32 h-52 group perspective flex-shrink-0"
    >
      <Tilt
        tiltMaxAngleX={4} // Further reduced tilt
        tiltMaxAngleY={4}
        scale={1}
        transitionSpeed={1000}
        className="w-full h-full"
      >
        <motion.div
          className="glass p-2 rounded-md shadow-md h-full border border-white/10 relative overflow-hidden preserve-3d"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.3 }}
        >
          {/* Flipping Container */}
          <motion.div
            className="relative w-full h-full preserve-3d"
            animate={{ rotateY: isHovered ? 180 : 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          >
            {/* Front Side (Icon and Title) */}
            <div className="absolute w-full h-full backface-hidden flex flex-col items-center justify-center text-center p-1.5">
              <div
                className={`w-8 h-8 mb-1.5 rounded-md p-1 flex items-center justify-center ${
                  color.includes('blue') ? 'bg-gradient-cyan' :
                  color.includes('indigo') ? 'bg-gradient-primary' :
                  'bg-gradient-secondary'
                } text-white shadow-sm`}
              >
                {icon}
              </div>
              <h3 className="text-xs font-semibold mb-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-transparent bg-clip-text">{title}</h3>
              <p className="text-[10px] text-gray-500">Details</p>
            </div>

            {/* Back Side (Image and Full Description) */}
            <div className="absolute w-full h-full backface-hidden rotate-y-180 flex flex-col items-center justify-start text-center p-2 bg-white/95 rounded-md overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-300 scrollbar-track-white/60">
              <div className="w-full h-16 relative mb-1 rounded-sm overflow-hidden flex-shrink-0">
                <Image
                  src={imageUrl}
                  alt={`${title} illustration`}
                  fill
                  className="object-contain"
                />
              </div>
              <h3 className="text-xs font-semibold mb-1 text-indigo-700 flex-shrink-0">{title}</h3>
              <p className="text-[11px] text-gray-700 leading-tight text-left hyphens-auto">{description}</p>
            </div>
          </motion.div>
        </motion.div>
      </Tilt>
      
      {/* Render particles (simplified) */}
      {particles.map(particle => (
        <div
          key={particle.id}
          style={{
            position: 'fixed',
            left: particle.x,
            top: particle.y,
            width: particle.size * 0.7, // Smaller particles
            height: particle.size * 0.7,
            backgroundColor: particle.color,
            borderRadius: '50%',
            opacity: particle.life / particle.maxLife,
            zIndex: 50,
            pointerEvents: 'none',
            transform: 'translate(-50%, -50%)' // Center particles on cursor
          }}
        />
      ))}
    </div>
  );
};

interface FloatingElementProps {
  children: React.ReactNode;
  x: number;
  y: number;
  size?: number;
  delay?: number;
  intensity?: number;
  blastOnClick?: boolean;
  attractToClick?: boolean;
  color?: string;
}

const FloatingElement: React.FC<FloatingElementProps> = ({ 
  children, 
  x, 
  y, 
  size = 80, 
  delay = 0,
  intensity = 20,
  blastOnClick = false,
  attractToClick = false,
  color = 'rgba(79, 70, 229, 0.3)'
}) => {
  const mousePosition = useMousePosition();
  const [windowSize, setWindowSize] = useState({ width: 1200, height: 800 });
  const [clickPosition, setClickPosition] = useState({ x: null as number | null, y: null as number | null });
  const [isBlasting, setIsBlasting] = useState(false);
  const [isAttracting, setIsAttracting] = useState(false);
  const { particles, createParticles } = useParticleBlast();
  const elementRef = useRef<HTMLDivElement>(null);
  
  // Store mutable values in refs to avoid dependency problems
  const blastOnClickRef = useRef(blastOnClick);
  const attractToClickRef = useRef(attractToClick);
  const colorRef = useRef(color);
  
  // Update refs when props change
  useEffect(() => {
    blastOnClickRef.current = blastOnClick;
    attractToClickRef.current = attractToClick;
    colorRef.current = color;
  }, [blastOnClick, attractToClick, color]);
  
  const handleResize = useCallback(() => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    });
  }, []);

  const handleClick = useCallback((e: MouseEvent) => {
    if (blastOnClickRef.current && elementRef.current) {
      // Create blast effect
      const rect = elementRef.current.getBoundingClientRect();
      createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 20, colorRef.current);
      setIsBlasting(true);
      setTimeout(() => setIsBlasting(false), 500);
    }
    
    if (attractToClickRef.current) {
      setClickPosition({ x: e.clientX, y: e.clientY });
      setIsAttracting(true);
      setTimeout(() => setIsAttracting(false), 800);
    }
  }, [createParticles]);

  useEffect(() => {
    // Set window size on client side
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    });

    window.addEventListener('resize', handleResize);
    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClick);
    };
  }, [handleResize, handleClick]);
  
  // Calculate position based on mouse movement
  const offsetX = (mousePosition.x - windowSize.width / 2) / intensity;
  const offsetY = (mousePosition.y - windowSize.height / 2) / intensity;

  // Calculate attraction effect
  let attractStyle = {};
  if (isAttracting && clickPosition.x !== null && clickPosition.y !== null && elementRef.current) {
    const rect = elementRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate direction vector from element to click
    attractStyle = {
      '--attract-x': `${clickPosition.x - centerX}px`,
      '--attract-y': `${clickPosition.y - centerY}px`,
    };
  }

  return (
    <motion.div
      ref={elementRef}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: 1, 
        scale: isBlasting ? [1, 1.2, 0.9, 1] : 1,
        x: x + offsetX,
        y: y + offsetY,
      }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 20,
        delay: delay,
        scale: {
          duration: 0.5,
          times: [0, 0.2, 0.6, 1]
        }
      }}
      style={{
        position: 'absolute',
        width: size,
        height: size,
        ...attractStyle as any
      }}
      className={`pointer-events-none ${isAttracting ? 'animate-attract' : ''}`}
    >
      {children}
      
      {/* Render particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          style={{
            position: 'fixed',
            left: particle.x,
            top: particle.y,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            borderRadius: '50%',
            opacity: particle.life / particle.maxLife,
            zIndex: 50,
          }}
        />
      ))}
    </motion.div>
  );
};

export const EnhancedInteractive3DBackground = () => {
  const [windowSize, setWindowSize] = useState({ width: 1200, height: 800 });
  const { particles, createParticles } = useParticleBlast();
  const [isClicked, setIsClicked] = useState(false);
  
  const handleResize = useCallback(() => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    });
  }, []);

  const handleClick = useCallback((e: MouseEvent) => {
    createParticles(e.clientX, e.clientY, 30);
    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 300);
  }, [createParticles]);
  
  useEffect(() => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    });

    window.addEventListener('resize', handleResize);
    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClick);
    };
  }, [handleResize, handleClick]);

  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {/* Background decorative elements - sizes reduced and some replaced with TrolleyIcon */}
      <FloatingElement 
        x={100} 
        y={100} 
        size={90} /* Was 120 */
        delay={0.2} 
        intensity={40}
        blastOnClick={true}
        color="rgba(255, 193, 7, 0.6)" /* Amber */
      >
        <div className="w-full h-full text-amber-500 animate-float">
          <TrolleyIcon />
        </div>
      </FloatingElement>
      
      <FloatingElement 
        x={windowSize.width - 200} 
        y={150} 
        size={75} /* Was 100 */
        delay={0.3} 
        intensity={30}
        attractToClick={true}
        color="rgba(236, 72, 153, 0.5)"
      >
        <div className="w-full h-full rounded-full bg-gradient-secondary opacity-70 animate-float" />
      </FloatingElement>
      
      <FloatingElement 
        x={windowSize.width - 300} 
        y={windowSize.height - 200} 
        size={110} /* Was 150 */
        delay={0.4} 
        intensity={25}
        blastOnClick={true}
        color="rgba(255, 165, 0, 0.6)" /* Orange */
      >
        <div className="w-full h-full text-orange-500 animate-pulse-slow">
          <TrolleyIcon />
        </div>
      </FloatingElement>
      
      <FloatingElement 
        x={200} 
        y={windowSize.height - 250} 
        size={95} /* Was 130 */
        delay={0.5} 
        intensity={35}
        attractToClick={true}
        color="rgba(79, 70, 229, 0.6)" /* Indigo */
      >
        <div className="w-full h-full text-indigo-500 animate-float">
          <TrolleyIcon />
        </div>
      </FloatingElement>

      {/* POS system related icons - sizes reduced */}
      <FloatingElement 
        x={windowSize.width / 2 - 300} 
        y={windowSize.height / 2 - 200} 
        size={45} /* Was 60 */
        delay={0.6} 
        intensity={15}
        blastOnClick={true}
        color="rgba(59, 130, 246, 0.5)"
      >
        <div className="w-full h-full rounded-lg bg-blue-200 flex items-center justify-center text-blue-600 animate-rotate-slow">
          <CashRegisterIcon />
        </div>
      </FloatingElement>
      
      <FloatingElement 
        x={windowSize.width / 2 + 250} 
        y={windowSize.height / 2 - 150} 
        size={50} /* Was 70 */
        delay={0.7} 
        intensity={20}
        attractToClick={true}
        color="rgba(79, 70, 229, 0.5)"
      >
        <div className="w-full h-full rounded-lg bg-indigo-200 flex items-center justify-center text-indigo-600">
          <InventoryIcon />
        </div>
      </FloatingElement>
      
      <FloatingElement 
        x={windowSize.width / 2 - 150} 
        y={windowSize.height / 2 + 200} 
        size={48} /* Was 65 */
        delay={0.8} 
        intensity={22}
        blastOnClick={true}
        color="rgba(16, 185, 129, 0.5)"
      >
        <div className="w-full h-full rounded-lg bg-emerald-200 flex items-center justify-center text-emerald-600">
          <ReportingIcon />
        </div>
      </FloatingElement>
      
      {/* Click effect particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          style={{
            position: 'fixed',
            left: particle.x,
            top: particle.y,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            borderRadius: '50%',
            opacity: particle.life / particle.maxLife,
            zIndex: 50,
          }}
        />
      ))}
    </div>
  );
};

export const EnhancedFeatureSection = () => {
  const features = [
    {
      title: "Point of Sale",
      description: "Our POS system offers a fast, intuitive checkout process. It supports barcode scanning, quick product searches, and seamless payment integration, minimizing wait times and enhancing customer satisfaction.",
      icon: <CashRegisterIcon />,
      color: "bg-blue-100 text-blue-600",
      imageUrl: "/feature-pos.svg"
    },
    {
      title: "Inventory Management",
      description: "Gain full control with real-time stock tracking across multiple locations, automated low-stock alerts, purchase order generation, and detailed product variant management to prevent stockouts and overstocking.",
      icon: <InventoryIcon />,
      color: "bg-indigo-100 text-indigo-600",
      imageUrl: "/feature-inventory.svg"
    },
    {
      title: "Analytics & Reporting",
      description: "Leverage AI-powered insights with comprehensive sales reports, customer behavior analysis, inventory turnover rates, and performance dashboards to make data-driven decisions and identify growth opportunities.",
      icon: <ReportingIcon />,
      color: "bg-purple-100 text-purple-600",
      imageUrl: "/feature-analytics.svg"
    }
    // Add a fourth feature for better row fill if desired
    // {
    //   title: "Customer Loyalty",
    //   description: "Build lasting relationships with integrated loyalty programs, targeted promotions, and customer purchase history tracking to personalize offers and reward repeat business.",
    //   icon: <UsersIcon />, // Assuming a UsersIcon or similar exists
    //   color: "bg-green-100 text-green-600",
    //   imageUrl: "/feature-loyalty.svg"
    // }
  ];

  return (
    // Adjusted gap to gap-2.5, ensure items-stretch for consistent height
    <div className="flex flex-row gap-2.5 py-3 px-2 overflow-x-auto justify-start items-stretch pb-4 scrollbar-thin scrollbar-thumb-indigo-400 scrollbar-track-indigo-100">
      {features.map((feature, index) => (
        <Feature
          key={index}
          title={feature.title}
          description={feature.description}
          icon={feature.icon}
          color={feature.color}
          imageUrl={feature.imageUrl}
        />
      ))}
    </div>
  );
};

// Export components directly for better ESM compatibility
export { EnhancedInteractive3DBackground, EnhancedFeatureSection };
