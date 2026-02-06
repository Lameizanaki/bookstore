import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { prisma } from "./utils/prisma";

dotenv.config();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@demo.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin123!";

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        name: "Admin",
        email: adminEmail,
        passwordHash,
        role: "ADMIN",
      },
    });
    console.log("✅ Admin created:", adminEmail, adminPassword);
  } else {
    console.log("ℹ️ Admin already exists:", adminEmail);
  }

  const count = await prisma.book.count();
  if (count === 0) {
    await prisma.book.createMany({
      data: [
        {
          title: "Atomic Habits",
          author: "James Clear",
          description: "A practical guide to building good habits and breaking bad ones.",
          price: 12.99,
          imageUrl: "https://images-na.ssl-images-amazon.com/images/I/91bYsX41DVL.jpg",
        },
        {
          title: "Clean Code",
          author: "Robert C. Martin",
          description: "A handbook of agile software craftsmanship.",
          price: 29.99,
          imageUrl: "https://images-na.ssl-images-amazon.com/images/I/41SH-SvWPxL.jpg",
        },
        {
          title: "The Pragmatic Programmer",
          author: "Andrew Hunt & David Thomas",
          description: "Timeless tips for programmers to improve their craft.",
          price: 24.5,
          imageUrl: "https://images-na.ssl-images-amazon.com/images/I/51A5b9S9pJL.jpg",
        },
      ],
    });
    console.log("✅ Seed books created");
  } else {
    console.log("ℹ️ Books already exist");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
