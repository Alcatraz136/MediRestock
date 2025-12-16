
export type Category = 'Atmung' | 'Kreislauf' | 'Trauma' | 'Hygiene' | 'Medikamente' | 'Sonstiges';

export interface InventoryItem {
  id: string;
  name: string;
  category: Category;
  unit: string;
}

export interface UsedItem {
  itemId: string;
  quantity: number;
}

export interface Mission {
  id: string;
  timestamp: number;
  type: string;
  usedItems: UsedItem[];
  completed: boolean;
  notes?: string;
}

export interface AIAnalysis {
  suggestions: string[];
  risks: string[];
}

export type AppView = 'tracking' | 'admin' | 'history' | 'home';
