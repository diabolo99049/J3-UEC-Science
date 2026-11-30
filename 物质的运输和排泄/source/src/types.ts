export type PageView = 'home' | 'human' | 'plant';

export type HumanSubView = 'overview' | 'blood' | 'lymph' | 'excretion';

export type PlantSubView = 'transport' | 'excretion';

export type HumanFocusPart =
  | null
  | 'all'
  | 'blood-cells'
  | 'vessels'
  | 'heart'
  | 'double-circulation'
  | 'pulse'
  | 'lymph-capillary'
  | 'lymph-vessels'
  | 'thoracic-duct'
  | 'lymph-organs'
  | 'skin'
  | 'lungs'
  | 'liver'
  | 'urinary';

export type PlantFocusPart =
  | null
  | 'all'
  | 'leaf'
  | 'stem'
  | 'root'
  | 'xylem'
  | 'phloem'
  | 'transpiration'
  | 'capillary'
  | 'root-pressure'
  | 'stomata'
  | 'lenticel'
  | 'root-hair'
  | 'vacuole-shed'
  | 'secretion';
