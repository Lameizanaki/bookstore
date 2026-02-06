import { Router, Request, Response } from "express";
import { prisma } from "../utils/prisma";
import { requireAuth, requireAdmin } from "../middlewares/auth";

export const booksRouter = Router();
// All book routes require login
booksRouter.use(requireAuth);

// GET /books (USER + ADMIN)
booksRouter.get("/", async (_req, res) => {
  const books = await prisma.book.findMany({ orderBy: { createdAt: "desc" } });
  return res.json({ books });
});

// POST /books (ADMIN only)
booksRouter.post("/", requireAdmin, async (req, res) => {
  const { title, author, description, price, imageUrl } = req.body as {
    title?: string;
    author?: string;
    description?: string;
    price?: number;
    imageUrl?: string;
  };

  if (!title || !author || !description || typeof price !== "number" || !imageUrl) {
    return res
      .status(400)
      .json({ message: "title, author, description, price, imageUrl are required" });
  }

  const book = await prisma.book.create({
    data: { title, author, description, price, imageUrl },
  });

  return res.json({ book });
});

// PUT /books/:id (ADMIN only)
booksRouter.put("/:id", requireAdmin, async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "Missing id" });

  const { title, author, description, price, imageUrl } = req.body as {
    title?: string;
    author?: string;
    description?: string;
    price?: number;
    imageUrl?: string;
  };

  try {
    const book = await prisma.book.update({
      where: { id },
      data: {
        ...(title ? { title } : {}),
        ...(author ? { author } : {}),
        ...(description ? { description } : {}),
        ...(typeof price === "number" ? { price } : {}),
        ...(imageUrl ? { imageUrl } : {}),
      },
    });

    return res.json({ book });
  } catch {
    return res.status(404).json({ message: "Book not found" });
  }
});



// DELETE /books/:id (ADMIN only)
booksRouter.delete("/:id", requireAdmin, async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "Missing id" });

  try {
    await prisma.book.delete({ where: { id } });
    return res.json({ message: "Deleted" });
  } catch {
    return res.status(404).json({ message: "Book not found" });
  }
});

