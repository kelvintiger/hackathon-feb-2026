import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding users...");

  const tester = await prisma.user.upsert({
    where: { email: "martinez@demo.knowl.dev" },
    update: {},
    create: {
      id: "tester-1",
      name: "Prof. Martinez",
      email: "martinez@demo.knowl.dev",
      role: "TESTER",
    },
  });

  const alice = await prisma.user.upsert({
    where: { email: "alice@demo.knowl.dev" },
    update: {},
    create: {
      id: "learner-1",
      name: "Alice Chen",
      email: "alice@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@demo.knowl.dev" },
    update: {},
    create: {
      id: "learner-2",
      name: "Bob Kim",
      email: "bob@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: "carol@demo.knowl.dev" },
    update: {},
    create: {
      id: "learner-3",
      name: "Carol Davis",
      email: "carol@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  console.log(`Seed complete: ${tester.name}, ${alice.name}, ${bob.name}, ${carol.name}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
