// Match the currently supported public checkout catalog; unsupported benefits require staff.
export function isSelfServicePlan(p) {
 return Boolean(p && p.type === 'INDIVIDUAL' && p.maxMembers === 1 &&
 !p.commitmentMonths && Number.isSafeInteger(p.priceCents) && p.priceCents > 0 &&
 !p.privateLessonMinutesPerPeriod && !p.studioMinutesPerWeek &&
 !(p.unlimitedClasses && (p.classesPerPeriod > 0 || p.classesPerWeek > 0)) &&
 (p.unlimitedClasses || p.classesPerPeriod > 0 || p.classesPerWeek > 0) &&
 Array.isArray(p.benefits) && !p.benefits.some(b => typeof b !== 'string' || /selected days|social|private|rental/i.test(b)));
}
