import { Guidelines } from './parts';

const PALETTE = [
  { label: 'Cobalt', className: 'bg-primary', use: 'Primary actions' },
  { label: 'Olive', className: 'bg-secondary', use: 'Supporting emphasis' },
  { label: 'Burgundy', className: 'bg-accent', use: 'Editorial accent' },
  { label: 'Terracotta', className: 'bg-chart-4', use: 'Data and detail' },
  { label: 'Muted lilac', className: 'bg-chart-5', use: 'Data and detail' },
] as const;

export function BrandPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-6 rounded-xl border bg-card p-6 text-card-foreground md:grid-cols-[1.1fr_0.9fr] md:p-8">
        <div className="flex flex-col justify-center">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Bold playful editorial
          </p>
          <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Clear ideas,
            <span className="font-serif italic text-accent"> warmer edges.</span>
          </h2>
          <p className="mt-4 max-w-lg text-muted-foreground">
            A confident, human visual language for learning how work and culture
            meet in Austria.
          </p>
        </div>
        <div className="flex min-h-56 flex-col justify-between rounded-lg bg-primary p-6 text-primary-foreground">
          <span className="font-mono text-xs uppercase tracking-[0.16em]">
            Bridge Nine
          </span>
          <p className="max-w-sm font-serif text-3xl italic leading-tight sm:text-4xl">
            Louder than color,
            <br />
            Softer than shadow.
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-6 text-card-foreground">
          <h2 className="font-semibold">Color roles</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cobalt stays recognizable; the moodboard colors bring warmth and
            editorial contrast.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {PALETTE.map((color) => (
              <div key={color.label} className="min-w-0">
                <div
                  className={`h-16 rounded-md ${color.className}`}
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-medium">{color.label}</p>
                <p className="text-xs text-muted-foreground">{color.use}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border bg-card p-6 text-card-foreground">
          <h2 className="font-semibold">Type and composition</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep the main message direct; use the expressive details selectively.
          </p>
          <div className="mt-5 space-y-4">
            <div>
              <p className="font-serif text-3xl italic">Editorial accent</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Playfair Display · editorial accents
              </p>
            </div>
            <div>
              <p className="text-xl font-semibold">Readable sans-serif</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Space Grotesk · display headings
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              DM Sans · body and interface
            </p>
            <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              DM Mono · labels and metadata
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="font-semibold">Visual principles</h2>
        <div className="mt-4">
          <Guidelines
            items={[
              {
                kind: 'do',
                text: 'Use warm paper and inky text as the calm, readable foundation.',
              },
              {
                kind: 'do',
                text: 'Use cobalt for the main action; keep burgundy, olive, terracotta, and lilac as supporting accents.',
              },
              {
                kind: 'do',
                text: 'Pair bold, clear sans-serif hierarchy with a small amount of editorial serif.',
              },
              {
                kind: 'do',
                text: 'Let generous space and simple geometric details add personality without interrupting learning.',
              },
              {
                kind: 'dont',
                text: 'Overuse accent colors, gradients, or decoration that competes with the content.',
              },
            ]}
          />
        </div>
      </section>

      <section className="rounded-xl border border-dashed bg-muted/40 p-6">
        <h2 className="font-semibold">Wordmark</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          No original logo file was included with the references. Use “Bridge
          Nine” as a typographic wordmark until approved brand artwork is
          supplied; do not treat the scaffold favicon as an official mark.
        </p>
        <p className="mt-5 text-2xl font-semibold tracking-tight">Bridge Nine</p>
      </section>
    </div>
  );
}
