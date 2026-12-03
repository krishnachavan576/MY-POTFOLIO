import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PORTFOLIO_OWNER } from '../data/portfolioData';

interface NavbarProps {
  inspectMode: boolean;
  onToggleInspect: () => void;
}

export function Navbar({ inspectMode, onToggleInspect }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Work', href: '#work' },
    { label: 'Shader Lab', href: '#shader-lab' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  const handleNavClick = () => {
    setMobileOpen(false);
    if (inspectMode) {
      onToggleInspect();
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/10 bg-[#050608]/94">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={handleNavClick}
          className="font-display text-lg font-semibold tracking-tight text-[#EEF4FA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] rounded"
        >
          {PORTFOLIO_OWNER.name}
        </a>

        {/* Zone 2: 4 Single-Line Text Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#94A3B8]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleNavClick}
              className="relative py-1 transition-colors duration-150 hover:text-[#EEF4FA] whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#A3FF12] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleInspect}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] ${
              inspectMode
                ? 'bg-[#EEF4FA] text-[#050608] hover:bg-white'
                : 'bg-[#A3FF12] text-[#050608] hover:bg-[#b8ff47]'
            }`}
          >
            {inspectMode ? 'Exit Inspector' : '3D Inspector'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#EEF4FA] hover:bg-white/5 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#080A0E] px-6 py-4">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#94A3B8]">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className="py-2 hover:text-[#EEF4FA] whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
