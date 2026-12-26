/**
 * Card field geometry — percentage coordinates (0–100) shared by the
 * template editor and the public generator. Pure and unit-tested.
 */

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export interface FieldGeometry {
  x_position: number;
  y_position: number;
  width: number;
  height: number;
  font_size: number;
}

/** Clamp a field fully inside the card, with sane defaults for bad rows. */
export function normalizeGeometry(input: Partial<FieldGeometry>): FieldGeometry {
  const width = clamp(Number.isFinite(input.width) ? (input.width as number) : 20, 1, 100);
  const height = clamp(Number.isFinite(input.height) ? (input.height as number) : 5, 1, 100);
  return {
    width,
    height,
    x_position: clamp(Number.isFinite(input.x_position) ? (input.x_position as number) : 0, 0, 100 - width),
    y_position: clamp(Number.isFinite(input.y_position) ? (input.y_position as number) : 0, 0, 100 - height),
    font_size: clamp(
      Number.isFinite(input.font_size) && (input.font_size as number) > 0
        ? (input.font_size as number)
        : 16,
      8,
      120,
    ),
  };
}

/** Legacy rows stored pixels against an assumed 800×600 canvas. */
export const isLegacyGeometry = (input: Partial<FieldGeometry>): boolean =>
  (input.x_position ?? 0) > 100 ||
  (input.y_position ?? 0) > 100 ||
  (input.width ?? 0) > 100 ||
  (input.height ?? 0) > 100;

export function legacyToPercent(input: Partial<FieldGeometry>): FieldGeometry {
  return normalizeGeometry({
    x_position: Math.min(90, ((input.x_position ?? 0) / 800) * 100),
    y_position: Math.min(90, ((input.y_position ?? 0) / 600) * 100),
    width: Math.max(5, Math.min(50, ((input.width ?? 0) / 800) * 100)),
    height: Math.max(5, Math.min(50, ((input.height ?? 0) / 600) * 100)),
    font_size: input.font_size,
  });
}

/** Snap to a grid step when enabled (editor drag/resize). */
export const snap = (value: number, gridSize: number, enabled: boolean): number =>
  enabled ? Math.round(value / gridSize) * gridSize : value;
