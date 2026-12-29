// Loads a gzipped STL for the store's 3D view and stands it on the middle of the bed.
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

export async function loadStoreModel(path) {
  const resp = await fetch(path);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return placeOnBed(parseStl(await unpackStl(await resp.arrayBuffer())));
}
