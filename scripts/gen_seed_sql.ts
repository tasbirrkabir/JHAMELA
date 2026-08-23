import { seedCategories, seedServices, seedLocations } from '../src/lib/seed-data';
import { seedDivisions, seedDistricts, seedUpazilas } from '../src/lib/admin-geography';
import * as fs from 'fs';

function escapeSql(s: any): string {
  if (s === null || s === undefined) return 'NULL';
  return "'" + String(s).replace(/'/g, "''") + "'";
}

function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, ' ');
}

let sql = '-- JHAMELA Canonical Seed\n\n';

// Categories
sql += '-- Categories\n';
for (const c of seedCategories) {
  const id = 'cat_' + c.slug.replace(/-/g, '_');
  sql += `INSERT INTO "Category" (id, slug, "nameBn", "nameEn", active, "createdAt", "updatedAt") VALUES (${escapeSql(id)}, ${escapeSql(c.slug)}, ${escapeSql(c.nameBn)}, ${escapeSql(c.nameEn)}, true, NOW(), NOW()) ON CONFLICT (slug) DO UPDATE SET "nameBn" = EXCLUDED."nameBn", "nameEn" = EXCLUDED."nameEn", active = true;\n`;
}

// Services
sql += '\n-- Services\n';
for (const s of seedServices) {
  const id = 'srv_' + s.slug.replace(/-/g, '_');
  sql += `INSERT INTO "Service" (id, slug, "nameBn", "nameEn", "categoryId", "descriptionBn", "descriptionEn", "officialInfoUrl", active, "createdAt", "updatedAt") SELECT ${escapeSql(id)}, ${escapeSql(s.slug)}, ${escapeSql(s.nameBn)}, ${escapeSql(s.nameEn)}, c.id, ${escapeSql(s.descriptionBn)}, ${escapeSql(s.descriptionEn)}, ${escapeSql(s.officialInfoUrl)}, true, NOW(), NOW() FROM "Category" c WHERE c.slug = ${escapeSql(s.categorySlug)} ON CONFLICT (slug) DO UPDATE SET "nameBn" = EXCLUDED."nameBn", "nameEn" = EXCLUDED."nameEn", "descriptionBn" = EXCLUDED."descriptionBn", "descriptionEn" = EXCLUDED."descriptionEn", "officialInfoUrl" = EXCLUDED."officialInfoUrl", active = true;\n`;
}

// Service Aliases
sql += '\n-- Service Aliases\n';
let aliasIdx = 0;
for (const s of seedServices) {
  const allAliases: { locale: string; alias: string }[] = [
    { locale: 'bn', alias: s.nameBn },
    { locale: 'en', alias: s.nameEn },
    ...s.aliases.bn.map((a) => ({ locale: 'bn', alias: a })),
    ...s.aliases.en.map((a) => ({ locale: 'en', alias: a })),
  ];
  const seen = new Set<string>();
  for (const a of allAliases) {
    const norm = normalize(a.alias);
    if (!norm || seen.has(a.locale + ':' + norm)) continue;
    seen.add(a.locale + ':' + norm);
    aliasIdx++;
    const id = 'alias_' + aliasIdx;
    sql += `INSERT INTO "ServiceAlias" (id, "serviceId", locale, alias, "aliasNorm", "createdAt") SELECT ${escapeSql(id)}, s.id, ${escapeSql(a.locale)}, ${escapeSql(a.alias)}, ${escapeSql(norm)}, NOW() FROM "Service" s WHERE s.slug = ${escapeSql(s.slug)} ON CONFLICT ("serviceId", locale, "aliasNorm") DO UPDATE SET alias = EXCLUDED.alias;\n`;
  }
}

// Locations
sql += '\n-- Locations\n';
for (const l of seedLocations) {
  const id = 'loc_' + l.slug.replace(/-/g, '_');
  sql += `INSERT INTO "Location" (id, slug, "countryCode", division, "divisionBn", district, "districtBn", "cityArea", active, "createdAt", "updatedAt") VALUES (${escapeSql(id)}, ${escapeSql(l.slug)}, ${escapeSql(l.countryCode)}, ${escapeSql(l.division)}, ${escapeSql(l.divisionBn)}, ${escapeSql(l.district)}, ${escapeSql(l.districtBn)}, ${escapeSql(l.cityArea)}, true, NOW(), NOW()) ON CONFLICT (slug) DO UPDATE SET division = EXCLUDED.division, "divisionBn" = EXCLUDED."divisionBn", district = EXCLUDED.district, "districtBn" = EXCLUDED."districtBn", "cityArea" = EXCLUDED."cityArea", active = true;\n`;
}

// Divisions
sql += '\n-- Divisions\n';
for (const d of seedDivisions) {
  const id = 'div_' + d.slug.replace(/-/g, '_');
  sql += `INSERT INTO "Division" (id, slug, "nameBn", "nameEn", "aliasesBn", "aliasesEn", active, "createdAt", "updatedAt") VALUES (${escapeSql(id)}, ${escapeSql(d.slug)}, ${escapeSql(d.nameBn)}, ${escapeSql(d.nameEn)}, ${escapeSql(JSON.stringify(d.aliases.bn))}, ${escapeSql(JSON.stringify(d.aliases.en))}, true, NOW(), NOW()) ON CONFLICT (slug) DO UPDATE SET "nameBn" = EXCLUDED."nameBn", "nameEn" = EXCLUDED."nameEn", "aliasesBn" = EXCLUDED."aliasesBn", "aliasesEn" = EXCLUDED."aliasesEn", active = true;\n`;
}

// Districts
sql += '\n-- Districts\n';
for (const d of seedDistricts) {
  const id = 'dst_' + d.slug.replace(/-/g, '_');
  sql += `INSERT INTO "District" (id, slug, "divisionId", "nameBn", "nameEn", "aliasesBn", "aliasesEn", active, "createdAt", "updatedAt") SELECT ${escapeSql(id)}, ${escapeSql(d.slug)}, v.id, ${escapeSql(d.nameBn)}, ${escapeSql(d.nameEn)}, ${escapeSql(JSON.stringify(d.aliases.bn))}, ${escapeSql(JSON.stringify(d.aliases.en))}, true, NOW(), NOW() FROM "Division" v WHERE v.slug = ${escapeSql(d.divisionSlug)} ON CONFLICT (slug) DO UPDATE SET "nameBn" = EXCLUDED."nameBn", "nameEn" = EXCLUDED."nameEn", "aliasesBn" = EXCLUDED."aliasesBn", "aliasesEn" = EXCLUDED."aliasesEn", active = true;\n`;
}

// Upazilas
sql += '\n-- Upazilas\n';
for (const u of seedUpazilas) {
  const id = 'upz_' + u.slug.replace(/-/g, '_');
  sql += `INSERT INTO "Upazila" (id, slug, "districtId", "nameBn", "nameEn", active, "createdAt", "updatedAt") SELECT ${escapeSql(id)}, ${escapeSql(u.slug)}, d.id, ${escapeSql(u.nameBn)}, ${escapeSql(u.nameEn)}, true, NOW(), NOW() FROM "District" d WHERE d.slug = ${escapeSql(u.districtSlug)} ON CONFLICT (slug) DO UPDATE SET "nameBn" = EXCLUDED."nameBn", "nameEn" = EXCLUDED."nameEn", active = true;\n`;
}

fs.writeFileSync('scripts/seed.sql', sql, 'utf8');
console.log('scripts/seed.sql generated successfully');
