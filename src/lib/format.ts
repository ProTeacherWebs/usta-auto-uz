/**
 * Форматирует сумму в узбекских сумах с пробелом между разрядами.
 * Пример: 280000 -> "280 000 сум"
 */
export function formatUzs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} сум`;
}

/**
 * Приводит номер телефона к узбекистанскому формату "+998 XX XXX XX XX"
 * или возвращает null, если цифр недостаточно / префикс неверный.
 */
export function normalizeUzPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let fullDigits = digits;

  if (digits.length === 9) {
    fullDigits = `998${digits}`;
  } else if (digits.length === 12 && digits.startsWith("998")) {
    fullDigits = digits;
  } else {
    return null;
  }

  if (!/^998\d{9}$/.test(fullDigits)) {
    return null;
  }

  const code = fullDigits.slice(3, 5);
  const part1 = fullDigits.slice(5, 8);
  const part2 = fullDigits.slice(8, 10);
  const part3 = fullDigits.slice(10, 12);
  return `+998 ${code} ${part1} ${part2} ${part3}`;
}

/**
 * Форматирует ввод телефона в реальном времени под маску +998 XX XXX XX XX.
 */
export function formatUzPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  let local = digits;

  if (local.startsWith("998")) {
    local = local.slice(3);
  }
  local = local.slice(0, 9);

  if (local.length === 0) {
    return "+998 ";
  }

  const parts: string[] = ["+998"];
  if (local.length > 0) parts.push(local.slice(0, 2));
  if (local.length > 2) parts.push(local.slice(2, 5));
  if (local.length > 5) parts.push(local.slice(5, 7));
  if (local.length > 7) parts.push(local.slice(7, 9));

  return parts.join(" ");
}

/**
 * Нормализует вопрос для поиска в базе знаний FAQ.
 */
export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
