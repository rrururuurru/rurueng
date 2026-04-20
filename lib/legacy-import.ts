import { prisma } from "@/lib/prisma";
import { readStoreFile } from "@/lib/data-store";
import type { StoredUser, StoredUserProgress } from "@/lib/auth-types";

let importPromise: Promise<void> | null = null;

type LegacyUsersStore = { users: StoredUser[] };
type LegacyProgressStore = { progress: StoredUserProgress[] };

export async function ensureLegacyImport() {
  if (!importPromise) {
    importPromise = importLegacyData();
  }

  await importPromise;
}

async function importLegacyData() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    return;
  }

  const usersStore = await readStoreFile<LegacyUsersStore>("users.json", { users: [] });
  const progressStore = await readStoreFile<LegacyProgressStore>("user-progress.json", { progress: [] });

  for (const legacyUser of usersStore.users) {
    await prisma.user.create({
      data: {
        id: legacyUser.id,
        name: legacyUser.name,
        email: legacyUser.email,
        passwordHash: legacyUser.passwordHash,
        avatarUrl: legacyUser.avatarUrl || null,
        bio: legacyUser.bio || null,
        learningGoal: legacyUser.learningGoal || null,
        createdAt: new Date(legacyUser.createdAt),
        updatedAt: new Date(legacyUser.updatedAt)
      }
    });
  }

  for (const legacyProgress of progressStore.progress) {
    await prisma.userStats.upsert({
      where: { userId: legacyProgress.userId },
      update: {
        streak: legacyProgress.stats.streak,
        totalStudyTime: legacyProgress.stats.totalStudyTime,
        achievementsCount: legacyProgress.stats.achievementsCount,
        lastActivityAt: legacyProgress.stats.lastActivityAt ? new Date(legacyProgress.stats.lastActivityAt) : null,
        activityDays: legacyProgress.activityDays,
        weeklyGoalDays: legacyProgress.weeklyGoalDays
      },
      create: {
        userId: legacyProgress.userId,
        streak: legacyProgress.stats.streak,
        totalStudyTime: legacyProgress.stats.totalStudyTime,
        achievementsCount: legacyProgress.stats.achievementsCount,
        lastActivityAt: legacyProgress.stats.lastActivityAt ? new Date(legacyProgress.stats.lastActivityAt) : null,
        activityDays: legacyProgress.activityDays,
        weeklyGoalDays: legacyProgress.weeklyGoalDays
      }
    });

    if (legacyProgress.lessons.length > 0) {
      await prisma.userProgress.createMany({
        data: legacyProgress.lessons.map((lesson) => ({
          userId: legacyProgress.userId,
          lessonSlug: lesson.lessonSlug,
          completed: lesson.completed,
          score: lesson.score,
          totalQuestions: lesson.totalQuestions,
          lastOpenedAt: lesson.lastOpenedAt ? new Date(lesson.lastOpenedAt) : null,
          completedAt: lesson.completedAt ? new Date(lesson.completedAt) : null,
          step: lesson.step ?? 0,
          perfect: lesson.perfect ?? false,
          fixedMistakes: lesson.fixedMistakes ?? false,
          reviewed: lesson.reviewed ?? false
        })),
        skipDuplicates: true
      });
    }

    if (legacyProgress.achievements.length > 0) {
      await prisma.achievement.createMany({
        data: legacyProgress.achievements.map((achievement) => ({
          userId: legacyProgress.userId,
          key: achievement.key,
          title: achievement.title,
          unlockedAt: new Date(achievement.unlockedAt)
        })),
        skipDuplicates: true
      });
    }

    const reviewedLessons = legacyProgress.lessons.filter((lesson) => lesson.reviewed);
    if (reviewedLessons.length > 0) {
      await prisma.reviewHistory.createMany({
        data: reviewedLessons.map((lesson) => ({
          userId: legacyProgress.userId,
          lessonSlug: lesson.lessonSlug,
          reviewedAt: lesson.lastOpenedAt ? new Date(lesson.lastOpenedAt) : new Date()
        }))
      });
    }
  }
}
