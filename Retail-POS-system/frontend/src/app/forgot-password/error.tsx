'use client';

import Link from 'next/link';

export default function ForgotPasswordError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-indigo-800 to-purple-900 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full backdrop-blur-sm bg-white/10 p-8 rounded-xl shadow-2xl border border-white/20">
        <div className="p-3 bg-red-500/20 rounded-full w-fit mx-auto mb-4">
          <svg 
            className="w-6 h-6 text-red-400" 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            strokeWidth={1.5} 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        
        <h2 className="text-xl font-bold text-white mb-3 text-center">Password Reset Error</h2>
        <p className="text-white/70 text-center mb-6">We encountered an error while loading the password reset page.</p>
        
        {/* Error details */}
        <div className="bg-black/30 p-3 rounded-lg mb-6 overflow-auto max-h-32">
          <p className="text-red-300 text-sm font-mono">{error.message || "Unknown error occurred"}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md transition-colors hover-glow"
            onClick={() => reset()}
          >
            Try again
          </button>
          <Link 
            href="/login"
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-md transition-colors text-center"
          >
            Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
