import { Router, type IRouter } from "express";
import { db, auth, FieldValue } from "../lib/firebase.js";
import { verifyToken } from "../middleware/verify-token.js";
import { UpdateSecuritySettingsBody, ChangePasswordBody } from "@workspace/api-zod";

const router: IRouter = Router();
const FIREBASE_API_KEY = "AIzaSyBUTCwcOYKMXb6Poam8PWmHtnMUKI8ZJRk";

function tsToIso(ts: unknown): string {
  if (ts && typeof (ts as any).toDate === "function") return (ts as any).toDate().toISOString();
  return new Date().toISOString();
}

router.get("/security", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const doc = await db.doc(`securitySettings/${uid}`).get();
  if (!doc.exists) { res.status(404).json({ error: "Security settings not found" }); return; }
  const d = doc.data()!;
  res.json({
    id: uid, userId: uid,
    twoFactorEnabled: d["twoFactorEnabled"] ?? false,
    loginNotifications: d["loginNotifications"] ?? false,
    sessionTimeout: d["sessionTimeout"] ?? 30,
    lastPasswordChange: d["lastPasswordChange"] ?? null,
    trustedDevicesCount: d["trustedDevicesCount"] ?? 0,
    recoveryEmail: d["recoveryEmail"] ?? null,
    recoveryPhone: d["recoveryPhone"] ?? null,
    backupCodesGenerated: d["backupCodesGenerated"] ?? false,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

router.patch("/security", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const parsed = UpdateSecuritySettingsBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  await db.doc(`securitySettings/${uid}`).update({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() });
  await db.collection(`users/${uid}/activityLog`).add({
    action: "Security settings updated", detail: "Sign-in preferences changed",
    deviceName: null, ipAddress: null, location: null, timestamp: FieldValue.serverTimestamp(),
  });

  const updated = await db.doc(`securitySettings/${uid}`).get();
  const d = updated.data()!;
  res.json({
    id: uid, userId: uid,
    twoFactorEnabled: d["twoFactorEnabled"] ?? false,
    loginNotifications: d["loginNotifications"] ?? false,
    sessionTimeout: d["sessionTimeout"] ?? 30,
    lastPasswordChange: d["lastPasswordChange"] ?? null,
    trustedDevicesCount: d["trustedDevicesCount"] ?? 0,
    recoveryEmail: d["recoveryEmail"] ?? null,
    recoveryPhone: d["recoveryPhone"] ?? null,
    backupCodesGenerated: d["backupCodesGenerated"] ?? false,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

router.post("/security/change-password", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const parsed = ChangePasswordBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { currentPassword, newPassword } = parsed.data;

  // Get user email to verify current password via Firebase REST API
  const firebaseUser = await auth.getUser(uid);
  const email = firebaseUser.email;
  if (!email) { res.status(400).json({ error: "Account has no email" }); return; }

  const verifyResp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: currentPassword, returnSecureToken: false }),
    }
  );
  if (!verifyResp.ok) {
    res.status(400).json({ error: "Current password is incorrect" });
    return;
  }

  await auth.updateUser(uid, { password: newPassword });

  await Promise.all([
    db.doc(`securitySettings/${uid}`).update({ lastPasswordChange: new Date().toISOString(), updatedAt: FieldValue.serverTimestamp() }),
    db.collection(`users/${uid}/activityLog`).add({
      action: "Password changed", detail: "Account password was updated",
      deviceName: null, ipAddress: null, location: null, timestamp: FieldValue.serverTimestamp(),
    }),
  ]);

  res.json({ message: "Password changed successfully" });
});

export default router;
