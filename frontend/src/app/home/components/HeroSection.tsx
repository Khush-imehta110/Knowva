"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, FileText } from "lucide-react";

interface HeroSectionProps {
  onGetStarted: () => void;
  onUploadDocument: () => void;
  stats: Array<{
    icon: React.ComponentType<{ className?: string }>;
    value: string;
    label: string;
  }>;
}

export function HeroSection({ onGetStarted, onUploadDocument, stats }: HeroSectionProps) {
  return (
    <section className="px-6 lg:px-8 pt-20 pb-16">
      <div className="max-w-3xl mx-auto text-center">
        <span className="inline-flex items-center text-xs font-medium text-secondary-foreground bg-secondary border border-border px-3 py-1 rounded-full">
          AI knowledge assistant
        </span>

        <h1 className="mt-6 text-4xl sm:text-5xl font-semibold text-foreground leading-[1.15] tracking-tight">
          Ask your documents anything,
          <br />
          get answers you can verify
        </h1>

        <p className="mt-5 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Knowva reads through your team&apos;s files and answers in plain
          language, with a citation back to the exact source every time.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={onGetStarted} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 px-6">
            Start asking
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button onClick={onUploadDocument} variant="outline" size="lg" className="px-6">
            Upload a document
          </Button>
        </div>
      </div>

      {/* Product mock */}
      <div className="max-w-3xl mx-auto mt-14">
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border bg-muted/50">
            <span className="w-2.5 h-2.5 rounded-full bg-border" />
            <span className="w-2.5 h-2.5 rounded-full bg-border" />
            <span className="w-2.5 h-2.5 rounded-full bg-border" />
          </div>
          <div className="p-6 sm:p-8 text-left">
            <p className="text-sm text-muted-foreground">You asked</p>
            <p className="mt-1 text-base sm:text-lg text-foreground">
              What&apos;s our policy on client data retention?
            </p>

            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-sm text-muted-foreground">Knowva answered</p>
              <p className="mt-2 text-foreground leading-relaxed">
                Client data is retained for 24 months after contract end,
                then automatically archived.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-secondary-foreground bg-secondary border border-border px-2.5 py-1 rounded-full">
                <FileText className="w-3 h-3" />
                data-retention-policy.pdf · p.4
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-3xl mx-auto mt-14 grid grid-cols-2 sm:grid-cols-4 divide-x divide-border border-y border-border py-6">
        {stats.map((stat, index) => (
          <div key={index} className="text-center px-2">
            <div className="text-2xl font-semibold text-foreground">{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
