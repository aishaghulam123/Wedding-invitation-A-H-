export interface ChapterConfig {
  id: string;
  index: number;
  label: string;
  shortLabel: string;
  t: number; // Normalized position along the continuous 3D camera spline [0..1]
}

export interface ProcessionEvent {
  time: string;
  title: string;
  subtitle: string;
  t: number; // Spline position near this milestone arch
  z: number;
}

export const WEDDING_CONFIG = {
  brideFirst: 'Aisha',
  brideFull: 'Aisha',
  brideParents: 'The families of Aisha & Huzaifa',
  groomFirst: 'Huzaifa',
  groomFull: 'Huzaifa',
  groomParents: '',
  dateDisplay: 'Friday · 1 January 2027',
  timeDisplay: '9:00 PM',
  eventIsoStart: '2027-01-01T20:00:00+05:00',
  eventIsoEnd: '2027-01-02T00:00:00+05:00',
  venueName: 'Deewan Mansion Marquee',
  venueAddress: 'Kashmir Rd, Block 2 P.E.C.H.S., Karachi,',
  mapsUrl: 'https://www.google.com/maps/place/Deewan+Mansion+Marquee/@24.8770219,67.052022,17z/data=!3m1!4b1!4m6!3m5!1s0x3eb33f54d4efe695:0x41c052ade30435d6!8m2!3d24.8770219!4d67.052022!16s%2Fg%2F11s669195s?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
} as const;

export const CHAPTERS: ChapterConfig[] = [
  { id: 'entrance', index: 0, label: 'Entrance', shortLabel: 'Entrance', t: 0.0 },
  { id: 'couple', index: 1, label: 'Blessings', shortLabel: 'Blessings', t: 0.24 },
  { id: 'venue', index: 2, label: 'Venue and date', shortLabel: 'Venue and date', t: 0.52 },
  { id: 'countdown', index: 3, label: 'Countdown', shortLabel: 'Countdown', t: 0.68 },
  { id: 'procession', index: 4, label: 'Schedule', shortLabel: 'Schedule', t: 0.83 },
  { id: 'ending', index: 5, label: 'Farewell', shortLabel: 'Farewell', t: 1.0 },
];

export const PROCESSION_EVENTS: ProcessionEvent[] = [
  {
    time: '9:00 PM',
    title: 'Guests Arrive',
    subtitle: 'Rosewater welcome & lantern reception',
    t: 0.74,
    z: -60,
  },
  {
    time: '10:00 PM',
    title: 'Baraat Arrives',
    subtitle: 'Dhol beats, sparklers & grand entry',
    t: 0.78,
    z: -65,
  },
  {
    time: '10:30 PM',
    title: 'Dinner',
    subtitle: 'Royal banquet beneath the marquee',
    t: 0.82,
    z: -70,
  },
  {
    time: '12:00 PM',
    title: 'Rukhsati',
    subtitle: 'Duas, blessings & warm farewell',
    t: 0.86,
    z: -75,
  },
];

export type JootaHintType = 'idle' | 'warm' | 'hot' | 'found';

export interface JootaGameState {
  found: boolean;
  attempts: number;
  hint: string;
  hintType: JootaHintType;
}

export interface RsvpSubmission {
  side: 'baraat' | 'gharati';
  vibe: 'petals' | 'dance' | 'duas';
  guests: number;
  duaNote: string;
  attending: boolean;
}

// Invitation banane wale ki details: yahan apni likhein
export const CREDITS = {
  name: 'Digital Invites by Mili',
  whatsapp: 'https://api.whatsapp.com/message/N24AWOP5IQURG1?autoload=1&app_absent=0', // country code ke saath, + aur space ke baghair
  instagram: 'digital_invites_bymili', // @ ke baghair
};
