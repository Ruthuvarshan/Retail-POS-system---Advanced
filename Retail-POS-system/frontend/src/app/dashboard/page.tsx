'use client';

import Link from 'next/link';

export default function Dashboard() {
  // Sample data for demonstration
  const stats = {
    dailySales: '$2,458.32',
    inventory: '124 items',
    traffic: '38 visitors',
    salesGrowth: '+12.5%',
    topProduct: 'Wireless Earbuds',
    lowStock: '3 items'
  };
  
  // Current time for greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900/90 via-blue-900/80 to-purple-900/90">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-indigo-600/80">
              <svg 
                className="w-6 h-6 text-white" 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
              </svg>
            </div>
            <h1 className="text-xl font-bold text-white">SmartRetail Pulse</h1>
          </div>

          <nav className="flex items-center space-x-4">
            <Link href="/" className="text-white/80 hover:text-white text-sm">Home</Link>
            <Link href="#" className="text-white/80 hover:text-white text-sm">Reports</Link>
            <Link href="#" className="text-white/80 hover:text-white text-sm">Settings</Link>
            <a 
              href="https://localhost/Rpos/Retail-POS-system/public/index.php" 
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-md transition-colors hover-glow"
            >
              Sign In
            </a>
          </nav>
        </div>
      </header>
      
      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Greeting section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">{greeting}, Store Manager</h2>
          <p className="text-white/80">Here's your morning report for {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        
        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl shadow-xl p-6 transition-transform hover:scale-[1.02] duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">Daily Sales</h3>
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <svg className="w-5 h-5 text-blue-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-white mb-2">{stats.dailySales}</p>
            <div className="flex items-center text-sm">
              <span className="text-green-400">{stats.salesGrowth}</span>
              <span className="text-white/60 ml-2">vs yesterday</span>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl shadow-xl p-6 transition-transform hover:scale-[1.02] duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">Inventory Updates</h3>
              <div className="p-2 bg-green-500/20 rounded-lg">
                <svg className="w-5 h-5 text-green-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-white mb-2">{stats.inventory}</p>
            <div className="flex items-center text-sm">
              <span className="text-red-400">{stats.lowStock}</span>
              <span className="text-white/60 ml-2">low stock alert</span>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl shadow-xl p-6 transition-transform hover:scale-[1.02] duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">Customer Traffic</h3>
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <svg className="w-5 h-5 text-purple-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-white mb-2">{stats.traffic}</p>
            <div className="flex items-center text-sm">
              <span className="text-white/60">Top product: </span>
              <span className="text-white ml-2">{stats.topProduct}</span>
            </div>
          </div>
        </div>
        
        {/* Reports section */}
        <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl shadow-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Reports</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center p-3 hover:bg-white/5 rounded-lg transition-colors">
                <div className="p-2 mr-4 bg-indigo-500/20 rounded-lg">
                  <svg className="w-5 h-5 text-indigo-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-medium">Weekly Sales Report #{i}</h3>
                  <p className="text-white/60 text-sm">Generated on {new Date(Date.now() - i * 86400000).toLocaleDateString()}</p>
                </div>
                <button className="ml-auto bg-indigo-600/50 hover:bg-indigo-500/50 text-white text-xs px-3 py-1 rounded-md">
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="bg-black/20 border-t border-white/10 py-4 text-center text-white/60 text-sm">
        © {new Date().getFullYear()} SmartRetail Pulse. All rights reserved.
      </footer>
    </div>
  );
}
