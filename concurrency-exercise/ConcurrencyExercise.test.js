const test = require("node:test");
const assert = require("node:assert/strict");

const { fetchUrlsWithConcurrency } = require("./ConcurrencyExercise");

function nextTick() {
  return new Promise((resolve) => setImmediate(resolve));
}

test("does not exceed max concurrency and starts new fetches ASAP", async () => {
  const urls = ["url1", "url2", "url3", "url4", "url5"];
  const maxConcurrency = 2;

  let currentRequestsNumber = 0;
  let maxObserved = 0;
  const calls = [];
  const releases = [];

  const fakeFetch = (url) => {
    calls.push(url);
    currentRequestsNumber += 1;
    maxObserved = Math.max(maxObserved, currentRequestsNumber);

    return new Promise((resolve) => {
      releases.push(() => {
        currentRequestsNumber -= 1;
        resolve(`response:${url}`);
      });
    });
  };

  const originalFetch = globalThis.fetch;
  globalThis.fetch = fakeFetch;
  try {
    const promise = fetchUrlsWithConcurrency(urls, maxConcurrency);

    await nextTick();
    assert.equal(calls.length, maxConcurrency);
    assert.equal(maxObserved, maxConcurrency);

    releases.shift()();
    await nextTick();
    assert.equal(calls.length, 3);
    assert.equal(maxObserved, maxConcurrency);

    while (calls.length < urls.length) {
      assert.ok(releases.length > 0, "expected at least one in-flight request");
      releases.shift()();
      await nextTick();
      assert.ok(maxObserved <= maxConcurrency);
    }

    while (releases.length) releases.shift()();

    const results = await promise;
    assert.deepEqual(results, ["response:url1", "response:url2", "response:url3", "response:url4", "response:url5"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("validates maxConcurrency", async () => {
  await assert.rejects(() => fetchUrlsWithConcurrency(["url1"], 0), /maxConcurrency must be a positive integer/);
});
