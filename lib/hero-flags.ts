/**
 * Where the hero's flagged points were on its latest frame, in hero-canvas pixels. The hero
 * writes it; the ambient backdrop reads it to drop those points into its stream as the visitor
 * scrolls out of the hero.
 */
export const heroFlags: { x: number; y: number }[] = [];
