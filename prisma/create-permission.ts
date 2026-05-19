import * as dotenv from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';
import { HTTPMethod } from 'generated/prisma/enums';
import { AppModule } from '../src/app.module';

dotenv.config();

// Map Express method string → Prisma HTTPMethod enum
const METHOD_MAP: Record<string, HTTPMethod> = {
  get: HTTPMethod.GET,
  post: HTTPMethod.POST,
  put: HTTPMethod.PUT,
  delete: HTTPMethod.DELETE,
  patch: HTTPMethod.PATCH,
  options: HTTPMethod.OPTIONS,
  head: HTTPMethod.HEAD,
};

// Derive module name from the first path segment
// e.g.  /auth/login → "Auth"   |   /permissions/:id → "Permissions"
function buildModule(path: string): string {
  const segment = path.split('/').filter(Boolean)[0] ?? 'General';
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

// Unique key dùng để so sánh (khớp với @@unique([path, method]) trong schema)
function routeKey(path: string, method: string): string {
  return `${path}||${method.toUpperCase()}`;
}

async function main() {
  // ── 1. Khởi tạo Prisma client ─────────────────────────────────────────────
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL as string,
  });
  const prisma = new PrismaClient({ adapter });

  // ── 2. Bootstrap NestJS (không listen port) ──────────────────────────────
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.init();

  // ── 3. Introspect toàn bộ routes từ Express router ───────────────────────
  const server = app.getHttpAdapter().getInstance();
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  const layers: any[] = server.router?.stack ?? [];

  type RouteInfo = { path: string; method: string };
  const currentRoutes: RouteInfo[] = [];

  for (const layer of layers) {
    if (!layer.route) continue;

    const path: string = layer.route.path;
    const methodsObj: Record<string, boolean> = layer.route.methods ?? {};
    const methods = Object.keys(methodsObj).filter((m) => methodsObj[m]);

    for (const method of methods) {
      if (METHOD_MAP[method]) {
        currentRoutes.push({ path, method });
      }
    }
  }

  if (currentRoutes.length === 0) {
    console.warn('⚠️  Không tìm thấy route nào. Kiểm tra lại AppModule.');
    await app.close();
    await prisma.$disconnect();
    return;
  }

  console.log(`\n🔍  App hiện có ${currentRoutes.length} route(s).`);

  // ── 4. Lấy toàn bộ permissions đang có trong DB ───────────────────────────
  const dbPermissions = await prisma.permission.findMany({
    where: { deletedAt: null },
    select: { id: true, path: true, method: true },
  });

  console.log(`🗄️   Database đang có ${dbPermissions.length} permission(s).\n`);

  // Build lookup maps
  const currentRouteKeySet = new Set(
    currentRoutes.map(({ path, method }) => routeKey(path, method)),
  );
  const dbPermissionMap = new Map(
    dbPermissions.map((p) => [routeKey(p.path, p.method), p]),
  );

  let created = 0;
  let deleted = 0;
  let skipped = 0;

  // ── 5. Thêm route mới (có trong app, chưa có trong DB) ───────────────────
  console.log('─── Kiểm tra route mới ───────────────────────────────────────');
  for (const { path, method } of currentRoutes) {
    const key = routeKey(path, method);

    if (dbPermissionMap.has(key)) {
      console.log(`  ⏭️   [${method.toUpperCase()}] ${path}  →  Đã tồn tại, bỏ qua`);
      skipped++;
      continue;
    }

    const httpMethod = METHOD_MAP[method];
    await prisma.permission.create({
      data: {
        name: `${method.toUpperCase()} ${path}`,
        description: `${path}-${method.toUpperCase()}`,
        path,
        method: httpMethod,
        module: buildModule(path),
      },
    });

    console.log(`  ✅  [${method.toUpperCase()}] ${path}  →  Đã tạo mới`);
    created++;
  }

  // ── 6. Xóa route cũ (có trong DB, không còn trong app) ───────────────────
  console.log('\n─── Kiểm tra route đã bị xóa ────────────────────────────────');
  for (const [key, dbPerm] of dbPermissionMap.entries()) {
    if (currentRouteKeySet.has(key)) continue;

    // Soft-delete (dùng deletedAt) nếu schema hỗ trợ, hoặc hard-delete
    await prisma.permission.delete({
      where: { id: dbPerm.id },
    });

    const [path, method] = key.split('||');
    console.log(`  🗑️   [${method}] ${path}  →  Đã xóa khỏi DB`);
    deleted++;
  }

  if (deleted === 0) {
    console.log('  ✔️   Không có route nào cần xóa.');
  }

  // ── 7. Tổng kết ───────────────────────────────────────────────────────────
  console.log(`\n✨  Đồng bộ hoàn tất!`);
  console.log(`   • Tạo mới      : ${created}`);
  console.log(`   • Đã xóa       : ${deleted}`);
  console.log(`   • Giữ nguyên   : ${skipped}`);
  console.log(`   • Tổng route   : ${currentRoutes.length}\n`);

  await app.close();
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error('❌  Sync thất bại:', e);
  process.exit(1);
});
