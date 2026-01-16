const TOTAL_PLATES =
  10 ** 6 +
  10 ** 5 * 26 +
  10 ** 4 * 26 ** 2 +
  10 ** 3 * 26 ** 3 +
  10 ** 2 * 26 ** 4 +
  10 ** 1 * 26 ** 5 +
  26 ** 6;

function toLetters(lettersIndex, lettersCount) {
  let letters = "";
  for (let positionFromRight = 0; positionFromRight < lettersCount; positionFromRight += 1) {
    const letterDigit = lettersIndex % 26;
    letters = String.fromCharCode(65 + letterDigit) + letters;
    lettersIndex = (lettersIndex - letterDigit) / 26;
  }
  return letters;
}

function nthPlate(n) {
  if (!Number.isInteger(n) || n < 0 || n >= TOTAL_PLATES) {
    throw new RangeError("n out of range");
  }

  let lettersCount = 0;
  let rangeStartIndex = 0;
  let rangeEndExclusive = 0;
  for (; lettersCount <= 6; lettersCount += 1) {
    const digitsCount = 6 - lettersCount;
    const numericCombinations = digitsCount === 0 ? 1 : 10 ** digitsCount;
    const lettersCombinations = 26 ** lettersCount;
    const rangeSize = numericCombinations * lettersCombinations;

    rangeStartIndex = rangeEndExclusive;
    rangeEndExclusive += rangeSize;
    if (n < rangeEndExclusive) break;
  }

  const digitsCount = 6 - lettersCount;
  const numericCombinations = digitsCount === 0 ? 1 : 10 ** digitsCount;
  const offsetWithinRange = n - rangeStartIndex;
  const numericIndex = offsetWithinRange % numericCombinations;
  const lettersIndex = (offsetWithinRange - numericIndex) / numericCombinations;

  const digitsPart = digitsCount === 0 ? "" : String(numericIndex).padStart(digitsCount, "0");
  const lettersPart = lettersCount === 0 ? "" : toLetters(lettersIndex, lettersCount);
  return digitsPart + lettersPart;
}

module.exports = { nthPlate, TOTAL_PLATES };
