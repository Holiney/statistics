// Зони персоналу — стовпці вкладки «Aantal»
export const PERSONNEL_ZONES = ['220', '230', '240', '250', '260', '440', '520'];

// Типи велосипедів — стовпці вкладки «Fietsen»
export const BIKE_TYPES = [
  'Kinderzitje',
  'Buitenformaat',
  'Op te hangen',
  'Op te laden',
  'Steps',
  'Standaardfietsen',
  'MPA',
  'MV',
  '6A',
];

// Кімнати — стовпці тижневого блоку у вкладці «Economaatkast-2026»
export const PRINT_ROOMS = ['20', '30', '40', '50', '140', '162', '170', '220', '250', '340', '422', '463'];

// Позиції — рядки вкладки «Economaatkast-2026»
export const PRINT_ITEMS = [
  'EK 1', 'EK 2', 'EK 3', 'EK 4', 'EK 5', 'EK 6',
  'EK 7A', 'EK 7B', 'EK 7C',
  'EK 8A', 'EK 8B', 'EK 8C',
  'EK 9A', 'EK 9B', 'EK 9C',
  'EK 10A', 'EK 10B',
  'EK 11A', 'EK 11B',
  'EK 12', 'EK 13', 'EK 14', 'EK 15', 'EK 16', 'EK 17', 'EK 18', 'EK 19',
];

export const MAX_PRINT_COUNT = 20;

export const TASKS = [
  { id: 'personnel', label: 'Персонал', accent: 'blue' },
  { id: 'bikes', label: 'Велосипеди', accent: 'orange' },
  { id: 'print', label: 'Канцелярія', accent: 'violet' },
];
