import { STEM_QUESTIONS } from './stem';
import { VERBAL_GK_MARITIME_QUESTIONS } from './verbal-gk-maritime';
import type { Question } from '@/types';

export const SEED_QUESTIONS: Question[] = [
  ...STEM_QUESTIONS,
  ...VERBAL_GK_MARITIME_QUESTIONS,
];
