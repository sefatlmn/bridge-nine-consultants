export function parseCssDuration(value: string, fallback: number): number {
  const match = /^((?:\d+(?:\.\d*)?|\.\d+))(ms|s)$/.exec(value.trim());
  if (!match) return fallback;

  const amount = Number(match[1]);
  const milliseconds = match[2] === 's' ? amount * 1000 : amount;
  return Number.isFinite(milliseconds) ? milliseconds : fallback;
}
