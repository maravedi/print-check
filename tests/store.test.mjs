import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { STORE_FIDGETS } from "../js/store-catalog.js";

const file = (path) => new URL(`../${path}`, import.meta.url);

test("store entries either host a model or credit and link the designer", () => {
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
  }
});
