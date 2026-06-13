import { Router } from "express";
import { prisma } from "../db.js";
import { authRequired, requireRoles } from "../middleware/auth.js";

const router = Router();

router.use(authRequired, requireRoles("STUDENT"));

router.get("/dashboard", async (req, res) => {
  const [total, pending, inProgress, resolved] = await Promise.all([
    prisma.complaint.count({ where: { studentId: req.userId } }),
    prisma.complaint.count({
      where: { studentId: req.userId, status: "PENDING" },
    }),
    prisma.complaint.count({
      where: { studentId: req.userId, status: "IN_PROGRESS" },
    }),
    prisma.complaint.count({
      where: { studentId: req.userId, status: "RESOLVED" },
    }),
  ]);
  res.json({
    stats: {
      total,
      pending: pending + inProgress,
      resolved,
      pendingOnly: pending,
      inProgress,
    },
  });
});

router.patch("/profile", async (req, res) => {
  const { name, phone } = req.body;
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: {
      ...(name?.trim() ? { name: name.trim() } : {}),
      phone: phone?.trim() ?? undefined,
    },
    select: { id: true, email: true, name: true, phone: true, role: true },
  });
  res.json({ user });
});

export default router;
