/**
 * Null-safe section skeleton — copy per section, then wire it into the page.
 *
 * Contract:
 * - pure function of props (no data fetching here; that lives in a hook/loader);
 * - returns `null` when the config it needs is empty;
 * - styles only through design tokens (no hardcoded color/font/radius);
 * - one semantic heading, sized by the page's heading order.
 */

export interface Feature {
  title: string;
  description: string;
}

export interface FeaturesSectionProps {
  /** Optional heading; the section renders nothing without content. */
  heading?: string;
  intro?: string;
  items?: Feature[];
}

export function FeaturesSection({ heading, intro, items }: FeaturesSectionProps) {
  // Empty config → render nothing rather than an empty shell.
  if (!items || items.length === 0) return null;

  return (
    <section id="features" className="mx-auto w-full max-w-6xl px-4 py-16">
      {heading ? (
        <h2 className="text-ink font-serif text-3xl font-medium tracking-tight sm:text-4xl">
          {heading}
        </h2>
      ) : null}
      {intro ? <p className="text-ink-soft mt-3 max-w-2xl">{intro}</p> : null}

      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.title}
            className="bg-surface-raised rounded-card shadow-card border-line border p-6"
          >
            <h3 className="text-ink font-sans text-lg font-semibold">{item.title}</h3>
            <p className="text-ink-soft mt-2 text-sm leading-relaxed">{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
