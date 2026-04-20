import Fuse from "fuse.js";

export const resolveStation = (query: string, stations: { name: string; code: string }[]) => {
  if (!query) return "";
  
  // If query already contains exactly "Name (CODE)", extract the code
  const match = query.match(/\(([^)]+)\)/);
  if (match) {
    const code = match[1].toUpperCase();
    const name = query.split(" (")[0];
    return `${name} (${code})`;
  }

  const fuse = new Fuse(stations, {
    keys: ["name", "code"],
    threshold: 0.4
  });

  const results = fuse.search(query);
  if (results.length > 0) {
    const best = results[0].item;
    return `${best.name} (${best.code.toUpperCase()})`;
  }
  
  return query; // Fallback to original
};

export const extractStationCode = (str: string) => {
  if (!str) return "";
  const match = str.match(/\(([^)]+)\)/);
  return match ? match[1].toUpperCase() : str.toUpperCase();
};
