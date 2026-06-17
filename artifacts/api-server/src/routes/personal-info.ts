import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, personalInfoTable, activityLogTable } from "@workspace/db";
import { UpdatePersonalInfoBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/personal-info", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [info] = await db.select().from(personalInfoTable).where(eq(personalInfoTable.userId, userId)).limit(1);
  if (!info) {
    res.status(404).json({ error: "Personal info not found" });
    return;
  }

  res.json({
    ...info,
    updatedAt: info.updatedAt.toISOString(),
  });
});

router.patch("/personal-info", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = UpdatePersonalInfoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(personalInfoTable)
    .set(parsed.data)
    .where(eq(personalInfoTable.userId, userId))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Personal info not found" });
    return;
  }

  await db.insert(activityLogTable).values({
    userId,
    action: "Personal information updated",
    detail: "Profile details changed",
  });

  res.json({
    ...updated,
    updatedAt: updated.updatedAt.toISOString(),
  });
});

export default router;
