"use client";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

interface LandingHeaderProps {
  onLogin: () => void;
  onGetStarted: () => void;
}

export function LandingHeader({ onLogin, onGetStarted }: LandingHeaderProps) {
  return (
    <header className="bg-background/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground text-sm font-semibold">K</span>
            </div>
            <span className="text-[15px] font-semibold text-foreground tracking-tight">
              Knowva
            </span>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={onLogin} className="ml-2">
              Log in
            </Button>
            <Button size="sm" onClick={onGetStarted} className="bg-primary text-primary-foreground hover:bg-primary/90">
              Get started
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
