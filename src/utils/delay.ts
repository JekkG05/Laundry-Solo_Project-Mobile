/** Custom async utility: Promise selesai setelah jeda (dalam milidetik). */
export function delay(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(() => resolve(), ms);
  });
}
