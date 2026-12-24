// "A cada 8 a 12 min, das 7h às 20h": se o intervalo vale nesta hora do dia, em minutos. Sem horário
// no texto, vale sempre.
export function frequencyHolds(frequency: string, minutes: number): boolean {
  const hours = /das (\d+)h(\d*) às (\d+)h(\d*)/.exec(frequency);
  if (!hours) return true;
  const [from, fromMinutes, to, toMinutes] = hours.slice(1).map(Number);
  return minutes >= from * 60 + fromMinutes && minutes < to * 60 + toMinutes;
}
