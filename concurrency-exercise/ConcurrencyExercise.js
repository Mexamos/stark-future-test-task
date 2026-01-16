async function fetchUrlsWithConcurrency(urls, maxConcurrency) {
  if (!Array.isArray(urls)) {
    throw new TypeError("urls must be an array");
  }
  if (!Number.isInteger(maxConcurrency) || maxConcurrency <= 0) {
    throw new TypeError("maxConcurrency must be a positive integer");
  }
  if (typeof fetch !== "function") {
    throw new TypeError("fetch is not available in this runtime");
  }

  if (urls.length === 0) return [];

  const results = new Array(urls.length);
  let nextUrlIndex = 0;
  let currentRequestsNumber = 0;
  let completedRequestsNumber = 0;
  let isFinished = false;

  let resolveAll;
  let rejectAll;

  const allDone = new Promise((resolve, reject) => {
    resolveAll = resolve;
    rejectAll = reject;
  });

  const startNext = () => {
    while (!isFinished && currentRequestsNumber < maxConcurrency && nextUrlIndex < urls.length) {
      const i = nextUrlIndex++;
      const url = urls[i];
      currentRequestsNumber += 1;

      Promise.resolve()
        .then(() => fetch(url))
        .then((response) => {
          if (isFinished) return;
          results[i] = response;
          currentRequestsNumber -= 1;
          completedRequestsNumber += 1;
          if (completedRequestsNumber === urls.length) {
            isFinished = true;
            resolveAll(results);
            return;
          }
          startNext();
        })
        .catch((err) => {
          if (isFinished) return;
          isFinished = true;
          rejectAll(err);
        });
    }
  };

  startNext();
  return allDone;
}

module.exports = { fetchUrlsWithConcurrency };
