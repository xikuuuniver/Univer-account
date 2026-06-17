import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, privacySettingsTable, activityLogTable } from "@workspace/db";
import { UpdatePrivacySettingsBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/privacy", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [settings] = await db.select().from(privacySettingsTable).where(eq(privacySettingsTable.userId, userId)).limit(1);
  if (!settings) {
    res.status(404).json({ error: "Privacy settings not found" });
    return;
  }

  res.json({
    ...settings,
    updatedAt: settings.updatedAt.toISOString(),
  });
});

router.patch("/privacy", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = UpdatePrivacySettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(privacySettingsTable)
    .set(parsed.data)
    .where(eq(privacySettingsTable.userId, userId))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Privacy settings not found" });
    return;
  }

  await db.insert(activityLogTable).values({
    userId,
    action: "Privacy settings updated",
    detail: "Data & privacy preferences changed",
  });

  res.json({
    ...updated,
    updatedAt: updated.updatedAt.toISOString(),
  });
});

export default router;
