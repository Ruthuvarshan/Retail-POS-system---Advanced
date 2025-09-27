'use client';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900/90 via-blue-900/80 to-purple-900/90 flex flex-col items-center justify-center">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 max-w-md w-full flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-t-indigo-400 border-r-transparent border-b-indigo-400 border-l-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-bold text-white mb-2">Loading Dashboard</h2>
        <p className="text-white/70 text-center">Preparing your morning report...</p>
      </div>
    </div>
  );
}
