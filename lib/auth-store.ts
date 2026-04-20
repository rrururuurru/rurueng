import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME } from "@/lib/access-constants";
import { createId, parseJsonSafely, signSessionPayload } from "@/lib/auth-utils";
import type { AuthSession, PublicUser, StoredUser, StoredUserProgress } from "@/lib/auth-types";
import { ensureLegacyImport } from "@/lib/legacy-import";
import { prisma } from "@/lib/prisma";

function mapUser(record: {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatarUrl: string | null;
  bio: string | null;
  learningGoal: string | null;
  createdAt: Date;
  updatedAt: Date;
}): StoredUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    passwordHash: record.passwordHash,
    avatarUrl: record.avatarUrl ?? "",
    bio: record.bio ?? "",
    learningGoal: record.learningGoal ?? "",
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString()
  };
}

export async function listUsers() {
  await ensureLegacyImport();
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  return users.map(mapUser);
}

export async function findUserByEmail(email: string) {
  await ensureLegacyImport();
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  return user ? mapUser(user) : null;
}

export async function findUserById(userId: string) {
  await ensureLegacyImport();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user ? mapUser(user) : null;
}

export async function createUserRecord(input: { name: string; email: string; passwordHash: string }) {
  await ensureLegacyImport();
  const user = await prisma.user.create({
    data: {
      id: createId("user"),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: input.passwordHash,
      avatarUrl: "",
      bio: "",
      learningGoal: "",
      stats: {
        create: {
          streak: 0,
          totalStudyTime: 0,
          achievementsCount: 0,
          activityDays: [],
          weeklyGoalDays: 3
        }
      }
    }
  });

  return mapUser(user);
}

export async function updateUserRecord(userId: string, updates: Partial<Pick<StoredUser, "name" | "avatarUrl" | "bio" | "learningGoal" | "passwordHash">>) {
  await ensureLegacyImport();
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(updates.name !== undefined ? { name: updates.name } : {}),
        ...(updates.avatarUrl !== undefined ? { avatarUrl: updates.avatarUrl || null } : {}),
        ...(updates.bio !== undefined ? { bio: updates.bio || null } : {}),
        ...(updates.learningGoal !== undefined ? { learningGoal: updates.learningGoal || null } : {}),
        ...(updates.passwordHash !== undefined ? { passwordHash: updates.passwordHash } : {})
      }
    });

    return mapUser(user);
  } catch {
    return null;
  }
}

export async function getUserProgressRecord(userId: string): Promise<StoredUserProgress | null> {
  await ensureLegacyImport();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      progress: true,
      stats: true,
      achievements: true
    }
  });

  if (!user) {
    return null;
  }

  return {
    userId,
    lessons: user.progress.map((lesson) => ({
      lessonSlug: lesson.lessonSlug,
      completed: lesson.completed,
      score: lesson.score,
      totalQuestions: lesson.totalQuestions,
      lastOpenedAt: lesson.lastOpenedAt?.toISOString(),
      completedAt: lesson.completedAt?.toISOString(),
      step: lesson.step ?? 0,
      perfect: lesson.perfect,
      fixedMistakes: lesson.fixedMistakes,
      reviewed: lesson.reviewed
    })),
    activityDays: user.stats?.activityDays ?? [],
    weeklyGoalDays: (user.stats?.weeklyGoalDays as 2 | 3 | 5 | undefined) ?? 3,
    achievements: user.achievements.map((achievement) => ({
      key: achievement.key,
      title: achievement.title,
      unlockedAt: achievement.unlockedAt.toISOString()
    })),
    stats: {
      streak: user.stats?.streak ?? 0,
      totalStudyTime: user.stats?.totalStudyTime ?? 0,
      achievementsCount: user.stats?.achievementsCount ?? user.achievements.length,
      lastActivityAt: user.stats?.lastActivityAt?.toISOString()
    }
  };
}

export async function replaceUserProgressRecord(userId: string, record: StoredUserProgress) {
  await ensureLegacyImport();

  await prisma.$transaction(async (tx) => {
    await tx.userProgress.deleteMany({ where: { userId } });
    await tx.achievement.deleteMany({ where: { userId } });
    await tx.reviewHistory.deleteMany({ where: { userId } });

    if (record.lessons.length > 0) {
      await tx.userProgress.createMany({
        data: record.lessons.map((lesson) => ({
          userId,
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
        }))
      });
    }

    if (record.achievements.length > 0) {
      await tx.achievement.createMany({
        data: record.achievements.map((achievement) => ({
          userId,
          key: achievement.key,
          title: achievement.title,
          unlockedAt: new Date(achievement.unlockedAt)
        }))
      });
    }

    const reviewedLessons = record.lessons.filter((lesson) => lesson.reviewed);
    if (reviewedLessons.length > 0) {
      await tx.reviewHistory.createMany({
        data: reviewedLessons.map((lesson) => ({
          userId,
          lessonSlug: lesson.lessonSlug,
          reviewedAt: lesson.lastOpenedAt ? new Date(lesson.lastOpenedAt) : new Date()
        }))
      });
    }

    await tx.userStats.upsert({
      where: { userId },
      update: {
        streak: record.stats.streak,
        totalStudyTime: record.stats.totalStudyTime,
        achievementsCount: record.stats.achievementsCount,
        lastActivityAt: record.stats.lastActivityAt ? new Date(record.stats.lastActivityAt) : null,
        activityDays: record.activityDays,
        weeklyGoalDays: record.weeklyGoalDays
      },
      create: {
        userId,
        streak: record.stats.streak,
        totalStudyTime: record.stats.totalStudyTime,
        achievementsCount: record.stats.achievementsCount,
        lastActivityAt: record.stats.lastActivityAt ? new Date(record.stats.lastActivityAt) : null,
        activityDays: record.activityDays,
        weeklyGoalDays: record.weeklyGoalDays
      }
    });
  });

  return getUserProgressRecord(userId);
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _passwordHash, updatedAt: _updatedAt, ...publicUser } = user;
  return publicUser;
}

export function createSession(user: StoredUser): AuthSession {
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();
  return {
    userId: user.id,
    email: user.email,
    createdAt,
    expiresAt
  };
}

export function serializeSession(session: AuthSession) {
  const payload = JSON.stringify(session);
  const signature = signSessionPayload(payload);
  return Buffer.from(JSON.stringify({ payload, signature })).toString("base64url");
}

export function deserializeSession(rawValue?: string) {
  if (!rawValue) {
    return null;
  }

  try {
    const decoded = Buffer.from(rawValue, "base64url").toString("utf8");
    const parsed = parseJsonSafely<{ payload?: string; signature?: string } | null>(decoded, null);
    if (!parsed?.payload || !parsed.signature) {
      return null;
    }

    if (signSessionPayload(parsed.payload) !== parsed.signature) {
      return null;
    }

    const session = parseJsonSafely<AuthSession | null>(parsed.payload, null);
    if (!session) {
      return null;
    }

    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function getServerSession() {
  const cookieStore = await cookies();
  return deserializeSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

export async function getCurrentUser() {
  const session = await getServerSession();
  if (!session) {
    return null;
  }

  const user = await findUserById(session.userId);
  return user ? toPublicUser(user) : null;
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in?next=/profile");
  }

  return user;
}

export function getSessionCookieName() {
  return SESSION_COOKIE_NAME;
}
