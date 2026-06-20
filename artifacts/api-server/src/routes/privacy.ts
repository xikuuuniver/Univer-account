import { Router, type IRouter } from "express";
import { db, FieldValue } from "../lib/firebase.js";
import { verifyToken } from "../middleware/verify-token.js";
import { UpdatePrivacySettingsBody } from "@workspace/api-zod";

const router: IRouter = Router();

function tsToIso(ts: unknown): string {
  if (ts && typeof (ts as any).toDate === "function") return (ts as any).toDate().toISOString();
  return new Date().toISOString();
}

router.get("/privacy", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const doc = await db.doc(`privacySettings/${uid}`).get();
  if (!doc.exists) { res.status(404).json({ error: "Privacy settings not found" }); return; }
  const d = doc.data()!;
  res.json({
    id: uid, userId: uid,
    profileVisibility: d["profileVisibility"] ?? "public",
    activityVisible: d["activityVisible"] ?? true,
    dataSharing: d["dataSharing"] ?? false,
    analyticsEnabled: d["analyticsEnabled"] ?? true,
    marketingEmails: d["marketingEmails"] ?? false,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

router.patch("/privacy", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const parsed = UpdatePrivacySettingsBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  await db.doc(`privacySettings/${uid}`).update({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() });
  await db.collection(`users/${uid}/activityLog`).add({
    action: "Privacy settings updated", detail: "Data & privacy preferences changed",
    deviceName: null, ipAddress: null, location: null, timestamp: FieldValue.serverTimestamp(),
  });

  const updated = await db.doc(`privacySettings/${uid}`).get();
  const d = updated.data()!;
  res.json({
    id: uid, userId: uid,
    profileVisibility: d["profileVisibility"] ?? "public",
    activityVisible: d["activityVisible"] ?? true,
    dataSharing: d["dataSharing"] ?? false,
    analyticsEnabled: d["analyticsEnabled"] ?? true,
    marketingEmails: d["marketingEmails"] ?? false,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

export default router;
