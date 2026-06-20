import { Router, type IRouter } from "express";
import { db, FieldValue } from "../lib/firebase.js";
import { verifyToken } from "../middleware/verify-token.js";
import { UpdateProfileBody, UploadAvatarBody } from "@workspace/api-zod";

const router: IRouter = Router();

function tsToIso(ts: unknown): string {
  if (ts && typeof (ts as any).toDate === "function") return (ts as any).toDate().toISOString();
  return new Date().toISOString();
}

router.get("/profile", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const doc = await db.doc(`userProfiles/${uid}`).get();
  if (!doc.exists) { res.status(404).json({ error: "Profile not found" }); return; }
  const d = doc.data()!;
  res.json({
    id: uid, userId: uid,
    username: d["username"] ?? "",
    bio: d["bio"] ?? null,
    avatarUrl: d["avatarUrl"] ?? null,
    website: d["website"] ?? null,
    socialLinks: d["socialLinks"] ?? null,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

router.patch("/profile", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  await db.doc(`userProfiles/${uid}`).update({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() });
  await db.collection(`users/${uid}/activityLog`).add({
    action: "Profile updated", detail: "Public profile information changed",
    deviceName: null, ipAddress: null, location: null, timestamp: FieldValue.serverTimestamp(),
  });

  const updated = await db.doc(`userProfiles/${uid}`).get();
  const d = updated.data()!;
  res.json({
    id: uid, userId: uid,
    username: d["username"] ?? "",
    bio: d["bio"] ?? null,
    avatarUrl: d["avatarUrl"] ?? null,
    website: d["website"] ?? null,
    socialLinks: d["socialLinks"] ?? null,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

router.post("/profile/upload-avatar", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const parsed = UploadAvatarBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const avatarUrl = `data:image/jpeg;base64,${parsed.data.imageBase64.replace(/^data:image\/[a-z]+;base64,/, "")}`;
  await db.doc(`userProfiles/${uid}`).update({ avatarUrl, updatedAt: FieldValue.serverTimestamp() });
  await db.collection(`users/${uid}/activityLog`).add({
    action: "Profile picture updated", detail: "Avatar image changed",
    deviceName: null, ipAddress: null, location: null, timestamp: FieldValue.serverTimestamp(),
  });
  res.json({ avatarUrl });
});

router.get("/dashboard/summary", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;

  const [profileDoc, infoDoc, secDoc, appsSnap, activitySnap] = await Promise.all([
    db.doc(`userProfiles/${uid}`).get(),
    db.doc(`personalInfo/${uid}`).get(),
    db.doc(`securitySettings/${uid}`).get(),
    db.collection(`users/${uid}/linkedApps`).get(),
    db.collection(`users/${uid}/activityLog`).orderBy("timestamp", "desc").limit(10).get(),
  ]);

  const info = infoDoc.data();
  const profile = profileDoc.data();
  const security = secDoc.data();

  let completedFields = 0;
  const totalFields = 8;
  if (info?.["firstName"]) completedFields++;
  if (info?.["lastName"]) completedFields++;
  if (info?.["email"]) completedFields++;
  if (info?.["phoneNumber"]) completedFields++;
  if (info?.["country"]) completedFields++;
  if (info?.["birthday"]) completedFields++;
  if (profile?.["bio"]) completedFields++;
  if (profile?.["avatarUrl"]) completedFields++;

  let securityScore = 40;
  if (security?.["twoFactorEnabled"]) securityScore += 30;
  if (security?.["loginNotifications"]) securityScore += 15;
  if (security?.["lastPasswordChange"]) securityScore += 15;

  const recentActivity = activitySnap.docs.map((doc) => {
    const d = doc.data();
    const ts = d["timestamp"];
    return {
      id: doc.id,
      action: d["action"] ?? "",
      timestamp: ts && typeof ts.toDate === "function" ? ts.toDate().toISOString() : new Date().toISOString(),
      detail: d["detail"] ?? null,
    };
  });

  res.json({
    profileCompletion: Math.round((completedFields / totalFields) * 100),
    linkedAppsCount: appsSnap.size,
    securityScore,
    recentActivity,
  });
});

export default router;
