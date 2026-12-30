import { hashPassword } from "better-auth/crypto";

export async function provisionAdmin(prisma) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured together.");
  }

  if (!adminEmail || !adminPassword) return null;

  if (adminPassword.length < 12 || adminPassword.length > 128) {
    throw new Error("ADMIN_PASSWORD must contain between 12 and 128 characters.");
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: process.env.ADMIN_NAME?.trim() || "Sale’s FCE Admin",
      emailVerified: true,
      role: "admin",
    },
    create: {
      email: adminEmail,
      name: process.env.ADMIN_NAME?.trim() || "Sale’s FCE Admin",
      emailVerified: true,
      role: "admin",
    },
  });
  const passwordHash = await hashPassword(adminPassword);

  await prisma.account.upsert({
    where: {
      providerId_accountId: {
        providerId: "credential",
        accountId: admin.id,
      },
    },
    update: { userId: admin.id, password: passwordHash },
    create: {
      providerId: "credential",
      accountId: admin.id,
      userId: admin.id,
      password: passwordHash,
    },
  });

  return admin;
}
