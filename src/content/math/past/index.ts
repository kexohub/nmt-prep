import type { PastTask } from '../../../engine/types';
import { NMT2025_1 } from './nmt2025-1';
import { NMT2025_2 } from './nmt2025-2';
import { NMT2024_1 } from './nmt2024-1';
import { NMT2024_2 } from './nmt2024-2';
import { NMT2023_1 } from './nmt2023-1';
import { NMT2023_2 } from './nmt2023-2';
import { NMT2022 } from './nmt2022';

/**
 * Справжні завдання НМТ 2022–2025 з офіційних публікацій УЦОЯО
 * (том II звіту про НМТ; архів «Тестові завдання минулих років», lv.testportal.gov.ua).
 */
export const PAST_TASKS: PastTask[] = [...NMT2025_1, ...NMT2025_2, ...NMT2024_1, ...NMT2024_2, ...NMT2023_1, ...NMT2023_2, ...NMT2022];

export const PAST_SOURCE = 'https://lv.testportal.gov.ua/?page_id=229';

export function pastFor(topicId: string): PastTask[] {
  return PAST_TASKS.filter((t) => t.topic === topicId);
}
