// JHAMELA — database seed script.
// Seeds canonical taxonomy ONLY (categories, services, service aliases, locations).
// NEVER seeds fake community reports. (AGENTS.md §15, IMPLEMENTATION_PLAN.md Phase 2)

import { PrismaClient } from "@prisma/client";
import { seedCategories, seedServices, seedLocations } from "../src/lib/seed-data";

const prisma = new PrismaClient();

function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}

async function main() {
  console.log("🌱 Seeding JHAMELA canonical taxonomy...");

  // Categories
  for (const c of seedCategories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { nameBn: c.nameBn, nameEn: c.nameEn, active: true },
      create: { slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn, active: true },
    });
  }
  console.log(`  ✓ ${seedCategories.length} categories`);

  // Services + aliases
  let serviceCount = 0;
  let aliasCount = 0;
  for (const s of seedServices) {
    const category = await prisma.category.findUnique({ where: { slug: s.categorySlug } });
    if (!category) {
      console.warn(`  ⚠ category not found for service ${s.slug}: ${s.categorySlug}`);
      continue;
    }
    const created = await prisma.service.upsert({
      where: { slug: s.slug },
      update: {
        nameBn: s.nameBn,
        nameEn: s.nameEn,
        categoryId: category.id,
        descriptionBn: s.descriptionBn,
        descriptionEn: s.descriptionEn,
        officialInfoUrl: s.officialInfoUrl ?? null,
        active: true,
      },
      create: {
        slug: s.slug,
        nameBn: s.nameBn,
        nameEn: s.nameEn,
        categoryId: category.id,
        descriptionBn: s.descriptionBn,
        descriptionEn: s.descriptionEn,
        officialInfoUrl: s.officialInfoUrl ?? null,
        active: true,
      },
    });
    serviceCount++;

    // Aliases — include the canonical names themselves as aliases for robust search
    const allAliases: { locale: string; alias: string }[] = [
      { locale: "bn", alias: s.nameBn },
      { locale: "en", alias: s.nameEn },
      ...s.aliases.bn.map((a) => ({ locale: "bn", alias: a })),
      ...s.aliases.en.map((a) => ({ locale: "en", alias: a })),
    ];
    // Dedup by normalized
    const seen = new Set<string>();
    for (const a of allAliases) {
      const norm = normalize(a.alias);
      if (!norm || seen.has(`${a.locale}:${norm}`)) continue;
      seen.add(`${a.locale}:${norm}`);
      await prisma.serviceAlias.upsert({
        where: { serviceId_locale_aliasNorm: { serviceId: created.id, locale: a.locale, aliasNorm: norm } },
        update: { alias: a.alias },
        create: { serviceId: created.id, locale: a.locale, alias: a.alias, aliasNorm: norm },
      });
      aliasCount++;
    }
  }
  console.log(`  ✓ ${serviceCount} services, ${aliasCount} aliases`);

  // Locations
  let locationCount = 0;
  for (const l of seedLocations) {
    await prisma.location.upsert({
      where: { slug: l.slug },
      update: {
        countryCode: l.countryCode,
        division: l.division,
        divisionBn: l.divisionBn,
        district: l.district,
        districtBn: l.districtBn,
        cityArea: l.cityArea ?? null,
        active: true,
      },
      create: {
        slug: l.slug,
        countryCode: l.countryCode,
        division: l.division,
        divisionBn: l.divisionBn,
        district: l.district,
        districtBn: l.districtBn,
        cityArea: l.cityArea ?? null,
        active: true,
      },
    });
    locationCount++;
  }
  console.log(`  ✓ ${locationCount} locations`);

  console.log("✅ Seed complete. No fake reports added.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
