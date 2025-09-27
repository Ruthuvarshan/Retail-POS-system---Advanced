export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-3 md:px-8 md:py-0 border-t border-border/40 glass">
      <div className="container flex flex-col items-center justify-between gap-2 md:h-16 md:flex-row mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-balance text-center text-xs leading-loose bg-gradient-primary text-transparent bg-clip-text font-semibold md:text-left">
          © {currentYear} SmartRetail Pulse
        </p>
        <div className="flex items-center gap-4">
          <a href="#" className="text-xs hover:text-primary transition-colors">
            Twitter
          </a>
          <a href="#" className="text-xs hover:text-secondary transition-colors">
            Facebook
          </a>
          <a href="#" className="text-xs hover:text-accent transition-colors">
            Instagram
          </a>
        </div>
        <p className="text-balance text-center text-xs leading-loose bg-gradient-secondary text-transparent bg-clip-text font-semibold md:text-right">
          Built with Next.js
        </p>
      </div>
    </footer>
  );
}
