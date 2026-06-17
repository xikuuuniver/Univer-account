import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { db, linkedAppsTable, activityLogTable } from "@workspace/db";
import { UnlinkAppParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/linked-apps", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const apps = await db.select().from(linkedAppsTable).where(eq(linkedAppsTable.userId, userId));

  res.json(apps.map(app => ({
    ...app,
    connectedAt: app.connectedAt.toISOString(),
  })));
});

router.delete("/linked-apps/:id", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UnlinkAppParams.safeParse({ id: parseInt(rawId, 10) });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [deleted] = await db
    .delete(linkedAppsTable)
    .where(and(eq(linkedAppsTable.id, parsed.data.id), eq(linkedAppsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Linked app not found" });
    return;
  }

  await db.insert(activityLogTable).values({
    userId,
    action: "App unlinked",
    detail: `Disconnected ${deleted.appName}`,
  });

  res.sendStatus(204);
});

export default router;
