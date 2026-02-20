export function computePercentile(scores: number[], targetScore: number): number {
  if (scores.length === 0) return 50;
  const below = scores.filter((s) => s < targetScore).length;
  const equal = scores.filter((s) => s === targetScore).length;
  return Math.round(((below + equal * 0.5) / scores.length) * 100);
}

export function buildHistogram(scores: number[]): { bins: number[]; counts: number[] } {
  const bins = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const counts = new Array(bins.length - 1).fill(0);

  for (const score of scores) {
    const idx = bins.findIndex((b, i) => score >= b && (i === bins.length - 1 || score < bins[i + 1]));
    if (idx >= 0 && idx < counts.length) counts[idx]++;
  }

  return { bins: bins.slice(0, -1), counts };
}
