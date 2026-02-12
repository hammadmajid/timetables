// Type definitions
export interface Subject {
  name: string;
  code: string;
}

export interface TimeSlot {
  subj: string;
  day: string;
  start: string;
  end: string;
  note?: string;
}

export interface NormalizedSlot extends TimeSlot {
  section: string;
  startMin: number;
  endMin: number;
}

export interface ConflictPair {
	slot1: NormalizedSlot;
	slot2: NormalizedSlot;
}

export interface Variation {
	selection: Record<string, string>;
	allSlots: NormalizedSlot[];
	daysPerWeek: number;
	uniqueDays: string[];
}

// Subject definitions
export const SUBJECTS: Record<string, Subject> = {
  DE: { name: "Differential Equations", code: "CSC 2122" },
  OS: { name: "Operating Systems", code: "CSC 2205" },
  GT: { name: "Graph Theory", code: "CSC 2123" },
  SE: { name: "Software Engineering", code: "CSC 3109" },
  CC: { name: "Compiler Construction", code: "CSC 3201" },
  LAB: { name: "Lab: OS", code: "CSCL 2205" }
};

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SECTIONS = ['5A', '5B', '5C'];
export const SUBJECTS_LIST = ['DE', 'OS', 'GT', 'SE', 'CC', 'LAB'];

// Hardcoded schedule data based on Image/PDF analysis
export const SECTIONS_DATA: Record<string, TimeSlot[]> = {
  '5A': [
    { subj: 'DE', day: 'Monday', start: '15:30', end: '17:00' },
    { subj: 'GT', day: 'Monday', start: '17:00', end: '18:30' },
    { subj: 'OS', day: 'Wednesday', start: '12:30', end: '14:00' },
    { subj: 'SE', day: 'Wednesday', start: '14:00', end: '15:30' },
    { subj: 'GT', day: 'Wednesday', start: '15:30', end: '17:00' },
    { subj: 'OS', day: 'Friday', start: '14:00', end: '15:30' },
    { subj: 'SE', day: 'Friday', start: '15:30', end: '17:00' },
    { subj: 'CC', day: 'Friday', start: '17:00', end: '18:30' },
    { subj: 'LAB', day: 'Saturday', start: '08:00', end: '10:00' },
    { subj: 'DE', day: 'Saturday', start: '11:00', end: '12:30' },
    { subj: 'CC', day: 'Saturday', start: '12:30', end: '14:00' }
  ],
  '5B': [
    { subj: 'CC', day: 'Monday', start: '15:30', end: '17:00' },
    { subj: 'OS', day: 'Monday', start: '17:00', end: '18:30' },
    { subj: 'DE', day: 'Wednesday', start: '11:00', end: '12:30' },
    { subj: 'SE', day: 'Wednesday', start: '14:00', end: '15:30' },
    { subj: 'OS', day: 'Wednesday', start: '14:00', end: '15:30', note: "Conflict in Image? No, wait." },
    { subj: 'CC', day: 'Wednesday', start: '17:00', end: '18:30' },
    { subj: 'GT', day: 'Friday', start: '14:00', end: '15:30' },
    { subj: 'DE', day: 'Friday', start: '15:30', end: '17:00' },
    { subj: 'OS', day: 'Friday', start: '17:00', end: '18:30' },
    { subj: 'GT', day: 'Saturday', start: '08:30', end: '10:00' },
    { subj: 'LAB', day: 'Saturday', start: '10:00', end: '12:00' },
    { subj: 'SE', day: 'Saturday', start: '12:30', end: '14:00' }
  ],
  '5C': [
    { subj: 'CC', day: 'Monday', start: '15:30', end: '17:00' },
    { subj: 'OS', day: 'Monday', start: '17:00', end: '18:30' },
    { subj: 'LAB', day: 'Monday', start: '18:30', end: '20:30' },
    { subj: 'SE', day: 'Tuesday', start: '12:30', end: '14:00' },
    { subj: 'GT', day: 'Tuesday', start: '14:00', end: '15:30' },
    { subj: 'DE', day: 'Tuesday', start: '15:30', end: '17:00' },
    { subj: 'GT', day: 'Thursday', start: '15:30', end: '17:00' },
    { subj: 'SE', day: 'Thursday', start: '17:00', end: '18:30' },
    { subj: 'OS', day: 'Friday', start: '14:00', end: '15:30' },
    { subj: 'CC', day: 'Friday', start: '15:30', end: '17:00' },
    { subj: 'DE', day: 'Friday', start: '17:00', end: '18:30' }
  ]
};

// Pure functions for data manipulation
export function normalizeSlot(sectionName: string, slot: TimeSlot): NormalizedSlot {
  const [sh, sm] = slot.start.split(':').map(Number);
  const [eh, em] = slot.end.split(':').map(Number);
  return {
    ...slot,
    section: sectionName,
    startMin: sh * 60 + sm,
    endMin: eh * 60 + em
  };
}

export function getUniqueDays(slots: NormalizedSlot[]): string[] {
	const uniqueDays = new Set(slots.map(s => s.day));
	return Array.from(uniqueDays);
}

export function getDaysPerWeek(slots: NormalizedSlot[]): number {
	return getUniqueDays(slots).length;
}

export function getConflictPairs(slots: NormalizedSlot[]): ConflictPair[] {
	const conflicts: ConflictPair[] = [];
	for (let i = 0; i < slots.length; i++) {
		for (let j = i + 1; j < slots.length; j++) {
			const e1 = slots[i];
			const e2 = slots[j];
			if (e1.day === e2.day && e1.startMin < e2.endMin && e2.startMin < e1.endMin) {
				conflicts.push({ slot1: e1, slot2: e2 });
			}
		}
	}
	return conflicts;
}

export function hasClash(slots: NormalizedSlot[]): boolean {
	return getConflictPairs(slots).length > 0;
}

export function buildNormalizedData(sectionName: string): NormalizedSlot[] {
  return SECTIONS_DATA[sectionName].map(slot => normalizeSlot(sectionName, slot));
}

export function findValidVariations(
	sectionsData: Record<string, NormalizedSlot[]>
): Variation[] {
	const validVariations: Variation[] = [];

	// Loop 3^6 = 729 times
	for (const sDE of SECTIONS) {
		for (const sOS of SECTIONS) {
			for (const sGT of SECTIONS) {
				for (const sSE of SECTIONS) {
					for (const sCC of SECTIONS) {
						for (const sLAB of SECTIONS) {
							const selection = { DE: sDE, OS: sOS, GT: sGT, SE: sSE, CC: sCC, LAB: sLAB };

							let allSlots: NormalizedSlot[] = [];
							for (const subj of SUBJECTS_LIST) {
								const sec = selection[subj as keyof typeof selection];
								const slots = sectionsData[sec].filter(s => s.subj === subj);
								allSlots = allSlots.concat(slots);
							}

							if (!hasClash(allSlots)) {
								const uniqueDays = getUniqueDays(allSlots);
								validVariations.push({
									selection,
									allSlots,
									daysPerWeek: uniqueDays.length,
									uniqueDays
								});
							}
						}
					}
				}
			}
		}
	}
	return validVariations;
}
