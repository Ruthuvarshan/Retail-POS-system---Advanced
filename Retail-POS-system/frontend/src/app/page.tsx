'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { EnhancedInteractive3DBackground, EnhancedFeatureSection } from '../components/EnhancedInteractive3D';

export default function Home() {
	const [isLoaded, setIsLoaded] = useState(false);

	useEffect(() => {
		// Set loaded after small delay to ensure smooth animation
		const timer = setTimeout(() => {
			setIsLoaded(true);
		}, 100);

		return () => clearTimeout(timer);
	}, []);

	return (
		<>
			{/* Shopping Cart Hero Background Image */}
			<div className="fixed inset-0 -z-20">
				<Image
					src="/new-retail-bg.jpg"
					alt="Shopping Cart on Laptop"
					fill
					priority
					className="object-cover opacity-20"
				/>
				<div className="absolute inset-0 bg-gradient-to-b from-orange-50/80 to-indigo-50/70"></div>
			</div>
			
			{/* Enhanced Interactive 3D Background with blast animations */}
			<EnhancedInteractive3DBackground />

			{/* Main Content */}
			<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-6 min-h-screen flex flex-col">
				{/* Hero Section - Smaller and more compact */}
				<section className="flex flex-col md:flex-row items-center justify-between mb-6 pt-3">
					<motion.div
						className="md:w-1/2 mb-4 md:mb-0 md:pr-6"
						initial={{ opacity: 0, x: -50 }}
						animate={{ opacity: isLoaded ? 1 : 0, x: isLoaded ? 0 : -50 }}
						transition={{ duration: 0.8, ease: 'easeOut' }}
					>
						<h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 animate-blast-in delay-100">
							Smart<span className="bg-gradient-to-r from-amber-500 to-orange-600 text-transparent bg-clip-text">Retail</span> <span className="bg-gradient-secondary text-transparent bg-clip-text">Pulse</span>
						</h1>
						<p
							className="text-base text-gray-700 mb-4 animate-attract delay-300"
							style={{ '--attract-x': '100px', '--attract-y': '0px' } as React.CSSProperties}
						>
							The complete retail POS automation solution that streamlines your operations, increases sales, and provides actionable AI-powered insights.
						</p>
						<div className="flex flex-wrap gap-2">
							<Link
								href="https://localhost/Rpos/Retail-POS-system/public/index.php"
								className="bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:opacity-90 px-4 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all shimmer animate-blast-in delay-500"
							>
								Get Started
							</Link>
							<Link
								href="#features"
								className="glass text-orange-600 border border-orange-200 hover:bg-orange-50 px-4 py-2 rounded-lg font-medium shadow-sm hover:shadow-md transition-all shimmer animate-attract delay-600"
								style={{ '--attract-x': '50px', '--attract-y': '20px' } as React.CSSProperties}
							>
								Explore Features
							</Link>
						</div>
					</motion.div>

					<motion.div
						className="md:w-1/2 relative"
						initial={{ opacity: 0, x: 50 }}
						animate={{ opacity: isLoaded ? 1 : 0, x: isLoaded ? 0 : 50 }}
						transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
						whileHover={{ scale: 1.02 }}
						whileTap={{ scale: 0.98 }}
					>
						<div className="relative w-full h-[200px] md:h-[240px] rounded-xl overflow-hidden shadow-lg animate-blast-in delay-400">
							<Image
								src="/dashboard-preview.svg"
								alt="SmartRetail POS Dashboard"
								fill
								priority
								sizes="(max-width: 768px) 100vw, 50vw"
								className="object-cover"
								style={{ objectFit: 'cover' }}
							/>
							<div className="absolute inset-0 bg-gradient-to-t from-orange-900/30 to-transparent" />
						</div>
					</motion.div>
				</section>

				{/* Features Section with Enhanced 3D Tilt and Blast Effects */}
				<section id="features" className="my-8">
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
						transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
					>
						<h2 className="text-2xl md:text-3xl font-bold text-center mb-6 animate-blast-in delay-700 bg-gradient-accent text-transparent bg-clip-text">
							Powerful POS Features
						</h2>
						<div className="glass p-6 rounded-3xl">
							<EnhancedFeatureSection />
						</div>
					</motion.div>
				</section>

				{/* Testimonials Section */}
				<section className="my-8 relative">
					<div className="absolute inset-0 bg-gradient-to-r from-indigo-50/50 to-purple-50/50 rounded-2xl -z-10" />
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
						transition={{ duration: 0.8, ease: 'easeOut', delay: 0.6 }}
						className="p-6 rounded-2xl"
					>
						<h2
							className="text-2xl md:text-2xl font-bold text-center mb-6 animate-attract delay-800 bg-gradient-emerald text-transparent bg-clip-text"
							style={{ '--attract-x': '0px', '--attract-y': '30px' } as React.CSSProperties}
						>
							Trusted by Retailers
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							{testimonials.map((testimonial, index) => (
								<div
									key={index}
									className={`glass p-4 rounded-xl shadow-md animate-blast-in hover:shadow-lg transition-all`}
									style={{ animationDelay: `${0.9 + index * 0.2}s` }}
								>
									<div className="flex items-center mb-2">
										<div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 animate-float ${
											index === 0 ? 'bg-gradient-primary' : 
											index === 1 ? 'bg-gradient-secondary' : 
											'bg-gradient-cyan'
										}`}>
											<span className="text-white font-bold">{testimonial.name.charAt(0)}</span>
										</div>
										<div>
											<h3 className="font-bold text-gray-900">{testimonial.name}</h3>
											<p className="text-xs text-gray-600">{testimonial.role}</p>
										</div>
									</div>
									<p className="text-sm text-gray-600 italic">"{testimonial.quote}"</p>
								</div>
							))}
						</div>
					</motion.div>
				</section>

				{/* Call to Action Section */}
				<section className="my-8 mb-4">
					<div className="bg-gradient-primary p-6 rounded-2xl text-center shadow-lg">
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 20 }}
							transition={{ duration: 0.8, ease: 'easeOut', delay: 0.8 }}
						>
							<h2 className="text-xl md:text-2xl font-bold text-white mb-3">
								Ready to Transform Your Retail Business?
							</h2>
							<p className="text-white/80 text-sm md:text-base mb-4">
								Get started today with SmartRetail Pulse and experience the difference.
							</p>
							<Link
								href="https://localhost/Rpos/Retail-POS-system/public/index.php"
								className="bg-white text-indigo-600 hover:bg-indigo-50 px-6 py-2.5 rounded-lg font-medium shadow-md hover:shadow-lg transition-all inline-block shimmer"
							>
								Start Your Free Trial
							</Link>
						</motion.div>
					</div>
				</section>
			</div>
		</>
	);
}

// Testimonial data
const testimonials = [
	{
		name: 'Sarah Johnson',
		role: 'Retail Store Owner',
		quote:
			'SmartRetail Pulse has transformed our daily operations. The AI-powered sales predictions have helped us optimize inventory and increase profits by 30%.',
	},
	{
		name: 'Michael Chen',
		role: 'Operations Manager',
		quote:
			'The interface is intuitive and our staff needed minimal training. The real-time inventory tracking has eliminated stockouts completely.',
	},
	{
		name: 'Priya Sharma',
		role: 'Boutique Manager',
		quote:
			'The reporting features give me insights I never had before. I can make data-driven decisions that have significantly improved our bottom line.',
	},
];
