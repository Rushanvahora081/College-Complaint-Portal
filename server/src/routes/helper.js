import { Router } from "express";
import { prisma } from "../db.js";
import { authRequired, requireRoles } from "../middleware/auth.js";

const router = Router();

router.use(authRequired, requireRoles("HELPER"));

async function notifyUser(userId, message, complaintId) {
  await prisma.notification.create({
    data: { userId, message, complaintId },
  });
}

router.get("/complaints", async (req, res) => {
  const complaints = await prisma.complaint.findMany({
    where: { assignedHelperId: req.userId },
    orderBy: { updatedAt: "desc" },
    include: {
      student: { select: { name: true, email: true } },
      attachments: true,
      comments: {
        include: { user: { select: { name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  res.json({ complaints });
});

router.patch("/complaints/:id/status", async (req, res) => {
  const { status } = req.body;
  if (!["IN_PROGRESS", "RESOLVED"].includes(status)) {
    return res.status(400).json({ error: "Status must be IN_PROGRESS or RESOLVED" });
  }
  const c = await prisma.complaint.findFirst({
    where: { id: req.params.id, assignedHelperId: req.userId },
  });
  if (!c) return res.status(404).json({ error: "Not found or not assigned to you" });
  if (status === "IN_PROGRESS" && !["PENDING", "IN_PROGRESS"].includes(c.status)) {
    return res.status(400).json({ error: "Invalid status transition" });
  }
  if (status === "RESOLVED" && c.status !== "IN_PROGRESS") {
    return res.status(400).json({ error: "Set complaint to In Progress before resolving" });
  }

  const updated = await prisma.complaint.update({
    where: { id: c.id },
    data: { status },
  });

  await notifyUser(
    updated.studentId,
    `Your complaint "${updated.title}" is now ${updated.status.replace("_", " ")}`,
    updated.id
  );

  res.json({ complaint: updated });
});

router.post("/complaints/:id/comments", async (req, res) => {
  const { body } = req.body;
  if (!body?.trim()) {
    return res.status(400).json({ error: "Comment required" });
  }
  const c = await prisma.complaint.findFirst({
    where: { id: req.params.id, assignedHelperId: req.userId },
  });
  if (!c) return res.status(404).json({ error: "Not found or not assigned to you" });

  const comment = await prisma.comment.create({
    data: {
      complaintId: c.id,
      userId: req.userId,
      body: body.trim(),
    },
    include: { user: { select: { name: true, role: true } } },
  });

  await notifyUser(
    c.studentId,
    `New note on "${c.title}" from helper`,
    c.id
  );

  res.status(201).json({ comment });
});

export default router;
