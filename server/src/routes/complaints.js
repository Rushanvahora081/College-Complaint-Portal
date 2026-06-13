import { Router } from "express";
import PDFDocument from "pdfkit";
import { prisma } from "../db.js";
import { authRequired, requireRoles } from "../middleware/auth.js";
import { upload } from "../upload.js";

const router = Router();

const CATEGORIES = [
  "Electricity",
  "Cleanliness",
  "Faculty",
  "Hostel",
  "Infrastructure",
  "Other",
];

router.post(
  "/",
  authRequired,
  requireRoles("STUDENT"),
  upload.single("file"),
  async (req, res) => {
    const { title, description, category, priority } = req.body;
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: "Title and description required" });
    }
    const cat = CATEGORIES.includes(category) ? category : "Other";
    const pr = ["LOW", "MEDIUM", "HIGH"].includes(priority) ? priority : "MEDIUM";

    const complaint = await prisma.complaint.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        category: cat,
        priority: pr,
        studentId: req.userId,
      },
    });

    if (req.file) {
      await prisma.attachment.create({
        data: {
          complaintId: complaint.id,
          filename: req.file.originalname,
          storedName: req.file.filename,
          mimeType: req.file.mimetype,
        },
      });
    }

    res.status(201).json({ complaint: await fullComplaint(complaint.id) });
  }
);

async function fullComplaint(id) {
  return prisma.complaint.findUnique({
    where: { id },
    include: {
      student: { select: { id: true, name: true, email: true } },
      assignedHelper: { select: { id: true, name: true, email: true } },
      attachments: true,
      comments: {
        include: { user: { select: { id: true, name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
      feedback: true,
    },
  });
}

router.get("/mine", authRequired, requireRoles("STUDENT"), async (req, res) => {
  const list = await prisma.complaint.findMany({
    where: { studentId: req.userId },
    orderBy: { createdAt: "desc" },
    include: {
      attachments: true,
      assignedHelper: { select: { name: true, email: true } },
      feedback: true,
    },
  });
  res.json({ complaints: list });
});

router.get(
  "/:id/report.pdf",
  authRequired,
  async (req, res) => {
    const c = await fullComplaint(req.params.id);
    if (!c) return res.status(404).json({ error: "Not found" });

    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    const allowed =
      user.role === "ADMIN" ||
      (user.role === "STUDENT" && c.studentId === req.userId) ||
      (user.role === "HELPER" && c.assignedHelperId === req.userId);
    if (!allowed) return res.status(403).json({ error: "Forbidden" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="complaint-${c.id.slice(0, 8)}.pdf"`
    );

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);
    doc.fontSize(18).text("Complaint Report", { underline: true });
    doc.moveDown();
    doc.fontSize(11).text(`Title: ${c.title}`);
    doc.text(`Status: ${c.status}`);
    doc.text(`Category: ${c.category}`);
    doc.text(`Priority: ${c.priority}`);
    doc.text(`Student: ${c.student.name} (${c.student.email})`);
    if (c.assignedHelper) {
      doc.text(`Assigned helper: ${c.assignedHelper.name}`);
    }
    doc.moveDown();
    doc.text("Description:", { underline: true });
    doc.text(c.description, { align: "left" });
    doc.moveDown();
    doc.text(`Created: ${c.createdAt.toISOString()}`);
    doc.text(`Updated: ${c.updatedAt.toISOString()}`);
    if (c.comments?.length) {
      doc.moveDown();
      doc.text("Comments:", { underline: true });
      for (const com of c.comments) {
        doc.text(`[${com.user.name}] ${com.body}`);
      }
    }
    if (c.feedback) {
      doc.moveDown();
      doc.text(`Feedback rating: ${c.feedback.rating}/5`);
      if (c.feedback.comment) doc.text(c.feedback.comment);
    }
    doc.end();
  }
);

router.get("/:id", authRequired, async (req, res) => {
  const c = await fullComplaint(req.params.id);
  if (!c) return res.status(404).json({ error: "Not found" });

  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (user.role === "STUDENT" && c.studentId !== req.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }
  if (user.role === "HELPER" && c.assignedHelperId !== req.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }
  res.json({ complaint: c });
});

router.post(
  "/:id/feedback",
  authRequired,
  requireRoles("STUDENT"),
  async (req, res) => {
    const { rating, comment } = req.body;
    const r = Number(rating);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return res.status(400).json({ error: "Rating 1-5 required" });
    }
    const c = await prisma.complaint.findUnique({
      where: { id: req.params.id },
    });
    if (!c || c.studentId !== req.userId) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    if (c.status !== "RESOLVED") {
      return res.status(400).json({ error: "Feedback only after resolution" });
    }
    const existing = await prisma.feedback.findUnique({
      where: { complaintId: c.id },
    });
    if (existing) {
      return res.status(400).json({ error: "Feedback already submitted" });
    }
    const fb = await prisma.feedback.create({
      data: {
        complaintId: c.id,
        studentId: req.userId,
        rating: r,
        comment: comment?.trim() || null,
      },
    });
    res.status(201).json({ feedback: fb });
  }
);

export default router;
export { CATEGORIES, fullComplaint };
