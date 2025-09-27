import Link from 'next/link';
import { ShoppingBag, User, Search } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 glass shadow-sm">
      <div className="container flex h-14 max-w-screen-2xl items-center mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <ShoppingBag className="h-6 w-6 bg-gradient-primary text-transparent bg-clip-text" />
          <span className="font-bold text-lg bg-gradient-primary text-transparent bg-clip-text">SmartRetail Pulse</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm lg:gap-6 flex-1">
          <Link
            href="/#features" // Link to features section on the same page
            className="transition-colors hover:text-primary text-foreground/70 font-medium"
          >
            Features
          </Link>
          <Link
            href="/about" // Example link - create this page later if needed
            className="transition-colors hover:text-secondary text-foreground/70 font-medium"
          >
            About
          </Link>
          <Link
            href="/contact" // Example link - create this page later if needed
            className="transition-colors hover:text-accent text-foreground/70 font-medium"
          >
            Contact
          </Link>
        </nav>

        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-3">
            <button className="p-2 rounded-full hover:bg-gradient-cyan hover:text-white transition-all">
              <Search className="h-5 w-5 text-accent" />
            </button>
            {/* Link the User icon to the PHP login page */}
            <a 
              href="https://localhost/Rpos/Retail-POS-system/public/index.php" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-gradient-primary p-2 rounded-full text-white shadow-md hover:shadow-lg transition-all"
              aria-label="Login / Account"
            >
              <User className="h-5 w-5" />
            </a>
            {/* Add Cart icon if relevant, maybe link to POS? */}
            <button className="p-2 rounded-full hover:bg-gradient-secondary hover:text-white transition-all">
              <ShoppingBag className="h-5 w-5 text-secondary" />
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
