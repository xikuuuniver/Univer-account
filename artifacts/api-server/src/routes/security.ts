import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, securitySettingsTable, usersTable, activityLogTable } from "@workspace/db";
import { UpdateSecuritySettingsBody, ChangePasswordBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/security", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [settings] = await db.select().from(securitySettingsTable).where(eq(securitySettingsTable.userId, userId)).limit(1);
  if (!settings) {
    res.status(404).json({ error: "Security settings not found" });
    return;
  }

  res.json({
    ...settings,
    updatedAt: settings.updatedAt.toISOString(),
  });
});

router.patch("/security", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = UpdateSecuritySettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(securitySettingsTable)
    .set(parsed.data)
    .where(eq(securitySettingsTable.userId, userId))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Security settings not found" });
    return;
  }

  await db.insert(activityLogTable).values({
    userId,
    action: "Security settings updated",
    detail: "Sign-in preferences changed",
  });

  res.json({
    ...updated,
    updatedAt: updated.updatedAt.toISOString(),
  });
});

router.post("/security/change-password", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = ChangePasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { currentPassword, newPassword } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    res.status(400).json({ error: "Current password is incorrect" });
    return;
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await db.update(usersTable).set({ passwordHash: newHash }).where(eq(usersTable.id, userId));

  await db.update(securitySettingsTable)
    .set({ lastPasswordChange: new Date().toISOString() })
    .where(eq(securitySettingsTable.userId, userId));

  await db.insert(activityLogTable).values({
    userId,
    action: "Password changed",
    detail: "Account password was updated",
  });

  res.json({ message: "Password changed successfully" });
});

export default router;
