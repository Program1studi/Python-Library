export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number; // index
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'quiz';
  youtubeId?: string; // e.g., "dQw4w9WgXcQ", optional for quiz
  questions?: Question[];
  completed: boolean;
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  description: string;
  thumbnail: string;
  lessons: Lesson[];
  tags: string[];
  totalStudents: number;
}

export interface Bookmark {
  id: string;
  courseId: string;
  lessonId: string;
  time: number;
  note: string;
  createdAt: number;
}

export interface User {
  name: string;
  email: string;
  completedCourses: string[]; // Course IDs
  badges: Badge[];
  bookmarks: Bookmark[];
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  dateEarned: string;
}

export type ViewState = 'HOME' | 'COURSE_DETAIL' | 'BUILDER' | 'DASHBOARD';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface SearchResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export interface DiscussionComment {
  id: string;
  userName: string;
  text: string;
  timestamp: number;
}