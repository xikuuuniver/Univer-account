import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable, personalInfoTable, securitySettingsTable, privacySettingsTable, userProfilesTable, linkedAppsTable, activityLogTable } from "@workspace/db";
import {
  RegisterUserBody,
  LoginUserBody,
  CheckUsernameQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password, firstName, lastName, country, gender, birthday, username, avatarBase64, bio } = parsed.data;

  const existingUser = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existingUser.length > 0) {
    res.status(409).json({ error: "An account with this email already exists" });
    return;
  }

  const existingUsername = await db.select().from(usersTable).where(eq(usersTable.username, username ?? "")).limit(1);
  if (existingUsername.length > 0) {
    res.status(409).json({ error: "This username is already taken" });
    return;
  }

  const finalUsername = username ?? email.split("@")[0];
  const passwordHash = await bcrypt.hash(password, 12);

  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    username: finalUsername,
  }).returning();

  await db.insert(personalInfoTable).values({
    userId: user.id,
    firstName,
    lastName,
    email,
    country: country ?? null,
    gender: gender ?? null,
    birthday: birthday ?? null,
  });

  await db.insert(securitySettingsTable).values({
    userId: user.id,
    lastPasswordChange: new Date().toISOString(),
  });

  await db.insert(privacySettingsTable).values({
    userId: user.id,
  });

  const avatarUrl = avatarBase64 ? `data:image/jpeg;base64,${avatarBase64.replace(/^data:image\/[a-z]+;base64,/, "")}` : null;

  await db.insert(userProfilesTable).values({
    userId: user.id,
    username: finalUsername,
    bio: bio ?? null,
    avatarUrl,
  });

  await db.insert(linkedAppsTable).values([
    { userId: user.id, appName: "Google", appIcon: "google", permissions: "Read profile, Email" },
    { userId: user.id, appName: "GitHub", appIcon: "github", permissions: "Read repositories" },
  ]);

  await db.insert(activityLogTable).values({
    userId: user.id,
    action: "Account created",
    detail: "Welcome to Univer!",
  });

  req.session.userId = user.id;

  res.status(201).json({
    userId: user.id,
    email: user.email,
    username: finalUsername,
    firstName,
    lastName,
    avatarUrl,
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, user.id)).limit(1);
  const [personalInfo] = await db.select().from(personalInfoTable).where(eq(personalInfoTable.userId, user.id)).limit(1);

  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "Unknown";
  const ua = req.headers["user-agent"] || "";
  const deviceName = ua.includes("Mobile") ? "Mobile Browser" : ua.includes("Chrome") ? "Chrome Browser" : ua.includes("Firefox") ? "Firefox Browser" : ua.includes("Safari") ? "Safari Browser" : "Web Browser";

  await db.insert(activityLogTable).values({
    userId: user.id,
    action: "Signed in",
    detail: "Successful login",
    deviceName,
    ipAddress: ip,
  });

  req.session.userId = user.id;

  res.json({
    userId: user.id,
    email: user.email,
    username: user.username,
    firstName: personalInfo?.firstName ?? "",
    lastName: personalInfo?.lastName ?? "",
    avatarUrl: profile?.avatarUrl ?? null,
  });
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {
    res.json({ message: "Logged out successfully" });
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId)).limit(1);
  const [personalInfo] = await db.select().from(personalInfoTable).where(eq(personalInfoTable.userId, userId)).limit(1);

  res.json({
    userId: user.id,
    email: user.email,
    username: user.username,
    firstName: personalInfo?.firstName ?? "",
    lastName: personalInfo?.lastName ?? "",
    avatarUrl: profile?.avatarUrl ?? null,
  });
});

router.get("/auth/check-username", async (req, res): Promise<void> => {
  const parsed = CheckUsernameQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  res.json({ available: existing.length === 0 });
});

export default router;
