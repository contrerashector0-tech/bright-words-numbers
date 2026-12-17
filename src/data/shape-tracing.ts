export const shapeStrokes: Record<string, string[]> = {
  square: ['M15 35 H85 V105 H15 V35'],
  triangle: ['M50 25 L90 110 H10 L50 25'],
  circle: ['M50 30 A40 40 0 1 1 50 110 A40 40 0 1 1 50 30'],
  rectangle: ['M10 45 H90 V95 H10 V45'],
  heart: ['M50 50 C25 10 0 40 15 65 C25 85 40 100 50 110 C60 100 75 85 85 65 C100 40 75 10 50 50'],
  oval: ['M50 40 A42 30 0 1 1 50 100 A42 30 0 1 1 50 40'],
  star: ['M50 20 L62 52 L95 54 L70 76 L78 110 L50 92 L22 110 L30 76 L5 54 L38 52 L50 20'],
};
