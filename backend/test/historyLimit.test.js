const test = require("node:test");
const assert = require("node:assert/strict");
const { historyLimit } = require("../src/utils/historyLimit");
test("history limits default, bound and reject malformed query values", () => {
  assert.equal(historyLimit(undefined), 100);
  for (const value of ["1", "1000", "010"]) assert.equal(historyLimit(value), Number(value));
  for (const value of ["", "0", "-1", "1.5", "10junk", "1001", "Infinity", [], {}, "9".repeat(100)]) {
    assert.equal(historyLimit(value), null);
  }
});
