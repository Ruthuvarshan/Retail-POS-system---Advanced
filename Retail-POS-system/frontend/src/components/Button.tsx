'use client';

import { ReactNode } from 'react';
import Link from 'next/link';

interface ButtonProps {
  href?: string;
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export default function Button({ 
  href, 
  children, 
  className = '',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  onClick,
  disabled = false
}: ButtonProps) {
  // Base styling for all variants
  const baseStyles = `
    inline-block rounded-lg text-center font-semibold
    transition-all duration-300 relative
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
  `;
  
  // Size variations
  const sizeStyles = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-8 py-3',
    lg: 'px-10 py-4 text-lg',
  };

  // Variant specific styles
  const variantStyles = {
    primary: `
      bg-indigo-600 text-white shadow-lg
      ${!disabled && 'hover:bg-indigo-500 hover:shadow-xl hover:-translate-y-1 hover-glow'}
    `,
    secondary: `
      bg-white text-indigo-600 shadow-lg
      ${!disabled && 'hover:bg-gray-50 hover:shadow-xl hover:-translate-y-1'}
    `,
    outline: `
      bg-transparent text-white border-2 border-white/30
      ${!disabled && 'hover:bg-white/10 hover:-translate-y-1 hover:border-white/50'}
    `,
  };

  // Combined button styles
  const buttonStyles = `
    ${baseStyles}
    ${variantStyles[variant]}
    ${sizeStyles[size]}
    ${className}
  `;

  // Loading spinner element
  const loadingSpinner = (
    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
  
  // Button content with optional loading state
  const buttonContent = (
    <>
      {isLoading && loadingSpinner}
      {children}
    </>
  );

  // Return as Link if href is provided, otherwise as button
  if (href) {
    const isExternal = href.startsWith('http://') || href.startsWith('https://');
    
    if (isExternal) {
      return (
        <a 
          href={href}
          className={buttonStyles}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={disabled}
          tabIndex={disabled ? -1 : undefined}
        >
          {buttonContent}
        </a>
      );
    }
    
    return (
      <Link 
        href={href}
        className={buttonStyles}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
      >
        {buttonContent}
      </Link>
    );
  }
  
  return (
    <button 
      className={buttonStyles}
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {buttonContent}
    </button>
  );
}
