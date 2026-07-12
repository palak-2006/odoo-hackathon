const EMISSION_FACTOR = 2.68;

export function calcCO2(liters: number): number {
  return parseFloat((liters * EMISSION_FACTOR).toFixed(2));
}
