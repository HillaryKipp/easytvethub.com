import type { EnrichedCourse } from './types';

/**
 * Client components serialize every prop into the prerendered page payload.
 * Strip a course down to what listing UIs need (id, name, path, level, unit COUNT)
 * so the payload doesn't contain every unit/resource/module in the programme.
 */
export function slimCourse(c: EnrichedCourse): EnrichedCourse {
  const stub = { intro: null, description: null, faq: [] };
  return {
    ...c,
    ...stub,
    units: new Array(c.units.length).fill({}),
    modules: [],
    programme: { ...c.programme, ...stub },
    department: { ...c.department, ...stub },
  } as unknown as EnrichedCourse;
}
