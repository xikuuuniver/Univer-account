import { Router, type IRouter } from "express";
import { db } from "../lib/firebase.js";
import { verifyToken } from "../middleware/verify-token.js";

const router: IRouter = Router();

router.get("/activity", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const snap = await db
    .collection(`users/${uid}/activityLog`)
    .orderBy("timestamp", "desc")
    .limit(50)
    .get();

  res.json({
    items: snap.docs.map((doc) => {
      const d = doc.data();
      const ts = d["timestamp"];
      return {
        id: doc.id,
        action: d["action"] ?? "",
        detail: d["detail"] ?? null,
        deviceName: d["deviceName"] ?? null,
        ipAddress: d["ipAddress"] ?? null,
        location: d["location"] ?? null,
        timestamp: ts && typeof ts.toDate === "function" ? ts.toDate().toISOString() : new Date().toISOString(),
      };
    }),
  });
});

export default router;
