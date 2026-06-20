import { Router, type IRouter } from "express";
import { db, FieldValue } from "../lib/firebase.js";
import { verifyToken } from "../middleware/verify-token.js";
import { UpdatePersonalInfoBody } from "@workspace/api-zod";

const router: IRouter = Router();

function tsToIso(ts: unknown): string {
  if (ts && typeof (ts as any).toDate === "function") return (ts as any).toDate().toISOString();
  return new Date().toISOString();
}

router.get("/personal-info", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const doc = await db.doc(`personalInfo/${uid}`).get();
  if (!doc.exists) { res.status(404).json({ error: "Personal info not found" }); return; }
  const d = doc.data()!;
  res.json({
    id: uid, userId: uid,
    firstName: d["firstName"] ?? "", lastName: d["lastName"] ?? "", email: d["email"] ?? "",
    phoneNumber: d["phoneNumber"] ?? null, country: d["country"] ?? null, gender: d["gender"] ?? null,
    birthday: d["birthday"] ?? null, language: d["language"] ?? null, timezone: d["timezone"] ?? null,
    homeAddress: d["homeAddress"] ?? null, workAddress: d["workAddress"] ?? null, otherAddresses: d["otherAddresses"] ?? null,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

router.patch("/personal-info", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;
  const parsed = UpdatePersonalInfoBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  await db.doc(`personalInfo/${uid}`).update({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() });
  await db.collection(`users/${uid}/activityLog`).add({
    action: "Personal information updated", detail: "Profile details changed",
    deviceName: null, ipAddress: null, location: null, timestamp: FieldValue.serverTimestamp(),
  });

  const updated = await db.doc(`personalInfo/${uid}`).get();
  const d = updated.data()!;
  res.json({
    id: uid, userId: uid,
    firstName: d["firstName"] ?? "", lastName: d["lastName"] ?? "", email: d["email"] ?? "",
    phoneNumber: d["phoneNumber"] ?? null, country: d["country"] ?? null, gender: d["gender"] ?? null,
    birthday: d["birthday"] ?? null, language: d["language"] ?? null, timezone: d["timezone"] ?? null,
    homeAddress: d["homeAddress"] ?? null, workAddress: d["workAddress"] ?? null, otherAddresses: d["otherAddresses"] ?? null,
    updatedAt: tsToIso(d["updatedAt"]),
  });
});

export default router;
