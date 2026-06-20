import { Router, type IRouter } from "express";
import { db, FieldValue } from "../lib/firebase.js";
import { verifyToken } from "../middleware/verify-token.js";

const router: IRouter = Router();

router.get("/linked-apps", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const snap = await db.collection(`users/${uid}/linkedApps`).orderBy("connectedAt").get();
  res.json(
    snap.docs.map((doc) => {
      const d = doc.data();
      const ts = d["connectedAt"];
      return {
        id: doc.id,
        userId: uid,
        appName: d["appName"] ?? "",
        appIcon: d["appIcon"] ?? null,
        permissions: d["permissions"] ?? null,
        connectedAt: ts && typeof ts.toDate === "function" ? ts.toDate().toISOString() : new Date().toISOString(),
      };
    })
  );
});

router.delete("/linked-apps/:id", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const id = req.params.id as string;
  if (!id) { res.status(400).json({ error: "Invalid app id" }); return; }

  const ref = db.doc(`users/${uid}/linkedApps/${id}`);
  const doc = await ref.get();
  if (!doc.exists) { res.status(404).json({ error: "Linked app not found" }); return; }

  const appName = doc.data()?.["appName"] ?? "App";
  await ref.delete();

  await db.collection(`users/${uid}/activityLog`).add({
    action: "App unlinked", detail: `Disconnected ${appName}`,
    deviceName: null, ipAddress: null, location: null, timestamp: FieldValue.serverTimestamp(),
  });

  res.sendStatus(204);
});

export default router;
