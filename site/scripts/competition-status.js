// Calendar dates are local to the Federation, never to the visitor's timezone.
const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Krasnoyarsk',year:'numeric',month:'2-digit',day:'2-digit'});
export const competitionDay = (now = new Date()) => dayFormat.format(now);
export const competitionStatusLabels = Object.freeze({upcoming:'Предстоящие',ongoing:'Идут',completed:'Пройденные',undated:'Даты уточняются'});
const validDay = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d+'T00:00:00Z')) && new Date(d+'T00:00:00Z').toISOString().slice(0,10) === d;
export function competitionStatus(startDate,endDate,today=competitionDay()) {
 if (!validDay(startDate)||!validDay(endDate)||endDate<startDate) return 'undated';
 if (today<startDate) return 'upcoming';
 if (today<=endDate) return 'ongoing';
 return 'completed';
}
