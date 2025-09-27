import React from 'react';

export default function SignupLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-indigo-800 to-purple-900 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full backdrop-blur-sm bg-white/10 p-8 rounded-xl shadow-2xl border border-white/20">
        {/* Skeleton loading UI */}
        <div className="flex justify-center mb-8">
          <div className="p-3 bg-indigo-600/40 rounded-full shadow-lg animate-pulse">
            <div className="w-8 h-8"></div>
          </div>
        </div>
        
        <div className="h-8 bg-white/20 rounded animate-pulse mb-2 w-1/3 mx-auto"></div>
        <div className="h-4 bg-white/20 rounded animate-pulse mb-6 w-2/3 mx-auto"></div>
        
        <div className="space-y-4">
          <div>
            <div className="h-4 bg-white/20 rounded animate-pulse mb-2 w-1/4"></div>
            <div className="h-10 bg-white/20 rounded animate-pulse w-full"></div>
          </div>
          
          <div>
            <div className="h-4 bg-white/20 rounded animate-pulse mb-2 w-1/4"></div>
            <div className="h-10 bg-white/20 rounded animate-pulse w-full"></div>
          </div>
          
          <div>
            <div className="h-4 bg-white/20 rounded animate-pulse mb-2 w-1/4"></div>
            <div className="h-10 bg-white/20 rounded animate-pulse w-full"></div>
          </div>
          
          <div>
            <div className="h-4 bg-white/20 rounded animate-pulse mb-2 w-1/4"></div>
            <div className="h-10 bg-white/20 rounded animate-pulse w-full"></div>
          </div>
          
          <div className="pt-2">
            <div className="h-12 bg-indigo-600/40 rounded animate-pulse w-full"></div>
          </div>
        </div>
        
        <div className="mt-8 flex justify-center">
          <div className="h-4 bg-white/20 rounded animate-pulse w-3/4"></div>
        </div>
      </div>
    </div>
  );
}
