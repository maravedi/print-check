// Loads a gzipped STL for the store's download and 3D view.
import { parseStl } from "./stl.js";

export async function unpackStl(buffer) {
  const head = new Uint8Array(buffer, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return buffer; // already unpacked by the server
  const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}

export function placeOnBed(pos) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) {
    const k = i % 3;
    if (pos[i] < min[k]) min[k] = pos[i];
    if (pos[i] > max[k]) max[k] = pos[i];
  }
  const shift = [-(min[0] + max[0]) / 2, -(min[1] + max[1]) / 2, -min[2]];
  for (let i = 0; i < pos.length; i++) pos[i] += shift[i % 3];
  return { pos, size: max.map((v, k) => v - min[k]) };
}

export async function fetchStl(path) {
  const resp = await fetch(path);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return unpackStl(await resp.arrayBuffer());
}

export async function loadStoreModel(path) {
  return placeOnBed(parseStl(await fetchStl(path)));
}
