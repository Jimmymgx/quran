export type GradeTier = 'excellent' | 'very_good' | 'good' | 'retry';

export const GRADE_WEIGHTS = { memorization: 50, tajweed: 25, makharij: 15, commitment: 10 } as const;

export function gradeTier(score: number): GradeTier {
  if (score >= 90) return 'excellent';
  if (score >= 80) return 'very_good';
  if (score >= 70) return 'good';
  return 'retry';
}

export const gradeLabel: Record<GradeTier, string> = {
  excellent: 'ممتاز',
  very_good: 'جيد جداً',
  good: 'جيد',
  retry: 'يحتاج إعادة',
};

/** Percent values (0-100) per criterion -> weighted total out of 100. */
export function weightedScore(p: { memorization: number; tajweed: number; makharij: number; commitment: number }) {
  return Math.round(
    (p.memorization * GRADE_WEIGHTS.memorization + p.tajweed * GRADE_WEIGHTS.tajweed +
      p.makharij * GRADE_WEIGHTS.makharij + p.commitment * GRADE_WEIGHTS.commitment) / 100,
  );
}
