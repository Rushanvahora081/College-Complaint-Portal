import { Router } from "express";
import { prisma } from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

router.use(authRequired);

router.get("/", async (req, res) => {
  const list = await prisma.notification.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { complaint: { select: { id: true, title: true, status: true } } },
  });
  res.json({ notifications: list });
});

router.patch("/:id/read", async (req, res) => {
  const n = await prisma.notification.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!n) return res.status(404).json({ error: "Not found" });
  await prisma.notification.update({
    where: { id: n.id },
    data: { read: true },
  });
  res.json({ ok: true });
});

router.post("/read-all", async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.userId, read: false },
    data: { read: true },
  });
  res.json({ ok: true });
});

export default router;
