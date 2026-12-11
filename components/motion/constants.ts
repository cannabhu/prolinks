// Values come from context/ui-context.md → Motion. Primitives import these and never inline numbers.
export const EASE = [0.22, 1, 0.36, 1] as const;

export const DURATION = { reveal: 0.8, image: 1, hover: 0.25 } as const;

export const STAGGER = 0.08;
