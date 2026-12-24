// A luz da maquete conforme a hora. A altura do sol é a de São Paulo no dia, então o fim de tarde
// chega mais cedo em junho do que em dezembro. A direção da luz é ilustrativa. Sem three.

const latitude = (-23.557 * Math.PI) / 180;
const longitude = -46.733;
// O fuso de São Paulo (UTC−3) segue o meridiano de 45° oeste.
const zoneMeridian = -45;

export type Sky = {
  // De 0 (noite) a 1 (dia claro).
  daylight: number;
  // Quanto a luz está alaranjada, de 0 a 1: nascer e pôr do sol.
  warmth: number;
  // De onde vem a luz: x para leste, y para cima, z para o sul.
  direction: { x: number; y: number; z: number };
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (from: number, to: number, value: number) => {
  const k = clamp((value - from) / (to - from));
  return k * k * (3 - 2 * k);
};

function sunPosition(date: string, minutes: number) {
  const [year, month, day] = date.split('-').map(Number);
  const dayOfYear = (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86_400_000;
  const b = (2 * Math.PI * (dayOfYear - 81)) / 364;
  // Diferença entre o relógio de sol e o de pulso, em minutos.
  const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const solarMinutes = minutes + equationOfTime + 4 * (longitude - zoneMeridian);
  const hourAngle = ((solarMinutes - 720) / 4) * (Math.PI / 180);
  const declination = ((23.44 * Math.PI) / 180) * Math.sin(b);
  const altitude = Math.asin(
    Math.sin(latitude) * Math.sin(declination) +
      Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle),
  );
  return { altitude: (altitude * 180) / Math.PI, hourAngle };
}

/** A luz no dia (AAAA-MM-DD) e na hora (minutos desde 0h) de São Paulo. */
export function skyAt(date: string, minutes: number): Sky {
  const { altitude, hourAngle } = sunPosition(date, minutes);
  const daylight = smooth(-7, 9, altitude);
  // À noite, uma luz fraca do alto só para dar para ver os volumes.
  const night = altitude < -6;
  const x = night ? 0.35 : -Math.sin(hourAngle);
  const y = night ? 0.85 : Math.max(0.34, Math.sin((altitude * Math.PI) / 180));
  const length = Math.hypot(x, y, 0.45);
  return {
    daylight,
    warmth: smooth(-8, 0, altitude) * (1 - smooth(3, 15, altitude)),
    direction: { x: x / length, y: y / length, z: 0.45 / length },
  };
}
