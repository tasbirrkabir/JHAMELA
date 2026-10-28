// GET /api/workplace/companies
// Lists and searches recognized organizations with active report counts.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const industry = searchParams.get("industry")?.trim() || "";

    const whereClause: Record<string, unknown> = { active: true };

    if (industry && industry !== "all") {
      whereClause.industry = industry;
    }

    if (q) {
      whereClause.OR = [
        { nameBn: { contains: q, mode: "insensitive" } },
        { nameEn: { contains: q, mode: "insensitive" } },
        { slug: { contains: q.toLowerCase(), mode: "insensitive" } },
      ];
    }

    const companies = await db.company.findMany({
      where: whereClause,
      select: {
        id: true,
        slug: true,
        nameBn: true,
        nameEn: true,
        industry: true,
        city: true,
        websiteUrl: true,
        _count: {
          select: {
            workplaceReports: { where: { moderationStatus: "approved" } },
          },
        },
      },
      orderBy: [
        {
          workplaceReports: {
            _count: "desc",
          },
        },
        { nameEn: "asc" },
      ],
      take: 50,
    });

    const results = companies.map((c) => ({
      id: c.id,
      slug: c.slug,
      nameBn: c.nameBn,
      nameEn: c.nameEn,
      industry: c.industry,
      city: c.city,
      websiteUrl: c.websiteUrl,
      approvedReportCount: c._count.workplaceReports,
    }));

    return NextResponse.json({ ok: true, companies: results });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "database_error";
    console.error("[Workplace Companies API] Error:", msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

const createCompanySchema = z.object({
  nameBn: z.string().min(2, "বাংলা নাম দিন"),
  nameEn: z.string().min(2, "ইংরেজি নাম দিন"),
  industry: z.string().min(2, "ইন্ডাস্ট্রি নির্বাচন করুন"),
  city: z.string().default("Dhaka"),
  websiteUrl: z.string().url("সঠিক ওয়েবসাইট লিঙ্ক দিন").optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = createCompanySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { nameBn, nameEn, industry, city, websiteUrl } = parsed.data;

    // Generate slug from English name
    const baseSlug = nameEn
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    let slug = baseSlug || `company-${Date.now()}`;
    const existing = await db.company.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const created = await db.company.create({
      data: {
        slug,
        nameBn,
        nameEn,
        industry,
        city,
        websiteUrl: websiteUrl || null,
        active: true,
      },
    });

    return NextResponse.json({ ok: true, company: created }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "server_error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
