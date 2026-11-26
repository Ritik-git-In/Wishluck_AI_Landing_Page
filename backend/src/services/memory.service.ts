import { db } from '../database/db.ts';
import type { CategoryMemory, LayoutFingerprint, Learning } from '../types/index.ts';

export class MemoryService {
  /**
   * Retrieves past learnings and layout history for category
   */
  getCategoryLearnings(category: string): Learning[] {
    const mem = db.getCategoryMemory(category);
    return mem.learnings || [];
  }

  /**
   * Computes a Layout Fingerprint for a given design configuration
   */
  generateFingerprint(
    sectionOrder: string[],
    heroType: LayoutFingerprint['heroType'],
    colorDominance: LayoutFingerprint['colorDominance'],
    atcPosition: LayoutFingerprint['atcPosition'],
    typographyRhythm: LayoutFingerprint['typographyRhythm'],
    trustBadgePosition: LayoutFingerprint['trustBadgePosition'],
    socialProofStyle: LayoutFingerprint['socialProofStyle']
  ): LayoutFingerprint {
    return {
      sectionOrder,
      heroType,
      colorDominance,
      atcPosition,
      typographyRhythm,
      trustBadgePosition,
      socialProofStyle
    };
  }

  /**
   * Calculates how different a new proposed fingerprint is compared to past category designs
   * Returns a score between 0% (identical) and 100% (completely distinct)
   * 
   * Methodology:
   * 1. Section sequence transition distance (40% weight):
   *    Evaluates bigram transitions between sections. Moving 'social_proof' from position 4 to position 2 alters user journey.
   * 2. Structural attribute divergence (60% weight):
   *    Evaluates heroType (15%), atcPosition (15%), colorDominance (10%), typographyRhythm (10%), socialProofStyle (10%).
   */
  calculateDifferenceScore(candidate: LayoutFingerprint, category: string): { score: number; isDistinct: boolean; details: string } {
    const mem = db.getCategoryMemory(category);
    const past = mem.pastFingerprints;

    if (!past || past.length === 0) {
      // First run for this category: fresh by definition
      return {
        score: 100,
        isDistinct: true,
        details: 'First generation in category: baseline design pattern established.'
      };
    }

    // Compare against the most recent design in this category
    const baseline = past[past.length - 1];
    let distance = 0;

    // 1. Bigram transition distance on sectionOrder (40 points max)
    const getTransitions = (arr: string[]) => {
      const transitions = new Set<string>();
      for (let i = 0; i < arr.length - 1; i++) {
        transitions.add(`${arr[i]}->${arr[i + 1]}`);
      }
      return transitions;
    };

    const t1 = getTransitions(baseline.sectionOrder);
    const t2 = getTransitions(candidate.sectionOrder);
    let intersection = 0;
    t1.forEach(t => { if (t2.has(t)) intersection++; });
    const union = new Set([...Array.from(t1), ...Array.from(t2)]).size;
    const transitionSimilarity = union > 0 ? intersection / union : 1;
    const sectionDistancePoints = (1 - transitionSimilarity) * 40;
    distance += sectionDistancePoints;

    // 2. Structural attribute divergence (60 points max)
    if (candidate.heroType !== baseline.heroType) distance += 15;
    if (candidate.atcPosition !== baseline.atcPosition) distance += 15;
    if (candidate.colorDominance !== baseline.colorDominance) distance += 10;
    if (candidate.typographyRhythm !== baseline.typographyRhythm) distance += 10;
    if (candidate.socialProofStyle !== baseline.socialProofStyle) distance += 10;

    const finalScore = Math.min(100, Math.round(distance));
    const isDistinct = finalScore >= 40; // minimum 40% difference threshold

    const details = isDistinct
      ? `${finalScore}% distinct from past ${category} runs (Altered: ${candidate.heroType !== baseline.heroType ? 'Hero style, ' : ''}${candidate.atcPosition !== baseline.atcPosition ? 'ATC placement, ' : ''}Section flow)`
      : `${finalScore}% difference is below threshold; layout adjusted to maintain variety`;

    return { score: finalScore, isDistinct, details };
  }

  /**
   * Retrieves winning conversion signals and negative feedback patterns
   */
  getFeedbackSignals(category: string) {
    const mem = db.getCategoryMemory(category);
    return {
      winningPatterns: mem.winningPatterns || [],
      rejectedPatterns: mem.rejectedPatterns || []
    };
  }
}

export const memoryService = new MemoryService();
