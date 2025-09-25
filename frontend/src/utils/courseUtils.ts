// Course level utilities
export type CourseLevel = 'beginner' | 'intermediate' | 'expert';

export interface LevelConfig {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  description: string;
}

export const COURSE_LEVELS: Record<CourseLevel, LevelConfig> = {
  beginner: {
    label: 'Beginner',
    icon: '🌱',
    color: 'text-green-300',
    bgColor: 'bg-green-500/20',
    description: 'Untuk pemula yang baru memulai mempelajari cybersecurity'
  },
  intermediate: {
    label: 'Intermediate', 
    icon: '📈',
    color: 'text-yellow-300',
    bgColor: 'bg-yellow-500/20',
    description: 'Untuk yang sudah memiliki pengetahuan dasar cybersecurity'
  },
  expert: {
    label: 'Expert',
    icon: '🚀', 
    color: 'text-red-300',
    bgColor: 'bg-red-500/20',
    description: 'Untuk ahli yang ingin memperdalam keahlian cybersecurity'
  }
};

export function getLevelConfig(level: string): LevelConfig {
  const normalizedLevel = level.toLowerCase() as CourseLevel;
  return COURSE_LEVELS[normalizedLevel] || COURSE_LEVELS.beginner;
}

export function getLevelBadge(level: string): string {
  const config = getLevelConfig(level);
  return `${config.color} ${config.bgColor}`;
}

export function getLevelLabel(level: string): string {
  const config = getLevelConfig(level);
  return `${config.icon} ${config.label}`;
}