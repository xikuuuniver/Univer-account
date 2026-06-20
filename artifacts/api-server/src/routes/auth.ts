import { Router, type IRouter } from "express";
import { auth, db, FieldValue } from "../lib/firebase.js";
import { verifyToken } from "../middleware/verify-token.js";
import { RegisterUserBody, CheckUsernameQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function initUserDocs(uid: string, data: {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  country?: string | null;
  gender?: string | null;
  birthday?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
}): Promise<void> {
  const batch = db.batch();

  batch.set(db.doc(`users/${uid}`), {
    email: data.email,
    username: data.username,
    createdAt: FieldValue.serverTimestamp(),
  });

  batch.set(db.doc(`personalInfo/${uid}`), {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    country: data.country ?? null,
    gender: data.gender ?? null,
    birthday: data.birthday ?? null,
    phoneNumber: null,
    language: null,
    timezone: null,
    homeAddress: null,
    workAddress: null,
    otherAddresses: null,
    updatedAt: FieldValue.serverTimestamp(),
  });

  batch.set(db.doc(`securitySettings/${uid}`), {
    twoFactorEnabled: false,
    loginNotifications: false,
    sessionTimeout: 30,
    lastPasswordChange: new Date().toISOString(),
    trustedDevicesCount: 0,
    recoveryEmail: null,
    recoveryPhone: null,
    backupCodesGenerated: false,
    updatedAt: FieldValue.serverTimestamp(),
  });

  batch.set(db.doc(`privacySettings/${uid}`), {
    profileVisibility: "public",
    activityVisible: true,
    dataSharing: false,
    analyticsEnabled: true,
    marketingEmails: false,
    updatedAt: FieldValue.serverTimestamp(),
  });

  batch.set(db.doc(`userProfiles/${uid}`), {
    username: data.username,
    bio: data.bio ?? null,
    avatarUrl: data.avatarUrl ?? null,
    website: null,
    socialLinks: null,
    updatedAt: FieldValue.serverTimestamp(),
  });

  await batch.commit();

  await Promise.all([
    db.collection(`users/${uid}/linkedApps`).add({
      appName: "Google",
      appIcon: "google",
      permissions: "Read profile, Email",
      connectedAt: FieldValue.serverTimestamp(),
    }),
    db.collection(`users/${uid}/linkedApps`).add({
      appName: "GitHub",
      appIcon: "github",
      permissions: "Read repositories",
      connectedAt: FieldValue.serverTimestamp(),
    }),
    db.collection(`users/${uid}/activityLog`).add({
      action: "Account created",
      detail: "Welcome to Univer!",
      deviceName: null,
      ipAddress: null,
      location: null,
      timestamp: FieldValue.serverTimestamp(),
    }),
  ]);
}

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password, firstName, lastName, country, gender, birthday, username, avatarBase64, bio } = parsed.data;

  const finalUsername = username || email.split("@")[0]!.replace(/[^a-zA-Z0-9_]/g, "_");

  // Check username uniqueness
  const snap = await db.collection("users").where("username", "==", finalUsername).limit(1).get();
  if (!snap.empty) {
    res.status(409).json({ error: "This username is already taken" });
    return;
  }

  // Create Firebase Auth user — handles duplicate email check via error code
  let firebaseUser: Awaited<ReturnType<typeof auth.createUser>>;
  try {
    firebaseUser = await auth.createUser({ email, password });
  } catch (err: unknown) {
    const code = (err as any)?.code ?? (err as any)?.errorInfo?.code ?? "";
    if (code.includes("email-already-exists") || code.includes("email-already-in-use")) {
      res.status(409).json({ error: "An account with this email already exists" });
    } else {
      req.log.error({ err, code }, "Firebase createUser failed");
      res.status(500).json({ error: "Failed to create account. Please try again." });
    }
    return;
  }

  const uid = firebaseUser.uid;

  const avatarUrl = avatarBase64
    ? `data:image/jpeg;base64,${avatarBase64.replace(/^data:image\/[a-z]+;base64,/, "")}`
    : null;

  await initUserDocs(uid, { email, username: finalUsername, firstName, lastName, country, gender, birthday, bio, avatarUrl });

  const customToken = await auth.createCustomToken(uid);

  res.status(201).json({
    userId: uid,
    email,
    username: finalUsername,
    firstName,
    lastName,
    avatarUrl,
    customToken,
  });
});

router.post("/auth/login", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;

  const ua = req.headers["user-agent"] || "";
  const deviceName = ua.includes("Mobile")
    ? "Mobile Browser"
    : ua.includes("Chrome")
    ? "Chrome Browser"
    : ua.includes("Firefox")
    ? "Firefox Browser"
    : ua.includes("Safari")
    ? "Safari Browser"
    : "Web Browser";
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "Unknown";

  const [userDoc, infoDoc, profileDoc] = await Promise.all([
    db.doc(`users/${uid}`).get(),
    db.doc(`personalInfo/${uid}`).get(),
    db.doc(`userProfiles/${uid}`).get(),
    db.collection(`users/${uid}/activityLog`).add({
      action: "Signed in",
      detail: "Successful login",
      deviceName,
      ipAddress: ip,
      location: null,
      timestamp: FieldValue.serverTimestamp(),
    }),
  ]);

  if (!userDoc.exists) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  const user = userDoc.data()!;
  const info = infoDoc.data();
  const profile = profileDoc.data();

  res.json({
    userId: uid,
    email: user["email"] ?? "",
    username: user["username"] ?? "",
    firstName: info?.["firstName"] ?? "",
    lastName: info?.["lastName"] ?? "",
    avatarUrl: profile?.["avatarUrl"] ?? null,
  });
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.json({ message: "Logged out successfully" });
});

router.get("/auth/me", verifyToken, async (req, res): Promise<void> => {
  const uid = req.uid!;

  const [userDoc, infoDoc, profileDoc] = await Promise.all([
    db.doc(`users/${uid}`).get(),
    db.doc(`personalInfo/${uid}`).get(),
    db.doc(`userProfiles/${uid}`).get(),
  ]);

  if (!userDoc.exists) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const user = userDoc.data()!;
  const info = infoDoc.data();
  const profile = profileDoc.data();

  res.json({
    userId: uid,
    email: user["email"] ?? "",
    username: user["username"] ?? "",
    firstName: info?.["firstName"] ?? "",
    lastName: info?.["lastName"] ?? "",
    avatarUrl: profile?.["avatarUrl"] ?? null,
  });
});

router.get("/auth/check-username", async (req, res): Promise<void> => {
  const parsed = CheckUsernameQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { username } = parsed.data;
  const snap = await db.collection("users").where("username", "==", username).limit(1).get();
  res.json({ available: snap.empty });
});

export default router;
