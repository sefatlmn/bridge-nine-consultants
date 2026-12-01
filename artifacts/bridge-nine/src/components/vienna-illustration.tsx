// Geometric Vienna scene: far quay skyline, one cobalt arch bridge, river.
// Hierarchy: deck (ink, 4) carries the scene; the cobalt arch (8) is the single
// accent and stays strictly below the deck; spandrel posts (ink, 2) tie them.
const POSTS: Array<[number, number]> = [
  [132, 312], [177, 292], [223, 283], [270, 279], [317, 283], [363, 292], [408, 312],
];

export function ViennaIllustration() {
  return (
    <svg
      viewBox="0 0 540 410"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      role="img"
      aria-labelledby="vienna-title vienna-desc"
    >
      <title id="vienna-title">Vienna skyline behind an arch bridge</title>
      <desc id="vienna-desc">
        A geometric drawing of Vienna rooftops, a cathedral spire and a domed church along the far bank of a river,
        crossed in the foreground by a single blue arch bridge.
      </desc>

      {/* Sun */}
      <circle className="fill-secondary" cx="84" cy="92" r="18" />
      <path className="stroke-foreground" d="M84 62v-9m0 78v-9M54 92h-9m78 0h-9" strokeWidth="2" />

      {/* Skyline, every building standing on the quay line y=250 */}
      <path className="fill-chart-4 stroke-foreground" d="M60 250v-58h50v58" strokeWidth="3" strokeLinejoin="round" />
      <path className="stroke-foreground" d="M72 208h10m6 0h10M72 226h10m6 0h10" strokeWidth="2" />

      <path className="fill-card stroke-foreground" d="M140 250v-96h40v96" strokeWidth="3" strokeLinejoin="round" />
      <path className="fill-card stroke-foreground" d="M140 154l20-62 20 62z" strokeWidth="3" strokeLinejoin="round" />
      <path className="stroke-foreground" d="M160 92V74M152 180h16M152 204h16" strokeWidth="2" />
      <circle className="fill-chart-4" cx="160" cy="70" r="5" />

      <path className="fill-secondary stroke-foreground" d="M210 250v-66h104v66" strokeWidth="3" strokeLinejoin="round" />
      <path className="fill-card stroke-foreground" d="M232 184a30 30 0 0 1 60 0z" strokeWidth="3" strokeLinejoin="round" />
      <path className="stroke-foreground" d="M262 154v-16M228 206v26m34-26v26m34-26v26" strokeWidth="2" />
      <circle className="fill-chart-4" cx="262" cy="134" r="5" />

      <path className="fill-chart-4 stroke-foreground" d="M344 250v-74l26-20 26 20v74" strokeWidth="3" strokeLinejoin="round" />
      <path className="stroke-foreground" d="M358 196h24M358 218h24" strokeWidth="2" />

      <path className="fill-card stroke-foreground" d="M414 250v-48h64v48" strokeWidth="3" strokeLinejoin="round" />
      <path className="stroke-foreground" d="M428 218h12m10 0h12" strokeWidth="2" />

      {/* Far quay */}
      <path className="stroke-foreground" d="M40 250h460" strokeWidth="3" strokeLinecap="round" />

      {/* Bridge: abutments, arch, posts, deck */}
      <path className="fill-card stroke-foreground" d="M96 340v-70h20v70m308 0v-70h20v70" strokeWidth="2" strokeLinejoin="round" />
      <path className="stroke-primary" d="M110 332C170 262 370 262 430 332" strokeWidth="8" strokeLinecap="round" />
      <path
        className="stroke-foreground"
        d={POSTS.map(([x, y]) => `M${x} 270V${y}`).join("")}
        strokeWidth="2"
      />
      <path className="stroke-foreground" d="M60 270h420" strokeWidth="4" strokeLinecap="round" />

      {/* Water */}
      <path className="stroke-foreground" d="M40 340h460" strokeWidth="3" strokeLinecap="round" />
      <path className="stroke-border" d="M70 362h120m160 0h120M150 378h80m80 0h80" strokeWidth="2" strokeDasharray="7 8" />

      <text className="fill-muted-foreground font-mono" x="54" y="402" fontSize="12" letterSpacing="2">VIENNA / FIRST WEEK</text>
    </svg>
  );
}
