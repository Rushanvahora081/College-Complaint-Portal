import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import { authRequired, requireRoles } from "../middleware/auth.js";
import { CATEGORIES } from "./complaints.js";
import { isValidEmail, passwordStrength } from "../utils/validation.js";

const router = Router();

router.use(authRequired, requireRoles("ADMIN"));

async function notifyUser(userId, message, complaintId) {
  await prisma.notification.create({
    data: { userId, message, complaintId },
  });
}

router.get("/dashboard", async (_req, res) => {
  const [totalUsers, totalComplaints, students, helpers] = await Promise.all([
    prisma.user.count(),
    prisma.complaint.count(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "HELPER" } }),
  ]);
  res.json({
    stats: { totalUsers, totalComplaints, students, helpers },
  });
});

router.get("/complaints", async (req, res) => {
  const { status, category, search, priority } = req.query;
  const where = {};
  if (status && ["PENDING", "IN_PROGRESS", "RESOLVED"].includes(status)) {
    where.status = status;
  }
  if (category && CATEGORIES.includes(category)) {
    where.category = category;
  }
  if (priority && ["LOW", "MEDIUM", "HIGH"].includes(priority)) {
    where.priority = priority;
  }
  if (search?.trim()) {
    const q = search.trim();
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }
  const complaints = await prisma.complaint.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      student: { select: { id: true, name: true, email: true } },
      assignedHelper: { select: { id: true, name: true, email: true } },
      attachments: true,
    },
  });
  res.json({ complaints });
});

router.patch("/complaints/:id", async (req, res) => {
  const { status, assignedHelperId } = req.body;
  const c = await prisma.complaint.findUnique({ where: { id: req.params.id } });
  if (!c) return res.status(404).json({ error: "Not found" });

  const data = {};
  if (status && ["PENDING", "IN_PROGRESS", "RESOLVED"].includes(status)) {
    data.status = status;
  }
  if (assignedHelperId !== undefined) {
    if (assignedHelperId === null || assignedHelperId === "") {
      data.assignedHelperId = null;
    } else {
      const h = await prisma.user.findFirst({
        where: { id: assignedHelperId, role: "HELPER", isActive: true },
      });
      if (!h) return res.status(400).json({ error: "Invalid helper" });
      data.assignedHelperId = assignedHelperId;
    }
  }

  const updated = await prisma.complaint.update({
    where: { id: c.id },
    data,
    include: {
      student: true,
      assignedHelper: true,
    },
  });

  const msg = `Complaint "${updated.title}" status: ${updated.status}`;
  await notifyUser(updated.studentId, msg, updated.id);
  if (updated.assignedHelperId) {
    await notifyUser(
      updated.assignedHelperId,
      `Assigned: ${updated.title} (${updated.status})`,
      updated.id
    );
  }

  res.json({ complaint: updated });
});

router.get("/users", async (req, res) => {
  const role = req.query.role;
  const where = {};
  if (role === "STUDENT" || role === "HELPER") {
    where.role = role;
  }
  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  res.json({ users });
});

router.post("/users", async (req, res) => {
  const { email, password, name, phone, role } = req.body;
  if (role !== "STUDENT" && role !== "HELPER") {
    return res.status(400).json({ error: "Role must be STUDENT or HELPER" });
  }
  if (!name?.trim() || !isValidEmail(email)) {
    return res.status(400).json({ error: "Name and valid email required" });
  }
  const pwErr = passwordStrength(password);
  if (pwErr) return res.status(400).json({ error: pwErr });

  const existing = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (existing) return res.status(409).json({ error: "Email exists" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: email.trim().toLowerCase(),
      passwordHash,
      name: name.trim(),
      phone: phone?.trim() || null,
      role,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });
  res.status(201).json({ user });
});

router.delete("/users/:id", async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ error: "Not found" });
  if (target.role === "ADMIN") {
    return res.status(400).json({ error: "Cannot remove admin" });
  }
  await prisma.user.update({
    where: { id: target.id },
    data: { isActive: false },
  });
  res.json({ ok: true });
});

router.get("/analytics", async (_req, res) => {
  const complaints = await prisma.complaint.findMany({
    select: { category: true, status: true, createdAt: true, priority: true },
  });

  const byCategory = {};
  const byStatus = { PENDING: 0, IN_PROGRESS: 0, RESOLVED: 0 };
  const byPriority = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  const last14Days = {};

  for (const c of complaints) {
    byCategory[c.category] = (byCategory[c.category] || 0) + 1;
    byStatus[c.status]++;
    byPriority[c.priority]++;
    const day = new Date(c.createdAt).toISOString().slice(0, 10);
    last14Days[day] = (last14Days[day] || 0) + 1;
  }

  const trends = Object.entries(last14Days)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, count]) => ({ date, count }));

  res.json({
    byCategory,
    byStatus,
    byPriority,
    trends,
    total: complaints.length,
  });
});

export default router;
