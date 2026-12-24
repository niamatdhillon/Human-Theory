/** A hand-cut starburst: uneven spikes from a fixed seed, so the server and
 *  the browser draw the same shape. */
export function burst(spikes: number, inner: number, seed = 7, size = 200) {
  let s = seed;
  const random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = size / 2;
  const points: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const outer = i % 2 === 0;
    const angle = ((i + (random() - 0.5) * 0.5) / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const radius = c * (outer ? 0.72 + random() * 0.28 : inner * (0.88 + random() * 0.2));
    points.push(`${(c + Math.cos(angle) * radius).toFixed(1)},${(c + Math.sin(angle) * radius).toFixed(1)}`);
  }
  return points.join(" ");
}
