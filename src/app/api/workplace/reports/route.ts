// POST /api/workplace/reports
// Submits a new anonymous Workplace Experience ("Why I Quit") report.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workplaceReportSchema, detectPII } from "@/lib/workplace-validation";
import { sendWorkplaceTelegramAlert } from "@/lib/telegram-workplace";
import { slugifyCompany } from "@/lib/slugify";
import crypto from "crypto";

export const dynamic = "force-dynamic";

function getClientIpHash(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";
  const salt = process.env.IP_HASH_SALT || "jhamela_salt_workplace_2026";
  return crypto.createHash("sha256").update(`${ip}:${salt}`).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "অবৈধ তথ্য" }, { status: 400 });
    }

    // 1. Zod schema validation
    const parsed = workplaceReportSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "তথ্য ত্রুটিপূর্ণ";
      return NextResponse.json({ ok: false, error: firstError }, { status: 400 });
    }

    const data = parsed.data;

    // 2. Automated PII & Personal Executive Name Detection
    const narrativePII = detectPII(data.whatHappened);
    if (narrativePII.hasPII) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "আপনার বর্ণনায় কারো ব্যক্তিগত নাম, ফোন নম্বর বা ইমেইল পাওয়া গেছে। অনুগ্রহ করে কারো নাম উল্লেখ না করে শুধু কোম্পানির কাজের পরিবেশ ও অভিজ্ঞতা তুলে ধরুন।",
        },
        { status: 400 }
      );
    }

    if (data.wishIKnew) {
      const advicePII = detectPII(data.wishIKnew);
      if (advicePII.hasPII) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "পরামর্শের অংশে কারো ব্যক্তিগত নাম বা যোগাযোগ তথ্য দেওয়া যাবে না।",
          },
          { status: 400 }
        );
      }
    }

    // 3. Find or dynamically create company from user input (no self-listed companies by JHAMELA)
    const rawCompanyName = data.companyName.trim();
    const candidateSlug = slugifyCompany(rawCompanyName);

    let company: Awaited<ReturnType<typeof db.company.findUnique>> = null;

    if (data.companyId) {
      company = await db.company.findUnique({
        where: { id: data.companyId },
      });
    }

    if (!company) {
      company = await db.company.findFirst({
        where: {
          OR: [
            { slug: candidateSlug },
            { nameBn: { equals: rawCompanyName, mode: "insensitive" } },
            { nameEn: { equals: rawCompanyName, mode: "insensitive" } },
          ],
        },
      });
    }

    if (!company) {
      company = await db.company.create({
        data: {
          slug: candidateSlug,
          nameBn: rawCompanyName,
          nameEn: rawCompanyName,
          industry: data.industry || "other",
          city: data.city || "Dhaka",
          active: true,
        },
      });
    }

    // 4. Rate-limiting by salted IP hash (max 3 reports per IP per 24 hours)
    const clientIpHash = getClientIpHash(req);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentSubmissionsCount = await db.workplaceReport.count({
      where: {
        clientIpHash,
        submittedAt: { gte: dayAgo },
      },
    });

    if (recentSubmissionsCount >= 3) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "আপনি গত ২৪ ঘণ্টায় সর্বোচ্চ সংখ্যক রিপোর্ট দাখিল করেছেন। অপব্যবহার রোধে কিছুক্ষণ পর আবার চেষ্টা করুন।",
        },
        { status: 429 }
      );
    }

    // 5. Persist report in DB
    const report = await db.workplaceReport.create({
      data: {
        companyId: company.id,
        employmentStatus: data.employmentStatus,
        department: data.department,
        tenureRange: data.tenureRange,
        primaryReason: data.primaryReason,
        salaryDelayed: data.salaryDelayed,
        salaryDelayDays: data.salaryDelayDays || null,
        forcedUnpaidOvertime: data.forcedUnpaidOvertime,
        bondOrCheckRequired: data.bondOrCheckRequired,
        releaseLetterDisputed: data.releaseLetterDisputed,
        verbalAbuseOrHarassment: data.verbalAbuseOrHarassment,
        whatHappened: data.whatHappened.trim(),
        wishIKnew: data.wishIKnew?.trim() || null,
        clientIpHash,
        moderationStatus: "pending",
      },
    });

    // 6. Asynchronously trigger Telegram Admin review alert
    sendWorkplaceTelegramAlert({
      id: report.id,
      companyNameBn: company.nameBn,
      companyNameEn: company.nameEn,
      companySlug: company.slug,
      employmentStatus: report.employmentStatus,
      department: report.department,
      tenureRange: report.tenureRange,
      primaryReason: report.primaryReason,
      salaryDelayed: report.salaryDelayed,
      salaryDelayDays: report.salaryDelayDays,
      forcedUnpaidOvertime: report.forcedUnpaidOvertime,
      bondOrCheckRequired: report.bondOrCheckRequired,
      releaseLetterDisputed: report.releaseLetterDisputed,
      verbalAbuseOrHarassment: report.verbalAbuseOrHarassment,
      whatHappened: report.whatHappened,
      wishIKnew: report.wishIKnew,
    }).catch((err) => {
      console.warn("[Telegram Workplace Notification] Background alert failed:", err);
    });

    return NextResponse.json(
      {
        ok: true,
        reportId: report.id,
        message: "আপনার অভিজ্ঞতা সফলভাবে জমা হয়েছে। মডারেশন শেষে এটি প্রকাশিত হবে।",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "server_error";
    console.error("[Workplace Report Submit API] Error:", msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
