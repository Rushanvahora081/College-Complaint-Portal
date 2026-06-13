import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { JWT_SECRET, ADMIN_REGISTER_SECRET } from "../config.js";
import { authRequired } from "../middleware/auth.js";
import { isValidEmail, passwordStrength } from "../utils/validation.js";

const router = Router();

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function publicUser(u) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    createdAt: u.createdAt,
  };
}

/** POST body: { email } — generates 6-digit OTP (dev: returned in response if no SMTP) */
router.post("/otp/request", async (req, res) => {
  const { email } = req.body;
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Valid email required" });
  }
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await prisma.otpVerification.create({
    data: { email: email.trim().toLowerCase(), code, expiresAt },
  });
  // In production, send email; for demo we return code when NODE_ENV is not production
  const devHint =
    process.env.NODE_ENV !== "production" ? { devOtp: code } : {};
  res.json({ message: "OTP sent", ...devHint });
});

router.post("/otp/verify", async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: "Email and code required" });
  }
  const row = await prisma.otpVerification.findFirst({
    where: {
      email: email.trim().toLowerCase(),
      code: String(code),
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });
  if (!row) {
    return res.status(400).json({ error: "Invalid or expired OTP" });
  }
  await prisma.otpVerification.update({
    where: { id: row.id },
    data: { used: true },
  });
  res.json({ verified: true });
});

async function registerWithRole(req, res, role, requireOtp) {
  const { email, password, name, phone, adminRegisterSecret } = req.body;

  const submittedSecret = String(adminRegisterSecret ?? "").trim();
  if (role === "ADMIN" && submittedSecret !== ADMIN_REGISTER_SECRET) {
    return res.status(403).json({ error: "Invalid admin registration secret" });
  }

  if (!name?.trim()) {
    return res.status(400).json({ error: "Name is required" });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Valid email required" });
  }
  const pwErr = passwordStrength(password);
  if (pwErr) {
    return res.status(400).json({ error: pwErr });
  }

  if (requireOtp && role === "STUDENT") {
    const verified = await prisma.otpVerification.findFirst({
      where: {
        email: email.trim().toLowerCase(),
        used: true,
        createdAt: { gt: new Date(Date.now() - 30 * 60 * 1000) },
      },
      orderBy: { createdAt: "desc" },
    });
    if (!verified) {
      return res.status(400).json({ error: "Verify your email with OTP before registering" });
    }
  }

  const existing = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: email.trim().toLowerCase(),
      passwordHash,
      name: name.trim(),
      phone: phone?.trim() || null,
      role,
    },
  });

  const token = signToken(user);
  res.status(201).json({ user: publicUser(user), token });
}

router.post("/register/student", (req, res) =>
  registerWithRole(req, res, "STUDENT", true)
);

router.post("/register/helper", (req, res) =>
  registerWithRole(req, res, "HELPER", false)
);

router.post("/register/admin", (req, res) =>
  registerWithRole(req, res, "ADMIN", false)
);

function loginHandler(expectedRole) {
  return async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    if (user.role !== expectedRole) {
      return res.status(401).json({ error: "Use the correct login page for your role" });
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = signToken(user);
    res.json({ user: publicUser(user), token });
  };
}

router.post("/login/student", loginHandler("STUDENT"));
router.post("/login/admin", loginHandler("ADMIN"));
router.post("/login/helper", loginHandler("HELPER"));

router.get("/me", authRequired, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user || !user.isActive) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ user: publicUser(user) });
});

export default router;
