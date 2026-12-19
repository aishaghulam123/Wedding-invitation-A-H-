import { WEDDING_CONFIG } from '../types/invitation';

/**
 * Generates and triggers a clean .ics calendar download for the Baraat event.
 */
export function downloadWeddingIcs(): void {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Aisha and Huzaifa//Baraat 3D Invitation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:aisha-huzaifa-baraat-2027@baraat.invite',
    'DTSTAMP:20271201T120000Z',
    'DTSTART:20271226T150000Z',
    'DTEND:20271226T190000Z',
    `SUMMARY:Baraat of ${WEDDING_CONFIG.brideFirst} & ${WEDDING_CONFIG.groomFirst}`,
    `LOCATION:${WEDDING_CONFIG.venueName}, ${WEDDING_CONFIG.venueAddress}`,
    `DESCRIPTION:With the blessings of Allah, ${WEDDING_CONFIG.brideParents} invite you to the Baraat of ${WEDDING_CONFIG.brideFull} with ${WEDDING_CONFIG.groomFull}.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Aisha-Huzaifa-Baraat-2027.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
