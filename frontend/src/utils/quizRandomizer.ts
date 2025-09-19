// Utility functions for quiz randomization

export interface OriginalQuizQuestion {
  id: number;
  question: string;
  options: OriginalQuizOption[];
  answer: number; // Original correct answer index
}

export interface OriginalQuizOption {
  id: number;
  text: string;
  order: number;
}

export interface RandomizedQuizQuestion {
  id: number;
  originalId: number;
  question: string;
  options: RandomizedQuizOption[];
  correctAnswerIndex: number; // New randomized correct answer index
  originalCorrectAnswer: number; // Original correct answer for validation
}

export interface RandomizedQuizOption {
  id: number | string;
  originalId: number;
  text: string;
  randomizedOrder: number;
  originalOrder: number;
}

export interface QuizSession {
  sessionId: string;
  courseId: number;
  userId: number;
  questionMapping: QuestionMapping[];
  createdAt: Date;
  expiresAt: Date;
}

export interface QuestionMapping {
  originalQuestionId: number;
  randomizedIndex: number;
  optionMapping: OptionMapping[];
  correctAnswerIndex: number;
}

export interface OptionMapping {
  originalOptionId: number;
  originalIndex: number;
  randomizedIndex: number;
}

/**
 * Shuffle array using Fisher-Yates algorithm
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate a unique session ID
 */
export function generateSessionId(): string {
  return `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Randomize quiz questions and their options
 */
export function randomizeQuiz(questions: OriginalQuizQuestion[]): {
  randomizedQuestions: RandomizedQuizQuestion[];
  sessionMapping: QuestionMapping[];
} {
  // First, shuffle the questions
  const shuffledQuestions = shuffleArray(questions);
  
  const randomizedQuestions: RandomizedQuizQuestion[] = [];
  const sessionMapping: QuestionMapping[] = [];

  shuffledQuestions.forEach((question, questionIndex) => {
    // Shuffle the options for this question
    const shuffledOptions = shuffleArray(question.options);
    
    // Find where the correct answer ended up after shuffling
    const originalCorrectOption = question.options[question.answer];
    const newCorrectAnswerIndex = shuffledOptions.findIndex(
      option => option.id === originalCorrectOption.id
    );

    // Create randomized options with new indices
    const randomizedOptions: RandomizedQuizOption[] = shuffledOptions.map((option, index) => ({
      id: `${question.id}_${option.id}_${index}`, // Unique ID for randomized option
      originalId: option.id,
      text: option.text,
      randomizedOrder: index,
      originalOrder: option.order
    }));

    // Create option mapping for session tracking
    const optionMapping: OptionMapping[] = shuffledOptions.map((option, newIndex) => ({
      originalOptionId: option.id,
      originalIndex: question.options.findIndex(opt => opt.id === option.id),
      randomizedIndex: newIndex
    }));

    // Create randomized question
    const randomizedQuestion: RandomizedQuizQuestion = {
      id: parseInt(`${question.id}${questionIndex}`), // Unique ID for randomized question
      originalId: question.id,
      question: question.question,
      options: randomizedOptions,
      correctAnswerIndex: newCorrectAnswerIndex,
      originalCorrectAnswer: question.answer
    };

    randomizedQuestions.push(randomizedQuestion);

    // Create session mapping
    sessionMapping.push({
      originalQuestionId: question.id,
      randomizedIndex: questionIndex,
      optionMapping: optionMapping,
      correctAnswerIndex: newCorrectAnswerIndex
    });
  });

  return {
    randomizedQuestions,
    sessionMapping
  };
}

/**
 * Validate user answers against original quiz structure
 */
export function validateQuizAnswers(
  userAnswers: (number | null)[],
  sessionMapping: QuestionMapping[]
): {
  score: number;
  totalQuestions: number;
  correctAnswers: boolean[];
} {
  const correctAnswers: boolean[] = [];
  let score = 0;

  userAnswers.forEach((userAnswer, questionIndex) => {
    if (userAnswer === null) {
      correctAnswers.push(false);
      return;
    }

    const mapping = sessionMapping[questionIndex];
    if (!mapping) {
      correctAnswers.push(false);
      return;
    }

    // Check if user's answer index matches the correct answer index
    const isCorrect = userAnswer === mapping.correctAnswerIndex;
    correctAnswers.push(isCorrect);
    
    if (isCorrect) {
      score++;
    }
  });

  return {
    score,
    totalQuestions: sessionMapping.length,
    correctAnswers
  };
}

/**
 * Format time remaining for display
 */
export function formatTimeRemaining(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}