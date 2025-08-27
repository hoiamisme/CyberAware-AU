export interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  chapters: Chapter[];
  quiz: QuizQuestion[];
  createdAt: string;
}

export interface Chapter {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}
