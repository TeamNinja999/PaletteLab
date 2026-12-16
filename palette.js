"use strict";

// Use a perceptual space so equal distances better match visible differences.
function oklab(rgb) {
  const [r, g, b] = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const l = Math.cbrt(.41222147 * r + .53633254 * g + .05144599 * b);
  const m = Math.cbrt(.2119035 * r + .68069955 * g + .10739696 * b);
  const s = Math.cbrt(.08830246 * r + .28171884 * g + .6299787 * b);
  return [
    .21045426 * l + .79361779 * m - .00407205 * s,
    1.9779985 * l - 2.4285922 * m + .4505937 * s,
    .02590404 * l + .78277177 * m - .80867577 * s
  ];
}

function distance(a, b) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}

// Choose one pixel per interval with seeded jitter to avoid repeating patterns.
function histogram(pixels) {
  const bins = new Map();
  const step = Math.max(1, pixels.length / 4 / 50000);
  let seed = 91;
  for (let start = 0; start < pixels.length / 4; start += step) {
    seed = seed * 16807 % 2147483647;
    const i = 4 * Math.floor(start + step * seed / 2147483647);
    if (!pixels[i + 3]) continue;
    const rgb = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const key = (rgb[0] >> 3) * 1024 + (rgb[1] >> 3) * 32 + (rgb[2] >> 3);
    if (!bins.has(key)) bins.set(key, { rgb, lab: oklab(rgb), weight: 0 });
    bins.get(key).weight += pixels[i + 3] / 255;
  }
  return [...bins.values()].sort((a, b) => b.weight - a.weight);
}

// Seed weighted k-means with the most common color, then favor distinct groups.
function extract(points, count) {
  if (!points.length) return [];
  const centers = [points[0].lab];
  const nearest = new Float64Array(points.length).fill(Infinity);
  while (centers.length < count) {
    let winner, best = 0;
    points.forEach((point, i) => {
      nearest[i] = Math.min(nearest[i], distance(point.lab, centers.at(-1)));
      const score = nearest[i] * Math.sqrt(point.weight);
      if (nearest[i] > .0009 && score > best) {
        best = score;
        winner = point;
      }
    });
    if (!winner) break;
    centers.push(winner.lab);
  }

  const closest = lab => {
    let index = 0;
    for (let j = 1; j < centers.length; j++) {
      if (distance(lab, centers[j]) < distance(lab, centers[index])) index = j;
    }
    return index;
  };
  for (let pass = 0; pass < 8; pass++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (const point of points) {
      const sum = sums[closest(point.lab)];
      for (let k = 0; k < 3; k++) sum[k] += point.lab[k] * point.weight;
      sum[3] += point.weight;
    }
    sums.forEach((sum, i) => {
      if (sum[3]) centers[i] = sum.slice(0, 3).map(value => value / sum[3]);
    });
  }
  // Return a sampled pixel near each center, never a fabricated average.
  const matches = centers.map(() => ({ cost: Infinity, weight: 0 }));
  for (const point of points) {
    const index = closest(point.lab);
    const match = matches[index];
    match.weight += point.weight;
    const cost = distance(point.lab, centers[index]);
    if (cost < match.cost) Object.assign(match, { cost, rgb: point.rgb });
  }
  return matches.filter(m => m.rgb).sort((a, b) => b.weight - a.weight).map(m => m.rgb);
}

function hsl(rgb) {
  const [r, g, b] = rgb.map(v => v / 255);
  const high = Math.max(r, g, b), low = Math.min(r, g, b);
  const d = high - low, light = (high + low) / 2;
  if (!d) return [0, 0, light * 100];
  const hue = high === r ? (g - b) / d : high === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(hue * 60 + 360) % 360, 100 * d / (1 - Math.abs(2 * light - 1)), light * 100];
}

function fromHsl(h, s, l) {
  const a = s / 100 * Math.min(l, 100 - l);
  return [0, 8, 4].map(n => {
    const k = (n + (h + 360) / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) / 100);
  });
}

function harmony(base, count, mode) {
  const [h, s, l] = hsl(base);
  const colors = [base];
  const pivot = Math.min(70, Math.max(30, l));
  for (let i = 1; i < count; i++) {
    const offset = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
    const hue = mode === "analogous" ? h + 14 * offset : h + 180 * (i % 2);
    const shift = mode === "analogous" ? offset : [0, 0, -1, 1, 1, -1, -2, 2][i];
    const light = pivot + shift * (mode === "analogous" ? 6 : 13);
    colors.push(fromHsl(hue, Math.max(s, 35), light));
  }
  return colors;
}

function formatColor(rgb, format) {
  if (format === "RGB") return "rgb(" + rgb.join(", ") + ")";
  if (format === "HSL") {
    const [h, s, l] = hsl(rgb).map(v => +v.toFixed(1));
    return "hsl(" + h % 360 + ", " + s + "%, " + l + "%)";
  }
  return "#" + rgb.map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function cssVariables(values) {
  return ":root {\n" + values.map((value, i) => "  --color-" + (i + 1) + ": " + value + ";").join("\n") + "\n}\n";
}

if (typeof module !== "undefined") module.exports = { histogram, extract, harmony, formatColor, cssVariables, oklab, hsl, fromHsl };
