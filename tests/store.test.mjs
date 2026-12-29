import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { STORE_FIDGETS } from "../js/store-catalog.js";
import { parseStl } from "../js/stl.js";
import { placeOnBed, unpackStl } from "../js/store-model.js";

const file = (path) => new URL(`../${path}`, import.meta.url);

test("store entries either host a printable model or credit and link the designer", () => {
  const ids = STORE_FIDGETS.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of STORE_FIDGETS) {
    assert.ok(item.timeMinutes <= 30, item.id);
    if (!item.sourceUrl) {
      assert.ok(existsSync(file(item.stlPath)), item.id);
      continue;
    }
    assert.equal(item.stlPath, undefined, item.id);
    assert.ok(item.sourceUrl.startsWith("https://www.printables.com/model/"), item.id);
    assert.ok(item.author && item.license && item.licenseUrl, item.id);
    assert.ok(existsSync(file(item.image)), item.id);
    assert.ok(existsSync(file(item.viewPath)), item.id);
  }
});

test("each designer model unpacks and stands on the bed", async () => {
  for (const item of STORE_FIDGETS.filter((i) => i.viewPath)) {
    const bytes = readFileSync(file(item.viewPath));
    const stl = await unpackStl(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    const { size } = placeOnBed(parseStl(stl));
    assert.ok(size.every((v) => v > 1 && v < 100), `${item.id} ${size}`);
  }
});
