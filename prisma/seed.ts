// JHAMELA — database seed script.
// Seeds canonical taxonomy ONLY (categories, services, service aliases, locations, divisions, districts, upazilas).
// NEVER seeds fake community reports. (AGENTS.md §15, IMPLEMENTATION_PLAN.md Phase 2)

import { PrismaClient } from "@prisma/client";
import { seedCategories, seedServices, seedLocations } from "../src/lib/seed-data";
import { seedDivisions, seedDistricts, seedUpazilas } from "../src/lib/admin-geography";
import { CLUSTER_TEMPLATES } from "../src/lib/clustering";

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

  // Geography: Divisions
  console.log("🗺️  Seeding Bangladesh administrative geography...");
  for (const d of seedDivisions) {
    await prisma.division.upsert({
      where: { slug: d.slug },
      update: {
        nameBn: d.nameBn,
        nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
      create: {
        slug: d.slug,
        nameBn: d.nameBn,
        nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
    });
  }
  console.log(`  ✓ ${seedDivisions.length} divisions`);

  // Geography: Districts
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
        nameBn: d.nameBn,
        nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
      create: {
        slug: d.slug,
        divisionId: division.id,
        nameBn: d.nameBn,
        nameEn: d.nameEn,
        aliasesBn: JSON.stringify(d.aliases.bn),
        aliasesEn: JSON.stringify(d.aliases.en),
        active: true,
      },
    });
    districtCount++;
  }
  console.log(`  ✓ ${districtCount} districts`);

  // Geography: Upazilas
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
        nameBn: u.nameBn,
        nameEn: u.nameEn,
        active: true,
      },
      create: {
        slug: u.slug,
        districtId: district.id,
        nameBn: u.nameBn,
        nameEn: u.nameEn,
        active: true,
      },
    });
    upazilaCount++;
  }
  console.log(`  ✓ ${upazilaCount} upazilas`);

  // Issue Clusters (Canonical templates with zero artificial reports)
  let clusterCount = 0;
  for (const tmpl of CLUSTER_TEMPLATES) {
    await prisma.issueCluster.upsert({
      where: { slug: tmpl.slug },
      update: {
        titleBn: tmpl.titleBn,
        titleEn: tmpl.titleEn,
        summaryBn: tmpl.summaryBn,
        summaryEn: tmpl.summaryEn,
        categorySlug: tmpl.categorySlug,
        keywords: JSON.stringify(tmpl.keywords),
        tags: JSON.stringify(tmpl.tags),
        status: "active",
      },
      create: {
        slug: tmpl.slug,
        titleBn: tmpl.titleBn,
        titleEn: tmpl.titleEn,
        summaryBn: tmpl.summaryBn,
        summaryEn: tmpl.summaryEn,
        categorySlug: tmpl.categorySlug,
        keywords: JSON.stringify(tmpl.keywords),
        tags: JSON.stringify(tmpl.tags),
        severity: 0,
        jhamelaScore: 0,
        affectedCount: 0,
        status: "active",
      },
    });
    clusterCount++;
  }
  console.log(`  ✓ ${clusterCount} issue clusters`);

  console.log("✅ Canonical seed complete. No fake reports added.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
