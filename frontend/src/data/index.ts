import { Course } from './types';
import { dasarKeamananJaringan } from './courses/dasar-keamanan-jaringan';
import { ethicalHacking } from './courses/ethical-hacking';
import { cyberForensics } from './courses/cyber-forensics';

export const allCourses: Course[] = [
  dasarKeamananJaringan,
  ethicalHacking,
  cyberForensics
];

export const getCourseById = (id: number): Course | undefined => {
  return allCourses.find(course => course.id === id);
};

export const getCoursesByLevel = (level: string): Course[] => {
  return allCourses.filter(course => course.level === level);
};

export { dasarKeamananJaringan, ethicalHacking, cyberForensics };
export * from './types';
