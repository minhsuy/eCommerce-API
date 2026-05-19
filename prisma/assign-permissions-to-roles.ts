import * as dotenv from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';
import { HTTPMethod } from 'generated/prisma/enums';

dotenv.config();

// ─────────────────────────────────────────────────────────────────────────────
// ROLE NAMES
// ─────────────────────────────────────────────────────────────────────────────
const RoleName = {
  Admin: 'ADMIN',
  Client: 'CLIENT',
  Seller: 'SELLER',
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// PERMISSION RULES
// ─────────────────────────────────────────────────────────────────────────────
type PermissionRule = {
  module: string;
  methods: HTTPMethod[] | ['*'];
};

const ROLE_RULES: Record<string, PermissionRule[]> = {
  // ── CLIENT (Khách hàng) ───────────────────────────────────────────────────
  // Chỉ được xem public data (read-only)
  [RoleName.Client]: [
    { module: 'auth', methods: ['*'] },
    { module: 'languages', methods: [HTTPMethod.GET] },
    { module: 'profile', methods: ['*'] },
    // Brands, Categories: chỉ GET (xem danh sách, detail)
    { module: 'brands', methods: [HTTPMethod.GET] },
    { module: 'categories', methods: [HTTPMethod.GET] },
    { module: 'brand-translations', methods: [HTTPMethod.GET] },
    { module: 'category-translations', methods: [HTTPMethod.GET] },
    // Products: chỉ GET public routes (/products, /products/:id)
    { module: 'products', methods: [HTTPMethod.GET] },
  ],

  // ── SELLER (Người bán hàng) ───────────────────────────────────────────────
  // Được xem tất cả + full quyền manage products (CRUD /manage/products)
  [RoleName.Seller]: [
    { module: 'auth', methods: ['*'] },
    { module: 'languages', methods: [HTTPMethod.GET] },
    { module: 'profile', methods: ['*'] },
    // Brands, Categories: chỉ GET
    { module: 'brands', methods: [HTTPMethod.GET] },
    { module: 'categories', methods: [HTTPMethod.GET] },
    { module: 'brand-translations', methods: [HTTPMethod.GET] },
    { module: 'category-translations', methods: [HTTPMethod.GET] },
    // Products: cả public routes lẫn manage routes
    { module: 'products', methods: ['*'] },
    { module: 'manage', methods: ['*'] },
  ],
};

function getModule(path: string): string {
  const segment = path.split('/').filter(Boolean)[0] ?? 'general';
  return segment.toLowerCase();
}

function matchesRule(
  permission: { path: string; method: HTTPMethod },
  rules: PermissionRule[],
): boolean {
  const mod = getModule(permission.path);

  return rules.some((rule) => {
    const moduleMatch = rule.module === '*' || rule.module === mod;
    const methodMatch =
      rule.methods[0] === '*' ||
      (rule.methods as HTTPMethod[]).includes(permission.method);
    return moduleMatch && methodMatch;
  });
}

async function main() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL as string,
  });
  const prisma = new PrismaClient({ adapter });

  console.log('\n🚀  Bắt đầu assign permissions → roles...\n');

  const allPermissions = await prisma.permission.findMany({
    where: { deletedAt: null },
    select: { id: true, path: true, method: true, name: true },
  });

  if (allPermissions.length === 0) {
    console.warn('⚠️  Không có permission nào trong DB.');
    await prisma.$disconnect();
    return;
  }

  const allRoles = await prisma.role.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true },
  });

  for (const role of allRoles) {
    let targetPermissionIds: number[];

    if (role.name === RoleName.Admin) {
      targetPermissionIds = allPermissions.map((p) => p.id);
    } else {
      const rules = ROLE_RULES[role.name];

      if (!rules || rules.length === 0) {
        continue;
      }

      targetPermissionIds = allPermissions
        .filter((p) => matchesRule({ path: p.path, method: p.method }, rules))
        .map((p) => p.id);
    }

    await prisma.role.update({
      where: { id: role.id },
      data: {
        permissions: {
          set: targetPermissionIds.map((id) => ({ id })),
        },
      },
    });

    console.log(
      `  ✅  [${role.name}]  →  Đã gán ${targetPermissionIds.length} / ${allPermissions.length} permissions`,
    );
  }

  console.log('\n✨  Hoàn tất assign permissions!\n');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error('❌  Assign thất bại:', e);
  process.exit(1);
});
