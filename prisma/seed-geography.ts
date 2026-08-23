// JHAMELA — seed administrative geography (divisions, districts, upazilas)
// Canonical Bangladesh administrative hierarchy. Real geography, no fabrication.
// Run: bunx tsx prisma/seed-geography.ts

import { PrismaClient } from "@prisma/client";
import { seedDivisions, seedDistricts, seedUpazilas } from "../src/lib/admin-geography";

const prisma = new PrismaClient();

async function main() {
  console.log("🗺️  Seeding Bangladesh administrative geography...");

  // Divisions
  for (const d of seedDivisions) {
    await prisma.division.upsert({
      where: { slug: d.slug },
      update: {
        nameBn: d.nameBn, nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
      create: {
        slug: d.slug, nameBn: d.nameBn, nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
    });
  }
  console.log(`  ✓ ${seedDivisions.length} divisions`);

  // Districts
  let districtCount = 0;
  for (const d of seedDistricts) {
    const division = await prisma.division.findUnique({ where: { slug: d.divisionSlug } });
    if (!division) {
      console.warn(`  ⚠ division not found for district ${d.slug}: ${d.divisionSlug}`);
      continue;
    }
    await prisma.district.upsert({
      where: { slug: d.slug },
      update: {
        divisionId: division.id,
        nameBn: d.nameBn, nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
      create: {
        slug: d.slug, divisionId: division.id,
        nameBn: d.nameBn, nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
    });
    districtCount++;
  }
  console.log(`  ✓ ${districtCount} districts`);

  // Upazilas
  let upazilaCount = 0;
  for (const u of seedUpazilas) {
    const district = await prisma.district.findUnique({ where: { slug: u.districtSlug } });
    if (!district) {
      console.warn(`  ⚠ district not found for upazila ${u.slug}: ${u.districtSlug}`);
      continue;
    }
    await prisma.upazila.upsert({
      where: { slug: u.slug },
      update: {
        districtId: district.id,
        nameBn: u.nameBn, nameEn: u.nameEn,
        active: true,
      },
      create: {
        slug: u.slug, districtId: district.id,
        nameBn: u.nameBn, nameEn: u.nameEn,
        active: true,
      },
    });
    upazilaCount++;
  }
  console.log(`  ✓ ${upazilaCount} upazilas`);
  console.log("✅ Geography seed complete.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
