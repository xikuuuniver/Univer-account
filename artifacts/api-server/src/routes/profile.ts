import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, userProfilesTable, personalInfoTable, linkedAppsTable, activityLogTable, securitySettingsTable } from "@workspace/db";
import { UpdateProfileBody, UploadAvatarBody } from "@workspace/api-zod";
const router: IRouter = Router();

router.get("/profile", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId)).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json({
    ...profile,
    updatedAt: profile.updatedAt.toISOString(),
  });
});

router.patch("/profile", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(userProfilesTable)
    .set(parsed.data)
    .where(eq(userProfilesTable.userId, userId))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  await db.insert(activityLogTable).values({
    userId,
    action: "Profile updated",
    detail: "Public profile information changed",
  });

  res.json({
    ...updated,
    updatedAt: updated.updatedAt.toISOString(),
  });
});

router.post("/profile/upload-avatar", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = UploadAvatarBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageBase64 } = parsed.data;
  const base64Data = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
  const avatarUrl = `data:image/jpeg;base64,${base64Data}`;

  await db.update(userProfilesTable)
    .set({ avatarUrl })
    .where(eq(userProfilesTable.userId, userId));

  await db.insert(activityLogTable).values({
    userId,
    action: "Profile picture updated",
    detail: "Avatar image changed",
  });

  res.json({ avatarUrl });
});

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId)).limit(1);
  const [personalInfo] = await db.select().from(personalInfoTable).where(eq(personalInfoTable.userId, userId)).limit(1);
  const [security] = await db.select().from(securitySettingsTable).where(eq(securitySettingsTable.userId, userId)).limit(1);
  const linkedApps = await db.select().from(linkedAppsTable).where(eq(linkedAppsTable.userId, userId));
  const recentActivity = await db.select().from(activityLogTable)
    .where(eq(activityLogTable.userId, userId))
    .orderBy(desc(activityLogTable.timestamp))
    .limit(10);

  let completedFields = 0;
  const totalFields = 8;
  if (personalInfo?.firstName) completedFields++;
  if (personalInfo?.lastName) completedFields++;
  if (personalInfo?.email) completedFields++;
  if (personalInfo?.phoneNumber) completedFields++;
  if (personalInfo?.country) completedFields++;
  if (personalInfo?.birthday) completedFields++;
  if (profile?.bio) completedFields++;
  if (profile?.avatarUrl) completedFields++;

  const profileCompletion = Math.round((completedFields / totalFields) * 100);

  let securityScore = 40;
  if (security?.twoFactorEnabled) securityScore += 30;
  if (security?.loginNotifications) securityScore += 15;
  if (security?.lastPasswordChange) securityScore += 15;

  res.json({
    profileCompletion,
    linkedAppsCount: linkedApps.length,
    securityScore,
    recentActivity: recentActivity.map(a => ({
      id: a.id,
      action: a.action,
      timestamp: a.timestamp.toISOString(),
      detail: a.detail ?? null,
    })),
  });
});

export default router;
