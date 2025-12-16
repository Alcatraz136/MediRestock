
import { InventoryItem } from './types';

export const INITIAL_INVENTORY: InventoryItem[] = [
  // Fach 3: Atemwegsmanagement
  { id: 'f3_1', name: 'Laryngoskop', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_2', name: 'Ersatzbatterien groß', category: 'Sonstiges', unit: 'Stück' },
  { id: 'f3_3', name: 'MAC Spatel Gr. 2', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_4', name: 'MAC Spatel Gr. 3', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_5', name: 'MAC Spatel Gr. 4', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_6', name: 'Magillzange', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_7', name: 'Gleitmittel (Aqualube)', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_8', name: 'Wendltubus CH30', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_9', name: 'Wendltubus CH26', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_10', name: 'Guedeltubus (verschiedene)', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_11', name: 'Endotrachealtubus (verschiedene)', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_12', name: 'Blockerspritze 10ml', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_13', name: 'Larynxtubus (verschiedene)', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_14', name: 'Gänsegurgel', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_15', name: 'Beatmungsfilter', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_16', name: 'Thomasholder', category: 'Atmung', unit: 'Stück' },
  { id: 'f3_17', name: 'Magensonde', category: 'Sonstiges', unit: 'Stück' },
  { id: 'f3_18', name: 'Auffangbeutel', category: 'Sonstiges', unit: 'Stück' },

  // Fach 4: EZ-IO & Diverses
  { id: 'f4_1', name: 'EZ-IO-Nadel-Set', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f4_2', name: 'Drei-Wege-Hahn', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f4_3', name: 'Aufziehkanüle', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f4_4', name: 'NaCl 10ml', category: 'Kreislauf', unit: 'Ampulle' },
  { id: 'f4_5', name: 'Lidocain 100mg/5ml', category: 'Medikamente', unit: 'Ampulle' },
  { id: 'f4_6', name: 'FFP2 Maske', category: 'Hygiene', unit: 'Stück' },
  { id: 'f4_7', name: 'Tüten Patienteneigentum', category: 'Sonstiges', unit: 'Stück' },

  // Fach 7: Lagerung & Komfort
  { id: 'f7_1', name: 'Vakuumschiene Arm', category: 'Trauma', unit: 'Stück' },
  { id: 'f7_2', name: 'Vakuumschiene Bein', category: 'Trauma', unit: 'Stück' },
  { id: 'f7_3', name: 'Teddy', category: 'Sonstiges', unit: 'Stück' },
  { id: 'f7_4', name: 'Bettpfanne', category: 'Hygiene', unit: 'Stück' },
  { id: 'f7_5', name: 'Urinflasche', category: 'Hygiene', unit: 'Stück' },

  // Fach 8/9: Injektion & Infusion
  { id: 'f9_1', name: 'Spritze 2ml', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_2', name: 'Spritze 5ml', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_3', name: 'Spritze 10ml', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_4', name: 'Spritze 20ml', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_5', name: 'Viggo blau (G22)', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_6', name: 'Viggo rosa (G20)', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_7', name: 'Viggo grün (G18)', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_8', name: 'Viggo weiß (G17)', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_9', name: 'Viggo orange (G14)', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_10', name: 'Kombistopfen', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_11', name: 'Minispike', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f9_12', name: 'BZ-Stechlanzette', category: 'Sonstiges', unit: 'Stück' },
  { id: 'f9_13', name: 'Tupfer 5x5 steril', category: 'Trauma', unit: 'Packung' },
  { id: 'f9_14', name: 'Viggopflaster', category: 'Kreislauf', unit: 'Stück' },

  // Fach 10/11: Diagnostik & Wärme
  { id: 'f10_1', name: 'Mundspatel Holz', category: 'Sonstiges', unit: 'Stück' },
  { id: 'f10_2', name: 'Batterien AAA / AA', category: 'Sonstiges', unit: 'Stück' },
  { id: 'f11_1', name: 'Jonosteril 500ml', category: 'Kreislauf', unit: 'Beutel' },
  { id: 'f11_2', name: 'NaCl 0,9% 100ml', category: 'Kreislauf', unit: 'Flasche' },
  { id: 'f11_3', name: 'Infusionssystem', category: 'Kreislauf', unit: 'Stück' },

  // Fach 12: EKG & Absaugung
  { id: 'f12_1', name: 'EKG-Klebeelektroden', category: 'Kreislauf', unit: 'Stück' },
  { id: 'f12_2', name: 'Defi-Patch C3 Erw.', category: 'Kreislauf', unit: 'Paar' },
  { id: 'f12_3', name: 'Defi-Patch C3 Kind', category: 'Kreislauf', unit: 'Paar' },
  { id: 'f12_4', name: 'Absaugkatheter CH16 (Orange)', category: 'Atmung', unit: 'Stück' },
  { id: 'f12_5', name: 'Absaugkatheter CH12 (Weiß)', category: 'Atmung', unit: 'Stück' },
  { id: 'f12_6', name: 'Absaugkatheter CH8 (Blau)', category: 'Atmung', unit: 'Stück' },
  { id: 'f12_7', name: 'Yankauer Katheter', category: 'Atmung', unit: 'Stück' },
  { id: 'f12_8', name: 'Einmalrasierer', category: 'Hygiene', unit: 'Stück' },

  // Fach 14: Verbandmaterial
  { id: 'f14_1', name: 'Verbandpäckchen', category: 'Trauma', unit: 'Stück' },
  { id: 'f14_2', name: 'Mullbinde groß/klein', category: 'Trauma', unit: 'Stück' },
  { id: 'f14_3', name: 'Verbandtuch 60x80cm', category: 'Trauma', unit: 'Stück' },
  { id: 'f14_4', name: 'Leukoplast Rolle', category: 'Trauma', unit: 'Stück' },
  { id: 'f14_5', name: 'Kompressen steril 10x10', category: 'Trauma', unit: 'Stück' },
  { id: 'f14_6', name: 'O2-Brille', category: 'Atmung', unit: 'Stück' },
  { id: 'f14_7', name: 'O2-Maske', category: 'Atmung', unit: 'Stück' },
  { id: 'f14_8', name: 'SicSac', category: 'Hygiene', unit: 'Stück' },
  { id: 'f14_9', name: 'Nierenschale', category: 'Hygiene', unit: 'Stück' },
  { id: 'f14_10', name: 'Kühlpack', category: 'Trauma', unit: 'Stück' },
  { id: 'f14_11', name: 'Rettungsdecke', category: 'Trauma', unit: 'Stück' },
];

export const MISSION_TYPES = [
  'Internistisch',
  'Trauma / Unfall',
  'Neurologisch (Schlaganfall)',
  'Kardial (Infarkt)',
  'Pädiatrisch',
  'Reanimation',
  'Sonstiges'
];
