import { Guidelines } from './parts';

export function ContentPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Voice and accuracy
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">
          Practical, thoughtful, and careful with cultural claims.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          The guide is educational, not a rulebook for individuals. Keep
          observations useful while making their limits clear.
        </p>
      </section>

      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="font-semibold">Writing guidance</h2>
        <div className="mt-4">
          <Guidelines
            items={[
              {
                kind: 'do',
                text: 'Frame national-culture patterns as tendencies, not rules about any person.',
              },
              {
                kind: 'do',
                text: 'Separate practical advice from claims made by a named framework.',
              },
              {
                kind: 'do',
                text: 'Name the framework and keep its dimensions distinct when describing it.',
              },
              {
                kind: 'do',
                text: 'Use concise, plain language and acknowledge context and individual differences.',
              },
              {
                kind: 'dont',
                text: 'Invent research, references, legal requirements, or evidence that is not in the source material.',
              },
            ]}
          />
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border bg-muted/50 p-5">
          <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Prefer
          </p>
          <p className="mt-3 text-lg font-medium">
            “This framework describes a common tendency; people and workplaces
            vary.”
          </p>
        </article>
        <article className="rounded-xl border bg-muted/50 p-5">
          <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Avoid
          </p>
          <p className="mt-3 text-lg font-medium">
            “Everyone in Austria communicates this way.”
          </p>
        </article>
      </div>
    </div>
  );
}
