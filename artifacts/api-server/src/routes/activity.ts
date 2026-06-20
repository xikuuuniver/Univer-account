import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, activityLogTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/activity", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const logs = await db
    .select()
    .from(activityLogTable)
    .where(eq(activityLogTable.userId, userId))
    .orderBy(desc(activityLogTable.timestamp))
    .limit(50);

  res.json({
    items: logs.map((log) => ({
      id: log.id,
      action: log.action,
      detail: log.detail,
      deviceName: log.deviceName,
      ipAddress: log.ipAddress,
      location: log.location,
      timestamp: log.timestamp.toISOString(),
    })),
  });
});

export default router;
