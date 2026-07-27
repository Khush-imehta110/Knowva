"use client";

interface Feature {
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

interface FeaturesSectionProps {
  features: Feature[];
}

export function FeaturesSection({ features }: FeaturesSectionProps) {
  return (
    <section className="py-20 px-6 lg:px-8 bg-secondary/40 border-t border-border">
      <div className="max-w-3xl mx-auto text-center mb-14">
        <h2 className="text-3xl font-semibold text-foreground tracking-tight">
          What&apos;s actually different
        </h2>
        <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
          Most search tools point you at a document. Knowva reads it for you and shows its work.
        </p>
      </div>

      <div className="max-w-4xl mx-auto grid sm:grid-cols-2 gap-5">
        {features.map((feature, index) => (
          <div
            key={index}
            className="bg-card border border-border rounded-xl p-6"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <feature.icon className="w-4.5 h-4.5 text-primary" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-card-foreground">
              {feature.title}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
