import { Guidelines } from './parts';

export function MotionPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Motion principles
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">
          Motion should support the lesson, not compete with it.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Use movement sparingly to clarify a state change or guide attention.
          Keep the reading experience calm and predictable.
        </p>
      </section>

      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="font-semibold">Interaction guidance</h2>
        <div className="mt-4">
          <Guidelines
            items={[
              {
                kind: 'do',
                text: 'Respect the user’s reduced-motion preference and provide a calm static experience.',
              },
              {
                kind: 'do',
                text: 'Use short transitions only when they help explain navigation or feedback.',
              },
              {
                kind: 'dont',
                text: 'Use timers, intrusive sound, or punitive animation in learning activities.',
              },
              {
                kind: 'dont',
                text: 'Animate decorative elements in a way that distracts from reading.',
              },
            ]}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/50 p-5">
        <span className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
          Focused state
        </span>
        <span className="text-sm text-muted-foreground">
          Keep state changes clear even when motion is disabled.
        </span>
      </div>
    </div>
  );
}
