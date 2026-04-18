export interface Grade {
  subject: string;
  value: number;
  date: string;
  points: number;
}

export interface Quest {
  id: string;
  title: string;
  reward: number;
  completed: boolean;
  icon: string;
}

export interface Faculty {
  id: string;
  name: string;
  requiredGpa: number;
  requiredPoints: number;
  description: string;
}

export interface University {
  id: string;
  name: string;
  shortName: string;
  faculties: Faculty[];
  city: string;
  costRange: 'low' | 'medium' | 'high';
  costValue: string;
  direction: string;
  description: string;
}

export interface GlobalUniversity {
  id: string;
  name: string;
  country: string;
  rank: number;
  description: string;
  costPerYear: string;
  language: string;
  requirements: string[];
  website: string;
}

export interface Review {
  id: string;
  targetId: string;
  targetType: 'school' | 'teacher' | 'university';
  authorName: string;
  authorId: string;
  schoolId: string;
  rating: number;
  comment: string;
  date: string;
  isModerated: boolean;
  isToxic?: boolean;
}

export interface Student {
  id: string;
  name: string;
  class: string;
  schoolId: string;
  schoolName: string;
  gpa: number;
  totalPoints: number;
  grades: Grade[];
  attendance: number;
  ortScore: number;
  quests: Quest[];
  favorites: string[];
}

export interface Parent {
  id: string;
  name: string;
  childId: string;
  notifications: string[];
}

export type UserRole = 'student' | 'teacher' | 'parent';

export const UNIVERSITIES: University[] = [
  {
    id: "knu",
    name: "Кыргызский Национальный Университет",
    shortName: "КНУ",
    city: "Бишкек",
    costRange: "medium",
    costValue: "45,000 сом/год",
    direction: "Многопрофильный",
    description: "Старейший и один из крупнейших вузов Кыргызстана.",
    faculties: [
      { id: "knu-it", name: "Программная инженерия", requiredGpa: 4.5, requiredPoints: 2000, description: "Разработка ПО и системный анализ." },
      { id: "knu-econ", name: "Экономика и финансы", requiredGpa: 4.2, requiredPoints: 1500, description: "Управление финансами и банковское дело." },
    ]
  },
  {
    id: "kgtu",
    name: "Кыргызский Технический Университет",
    shortName: "КГТУ им. Раззакова",
    city: "Бишкек",
    costRange: "medium",
    costValue: "50,000 сом/год",
    direction: "Технический",
    description: "Главная кузница инженерных кадров страны.",
    faculties: [
      { id: "kgtu-cs", name: "Компьютерные технологии", requiredGpa: 4.3, requiredPoints: 1800, description: "Информационная безопасность и сети." },
    ]
  },
  {
    id: "auca",
    name: "Американский Университет в Центральной Азии",
    shortName: "АУЦА",
    city: "Бишкек",
    costRange: "high",
    costValue: "$6,500/год",
    direction: "Международный",
    description: "Либеральный вуз с акцентом на критическое мышление.",
    faculties: [
      { id: "auca-ba", name: "Business Administration", requiredGpa: 4.8, requiredPoints: 3000, description: "Международный бизнес." },
    ]
  }
];

export const GLOBAL_UNIVERSITIES: GlobalUniversity[] = [
  {
    id: "mit",
    name: "Massachusetts Institute of Technology (MIT)",
    country: "США",
    rank: 1,
    description: "Мировой лидер в области технологий.",
    costPerYear: "$60,000+",
    language: "Английский",
    requirements: ["IELTS 7.5+", "SAT 1550+"],
    website: "https://www.mit.edu"
  }
];

export const INITIAL_STUDENT: Student = {
  id: "student-1",
  name: "Айбек Аманбеков",
  class: "11-Б",
  schoolId: "school-123",
  schoolName: "Школа-лицей №61",
  gpa: 4.2,
  totalPoints: 1450,
  attendance: 95,
  ortScore: 185,
  quests: [
    { id: 'q1', title: 'Неделя без опозданий', reward: 100, completed: false, icon: 'Clock' },
    { id: 'q2', title: 'Пятерка по математике', reward: 50, completed: true, icon: 'Calculator' },
  ],
  grades: [
    { subject: "Математика", value: 5, date: "2024-04-10", points: 50 },
    { subject: "Физика", value: 4, date: "2024-04-12", points: 30 },
  ],
  favorites: []
};

export const SUBJECTS = [
  "Математика",
  "Физика",
  "Информатика",
  "Кыргыз тили",
  "Орус тили",
  "Англис тили",
  "Химия",
  "Биология",
  "Тарых"
];
