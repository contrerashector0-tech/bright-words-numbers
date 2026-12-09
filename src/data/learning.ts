export const WORDS = [
  'a', 'am', 'an', 'and', 'are', 'at', 'be', 'big', 'by', 'can', 'did',
  'do', 'go', 'good', 'got', 'had', 'has', 'he', 'here', 'his', 'I', 'in',
  'is', 'it', 'lot', 'man', 'me', 'my', 'no', 'not', 'of', 'on', 'put',
  'ran', 'see', 'she', 'sits', 'ten', 'the', 'to', 'very', 'was', 'with', 'you',
] as const;

export const NUMBERS = Array.from({ length: 100 }, (_, index) => index + 1);

export function randomIndex(length: number, currentIndex = -1): number {
  if (length <= 1) return 0;
  if (currentIndex < 0 || currentIndex >= length) {
    return Math.floor(Math.random() * length);
  }

  const offset = Math.floor(Math.random() * (length - 1)) + 1;
  return (currentIndex + offset) % length;
}

export const DIGIT_NAMES: Record<string, string> = {
  '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four',
  '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine',
};

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
  'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
  'sixteen', 'seventeen', 'eighteen', 'nineteen',
] as const;

const TENS = [
  '', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy',
  'eighty', 'ninety',
] as const;

export function numberName(value: number): string {
  if (value === 100) return 'one hundred';
  if (value < 20) return ONES[value];

  const tens = Math.floor(value / 10);
  const ones = value % 10;
  return ones === 0 ? TENS[tens] : `${TENS[tens]}-${ONES[ones]}`;
}
