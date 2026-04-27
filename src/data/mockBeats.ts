import type { Beat } from "../types";

const genres = ["Trap", "Drill", "Lo-Fi", "R&B", "Hip-Hop", "Afrobeats", "Pop", "House"];
const moods = ["Dark", "Chill", "Energetic", "Sad", "Uplifting", "Aggressive", "Dreamy"];
const keys = ["C min", "C# min", "D min", "E min", "F min", "G min", "A min", "B min", "C maj", "G maj", "D maj"];
const licenses = ["mp3", "wav", "exclusive"] as const;
const producers = [
  { name: "FDO", id: "p-fdo" },
  { name: "NightOwl", id: "p-nightowl" },
  { name: "808Mogul", id: "p-808mogul" },
  { name: "Kairo", id: "p-kairo" },
  { name: "Vela", id: "p-vela" },
  { name: "Metro Sound", id: "p-metro" },
];

const titles = [
  "Midnight Drive",
  "Paper Chase",
  "Neon Skyline",
  "Low Tide",
  "Gravity",
  "Lost in Tokyo",
  "Backseat",
  "Villain Arc",
  "Velvet Room",
  "Crown",
  "Afterglow",
  "Ghost Mode",
  "Crimson",
  "Tempo Trap",
  "Indigo",
  "Skyfall",
  "Marble",
  "Static",
  "Nocturne",
  "Odyssey",
];

function swatch(i: number) {
  const palettes = [
    ["#8b5cf6", "#22d3ee"],
    ["#ec4899", "#f59e0b"],
    ["#06b6d4", "#8b5cf6"],
    ["#ef4444", "#f97316"],
    ["#10b981", "#3b82f6"],
    ["#f472b6", "#a78bfa"],
  ];
  const [a, b] = palettes[i % palettes.length];
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><circle cx="200" cy="200" r="80" fill="rgba(0,0,0,0.25)"/><circle cx="200" cy="200" r="20" fill="white"/></svg>`,
  )}`;
}

export const mockBeats: Beat[] = titles.map((t, i) => {
  const producer = producers[i % producers.length];
  return {
    id: `mock-${i + 1}`,
    title: t,
    producer_id: producer.id,
    producer_name: producer.name,
    producer_avatar_url: null,
    artwork_url: swatch(i),
    preview_url: null,
    genre: genres[i % genres.length],
    mood: moods[i % moods.length],
    bpm: 70 + ((i * 7) % 80),
    music_key: keys[i % keys.length],
    duration_seconds: 120 + ((i * 13) % 120),
    price_cents: [2999, 3999, 4999, 9999, 14999][i % 5],
    license: licenses[i % licenses.length],
    tags: [genres[i % genres.length].toLowerCase(), moods[i % moods.length].toLowerCase()],
    plays: 100 + i * 37,
    created_at: new Date(Date.now() - i * 86_400_000).toISOString(),
  };
});
