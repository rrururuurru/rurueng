export type PublicUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  learningGoal?: string;
  createdAt: string;
};

export type StoredUser = PublicUser & {
  passwordHash: string;
  updatedAt: string;
};

export type UserLessonProgress = {
  lessonSlug: string;
  completed: boolean;
  score: number;
  totalQuestions: number;
  lastOpenedAt?: string;
  completedAt?: string;
  step?: number;
  perfect?: boolean;
  fixedMistakes?: boolean;
  reviewed?: boolean;
};

export type UserStats = {
  streak: number;
  totalStudyTime: number;
  achievementsCount: number;
  lastActivityAt?: string;
};

export type UserAchievement = {
  key: string;
  title: string;
  unlockedAt: string;
};

export type StoredUserProgress = {
  userId: string;
  lessons: UserLessonProgress[];
  activityDays: string[];
  weeklyGoalDays: 2 | 3 | 5;
  achievements: UserAchievement[];
  stats: UserStats;
};

export type AuthSession = {
  userId: string;
  email: string;
  createdAt: string;
  expiresAt: string;
};
