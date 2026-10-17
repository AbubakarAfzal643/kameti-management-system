import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rupeesToPaisa, formatPkrFromPaisa, addPaisa } from "./money.js";

describe("money", () => {
  it("converts rupees to paisa without floats in storage", () => {
    assert.equal(rupeesToPaisa(5000), 500000);
    assert.equal(rupeesToPaisa(100000), 10000000);
  });

  it("formats PKR as specified", () => {
    assert.equal(formatPkrFromPaisa(10000000), "Rs. 100,000");
    assert.equal(formatPkrFromPaisa(500000), "Rs. 5,000");
  });

  it("adds paisa as integers", () => {
    assert.equal(addPaisa(500000, 500000), 1000000);
  });
});
