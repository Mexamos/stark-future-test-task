const test = require("node:test");
const assert = require("node:assert/strict");

const { nthPlate, TOTAL_PLATES } = require("./licensePlate");

test("basic and boundaries", () => {
  assert.equal(nthPlate(0), "000000");
  assert.equal(nthPlate(1), "000001");
  assert.equal(nthPlate(999999), "999999");
  assert.equal(nthPlate(1000000), "00000A");
  assert.equal(nthPlate(1000000 + 99999), "99999A");
  assert.equal(nthPlate(1000000 + 100000), "00000B");
  assert.equal(nthPlate(1000000 + 26 * 100000 - 1), "99999Z");
  assert.equal(nthPlate(1000000 + 26 * 100000), "0000AA");
});

test("bigger boundaries", () => {
  const startK2 = 1000000 + 26 * 100000;
  assert.equal(nthPlate(startK2), "0000AA");
  assert.equal(nthPlate(startK2 + 10000 * 26 * 26 - 1), "9999ZZ");
  assert.equal(nthPlate(startK2 + 10000 * 26 * 26), "000AAA");
});

test("last plate", () => {
  assert.equal(nthPlate(TOTAL_PLATES - 1), "ZZZZZZ");
});

test("invalid n", () => {
  assert.throws(() => nthPlate(-1), /out of range/);
  assert.throws(() => nthPlate(TOTAL_PLATES), /out of range/);
});
