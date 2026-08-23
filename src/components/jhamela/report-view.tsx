"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { fetchBotToken } from "@/lib/pow-client";
import { usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";
import { SearchableCombobox, type ComboboxOption } from "@/components/jhamela/searchable-combobox";
import type { IntermediaryStatus, SelfServicePossible } from "@/lib/types";
import { INTERMEDIARY_STATUSES, SELF_SERVICE_OPTIONS } from "@/lib/validation";
import {
  ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck, Users, AlertTriangle,
} from "lucide-react";

interface ServiceOption { id: string; slug: string; nameBn: string; nameEn: string; }
interface LocationOption { id: string; slug: string; labelBn: string; labelEn: string; }

type Status = "form" | "submitting" | "success" | "error";

export function ReportView() {
  const { t, locale } = useLocale();
  const { goHome, reportPrefillServiceSlug, openService } = useApp();

  const [step, setStep] = React.useState(0);
  const [status, setStatus] = React.useState<Status>("form");
  const [errorMsg, setErrorMsg] = React.useState("");
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);

  // Form state
  const [services, setServices] = React.useState<ServiceOption[]>([]);
  const [locations, setLocations] = React.useState<LocationOption[]>([]);
  const [serviceQuery, setServiceQuery] = React.useState("");
  const [locationQuery, setLocationQuery] = React.useState("");
  const [serviceId, setServiceId] = React.useState<string | null>(null);
  const [serviceType, setServiceType] = React.useState<"canonical" | "other">("canonical");
  const [serviceText, setServiceText] = React.useState<string>("");
  const [locationId, setLocationId] = React.useState<string | null>(null); // legacy flat
  const [upazilaId, setUpazilaId] = React.useState<string | null>(null);
  const [divisionId, setDivisionId] = React.useState<string | null>(null);
  const [districtId, setDistrictId] = React.useState<string | null>(null);
  const [locationType, setLocationType] = React.useState<"canonical" | "other">("canonical");
  const [locationText, setLocationText] = React.useState<string>("");
  const [totalCost, setTotalCost] = React.useState<string>("");
  const [extraCost, setExtraCost] = React.useState<string>("");
  const [timeDays, setTimeDays] = React.useState<string>("");
  const [visits, setVisits] = React.useState<string>("");
  const [intermediary, setIntermediary] = React.useState<IntermediaryStatus | null>(null);
  const [intermediaryFee, setIntermediaryFee] = React.useState<string>("");
  const [intermediaryReason, setIntermediaryReason] = React.useState<string>("");
  const [selfService, setSelfService] = React.useState<SelfServicePossible | null>(null);
  const [hassle, setHassle] = React.useState<number>(3);
  const [experience, setExperience] = React.useState<string>("");
  const [userLink, setUserLink] = React.useState<string>("");
  const [honeypot, setHoneypot] = React.useState<string>("");

  // Load taxonomy
  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [catRes, locRes] = await Promise.all([
          fetch("/api/categories?withServices=true"),
          fetch("/api/locations?limit=100"),
        ]);
        if (catRes.ok) {
          const ct = catRes.headers.get("content-type");
          if (ct && ct.includes("application/json")) {
            const data = await catRes.json();
            if (active && data.categories) {
              const all = (data.categories ?? []).flatMap((c: { services?: ServiceOption[] }) => c.services ?? []);
              setServices(all);
              // Prefill if a service was selected
              if (reportPrefillServiceSlug) {
                const match = all.find((s: ServiceOption) => s.slug === reportPrefillServiceSlug);
                if (match) setServiceId(match.id);
              }
            }
          }
        }
        if (locRes.ok) {
          const ct = locRes.headers.get("content-type");
          if (ct && ct.includes("application/json")) {
            const data = await locRes.json();
            if (active && data.locations) {
              setLocations(data.locations ?? []);
            }
          }
        }
      } catch (err) {
        console.error("[ReportView] Failed to load categories or locations:", err);
      }
    })();
    return () => { active = false; };
  }, [reportPrefillServiceSlug]);

  const filteredServices = React.useMemo(() => {
    if (!serviceQuery.trim()) return services.slice(0, 30);
    const q = serviceQuery.toLowerCase();
    return services
      .filter((s) =>
        s.nameBn.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.slug.includes(q)
      )
      .slice(0, 30);
  }, [services, serviceQuery]);

  const filteredLocations = React.useMemo(() => {
    if (!locationQuery.trim()) return locations.slice(0, 30);
    const q = locationQuery.toLowerCase();
    return locations
      .filter((l) =>
        l.labelBn.toLowerCase().includes(q) ||
        l.labelEn.toLowerCase().includes(q) ||
        l.slug.includes(q)
      )
      .slice(0, 30);
  }, [locations, locationQuery]);

  const selectedService = services.find((s) => s.id === serviceId);
  const selectedLocation = locations.find((l) => l.id === locationId);

  const steps = [
    "service", "location", "cost", "time", "visits", "dalal", "hassle", "experience",
  ] as const;

  const canProceed = React.useCallback((currentStep: string): boolean => {
    switch (currentStep) {
      case "service": return serviceType === "other" ? serviceText.trim().length >= 2 : !!serviceId;
      case "location": return locationType === "other" ? locationText.trim().length >= 2 : !!upazilaId;
      case "cost": return true; // optional
      case "time": return true;
      case "visits": return true;
      case "dalal": return intermediary !== null;
      case "hassle": return hassle >= 1 && hassle <= 5;
      case "experience": return true;
      default: return false;
    }
  }, [serviceId, serviceType, serviceText, upazilaId, locationType, locationText, intermediary, hassle]);

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    setStatus("submitting");
    setErrorMsg("");
    try {
      // Bot protection: solve proof-of-work
      const botToken = await fetchBotToken();
      const idempotencyKey = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      const payload = {
        serviceId: serviceType === "canonical" ? serviceId : null,
        serviceType,
        serviceText: serviceType === "other" ? serviceText.trim() : null,
        locationId: null, // legacy flat location, not used with hierarchy
        upazilaId: locationType === "canonical" ? upazilaId : null,
        locationType,
        locationText: locationType === "other" ? locationText.trim() : null,
        totalCost: totalCost ? Number(totalCost) : null,
        extraCost: extraCost ? Number(extraCost) : null,
        timeTakenDays: timeDays ? Number(timeDays) : null,
        visitCount: visits ? Number(visits) : null,
        intermediaryStatus: intermediary,
        intermediaryFee: intermediaryFee && intermediary === "yes" ? Number(intermediaryFee) : null,
        intermediaryReason: intermediaryReason && intermediary === "yes" ? intermediaryReason : null,
        selfServicePossible: intermediary === "yes" ? selfService : null,
        hassleRating: hassle,
        experienceText: experience.trim() || null,
        userLink: userLink.trim() || null,
        botToken,
        honeypot,
        idempotencyKey,
      };

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const code = data?.error?.code ?? "UNKNOWN";
        if (code === "RATE_LIMITED") setErrorMsg(t("report.error.rateLimit"));
        else if (code === "BOT_VERIFICATION_FAILED" || code === "BOT_DETECTED") setErrorMsg(t("report.error.bot"));
        else if (code === "VALIDATION_ERROR") setErrorMsg(t("report.error.validation"));
        else setErrorMsg(t("report.error.generic"));
        setStatus("error");
        return;
      }
      setSubmittedId(data.id);
      setStatus("success");
    } catch {
      setErrorMsg(t("report.error.generic"));
      setStatus("error");
    }
  };

  // ---- SUCCESS ----
  if (status === "success") {
    return (
      <div className="mx-auto max-w-2xl flex-1 px-4 py-12">
        <div className="brutal-card overflow-hidden p-6 text-center sm:p-10">
          <div className="brutal-stripes h-2 w-full opacity-80" aria-hidden="true" />
          <div className="font-display-bn mx-auto mb-4 flex h-16 w-16 items-center justify-center border-3 border-[var(--state-success)] bg-[var(--state-success)]/10">
            <Check className="h-8 w-8 text-[var(--state-success)]" />
          </div>
          <h1 className="font-display-bn text-3xl font-bold">{t("report.success.title")}</h1>
          <p className="font-body-bn mx-auto mt-3 max-w-md text-sm text-[var(--fg-muted)]">
            {t("report.success.body")}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                // reset
                setStep(0);
                setStatus("form");
                setServiceId(null);
                setServiceType("canonical");
                setServiceText("");
                setLocationId(null);
                setUpazilaId(null);
                setDivisionId(null);
                setDistrictId(null);
                setLocationType("canonical");
                setLocationText("");
                setTotalCost("");
                setExtraCost("");
                setTimeDays("");
                setVisits("");
                setIntermediary(null);
                setIntermediaryFee("");
                setIntermediaryReason("");
                setSelfService(null);
                setHassle(3);
                setExperience("");
                setUserLink("");
              }}
              className="brutal-btn bg-[var(--bg-surface)] px-5 py-3 font-body-bn text-sm font-bold"
            >
              {t("report.success.another")}
            </button>
            <button
              onClick={selectedService ? () => openService(selectedService.slug) : goHome}
              className="brutal-btn bg-[var(--brand-primary)] px-5 py-3 font-body-bn text-sm font-bold text-[var(--brand-primary-foreground)]"
            >
              {t("report.success.done")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentStep = steps[step];

  return (
    <div className="mx-auto max-w-2xl flex-1 px-4 py-6">
      {/* Back */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <button onClick={goHome} className="brutal-btn bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm">
          <ArrowLeft className="h-4 w-4" />
          {t("service.back")}
        </button>
        {/* Step indicator */}
        <div className="flex items-center gap-1">
          {steps.map((s, i) => (
            <div
              key={s}
              className={`h-2 w-2 border border-[var(--border-strong)] ${
                i <= step ? "bg-[var(--brand-accent)]" : "bg-[var(--bg-muted-surface)]"
              }`}
              aria-label={`Step ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="brutal-card-sm mb-4 bg-[var(--brand-primary)] p-4 text-[var(--brand-primary-foreground)] sm:p-5">
        <h1 className="font-display-bn text-2xl font-bold sm:text-3xl">{t("report.title")}</h1>
        <p className="font-body-bn mt-1 flex items-center gap-1.5 text-sm text-[var(--brand-primary-foreground)]/80">
          <ShieldCheck className="h-4 w-4" />
          {t("report.subtitle")}
        </p>
      </div>

      {/* Step content */}
      <div className="brutal-card-sm min-h-[280px] p-5 sm:p-6">
        {status === "error" && (
          <div className="mb-4 flex items-start gap-2 border-2 border-[var(--state-danger)] bg-[var(--state-danger)]/5 p-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--state-danger)]" />
            <div>
              <div className="font-body-bn text-sm font-bold text-[var(--state-danger)]">{t("report.error.title")}</div>
              <div className="font-body-bn text-sm">{errorMsg}</div>
            </div>
          </div>
        )}

        {/* In-form step transition — small horizontal/vertical slide, NOT the full page transition */}
        <StepTransition step={step}>

        {/* Honeypot (hidden from humans) */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="absolute left-[-9999px] h-0 w-0 opacity-0"
          aria-hidden="true"
        />

        {currentStep === "service" && (
          <Step title={t("report.step.service")}>
            {/* Mode toggle: canonical / other */}
            <div className="mb-3 flex gap-2">
              <ModeToggle
                active={serviceType === "canonical"}
                onClick={() => { setServiceType("canonical"); setServiceText(""); }}
                label={t("report.selectService")}
              />
              <ModeToggle
                active={serviceType === "other"}
                onClick={() => { setServiceType("other"); setServiceId(null); setServiceQuery(""); }}
                label={t("report.service.other")}
              />
            </div>
            {serviceType === "canonical" ? (
              <SearchableCombobox
                options={services.map((s) => ({
                  id: s.id,
                  labelBn: s.nameBn,
                  labelEn: s.nameEn,
                  aliases: [s.slug.replace(/_/g, " "), s.slug],
                }))}
                value={serviceId}
                onChange={setServiceId}
                placeholder={t("report.selectServiceSearch")}
                emptyText={t("search.noResults")}
                locale={locale}
                clearable
                onClear={() => setServiceId(null)}
              />
            ) : (
              <div>
                <input
                  type="text"
                  value={serviceText}
                  onChange={(e) => setServiceText(e.target.value)}
                  maxLength={120}
                  placeholder={t("report.service.other.placeholder")}
                  className="font-body-bn w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-sm outline-none focus:border-[var(--brand-accent)]"
                  aria-label={t("report.service.other")}
                />
                <p className="font-body-bn mt-2 text-xs text-[var(--fg-muted)]">{t("report.service.other.help")}</p>
                <p className="font-body-bn mt-1 text-xs text-[var(--state-warning)]">{t("report.experience.warn")}</p>
              </div>
            )}
          </Step>
        )}

        {currentStep === "location" && (
          <Step title={t("report.step.location")}>
            <div className="mb-3 flex gap-2">
              <ModeToggle
                active={locationType === "canonical"}
                onClick={() => { setLocationType("canonical"); setLocationText(""); }}
                label={t("report.selectLocation")}
              />
              <ModeToggle
                active={locationType === "other"}
                onClick={() => { setLocationType("other"); setLocationId(null); setLocationQuery(""); }}
                label={t("report.location.other")}
              />
            </div>
            {locationType === "canonical" ? (
              <HierarchicalLocationPicker
                divisionId={divisionId}
                districtId={districtId}
                upazilaId={upazilaId}
                onDivisionChange={(id) => { setDivisionId(id); setDistrictId(null); setUpazilaId(null); }}
                onDistrictChange={(id) => { setDistrictId(id); setUpazilaId(null); }}
                onUpazilaChange={(id) => setUpazilaId(id)}
                locale={locale}
                t={t}
              />
            ) : (
              <div>
                <input
                  type="text"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  maxLength={120}
                  placeholder={t("report.location.other.placeholder")}
                  className="font-body-bn w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-sm outline-none focus:border-[var(--brand-accent)]"
                  aria-label={t("report.location.other")}
                />
                <p className="font-body-bn mt-2 text-xs text-[var(--fg-muted)]">{t("report.location.other.help")}</p>
                <p className="font-body-bn mt-1 text-xs text-[var(--state-warning)]">{t("report.experience.warn")}</p>
              </div>
            )}
          </Step>
        )}

        {currentStep === "cost" && (
          <Step title={t("report.step.cost")} help={t("report.cost.help")}>
            <NumberInput value={totalCost} onChange={setTotalCost} unit={t("report.costUnit")} placeholder="5000" />
            <div className="mt-3">
              <Label>{t("report.step.extra")} <span className="text-[var(--fg-muted)]">({t("common.optional")})</span></Label>
              <NumberInput value={extraCost} onChange={setExtraCost} unit={t("report.costUnit")} placeholder="500" />
            </div>
          </Step>
        )}

        {currentStep === "time" && (
          <Step title={t("report.step.time")}>
            <NumberInput value={timeDays} onChange={setTimeDays} unit={t("report.daysUnit")} placeholder="7" />
          </Step>
        )}

        {currentStep === "visits" && (
          <Step title={t("report.step.visits")}>
            <NumberInput value={visits} onChange={setVisits} unit={t("report.visitsUnit")} placeholder="2" />
          </Step>
        )}

        {currentStep === "dalal" && (
          <Step
            title={t("report.step.dalal")}
            icon={<Users className="h-5 w-5 text-[var(--brand-accent)]" />}
          >
            <div className="grid gap-2">
              {INTERMEDIARY_STATUSES.map((status) => (
                <button
                  key={status}
                  onClick={() => setIntermediary(status)}
                  className={`font-body-bn border-2 p-3 text-left text-sm font-semibold transition-colors ${
                    intermediary === status
                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]/10"
                      : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)]"
                  }`}
                >
                  {t(`dalal.${status === "yes" ? "yes" : status === "no" ? "no" : status === "assisted_by_known_person" ? "assisted" : "preferNot"}`)}
                </button>
              ))}
            </div>

            {/* Conditional intermediary follow-ups */}
            {intermediary === "yes" && (
              <div className="mt-4 space-y-3 border-t-2 border-[var(--border-strong)]/20 pt-4">
                <div>
                  <Label>{t("dalal.fee")}</Label>
                  <NumberInput value={intermediaryFee} onChange={setIntermediaryFee} unit={t("report.costUnit")} placeholder="1000" />
                </div>
                <div>
                  <Label>{t("dalal.reason")}</Label>
                  <textarea
                    value={intermediaryReason}
                    onChange={(e) => setIntermediaryReason(e.target.value)}
                    maxLength={500}
                    rows={2}
                    className="font-body-bn w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-sm outline-none focus:border-[var(--brand-accent)]"
                    placeholder={locale === "bn" ? "সংক্ষেপে লিখুন..." : "Briefly..."}
                  />
                </div>
                <div>
                  <Label>{t("dalal.selfService")}</Label>
                  <div className="flex gap-2">
                    {SELF_SERVICE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setSelfService(opt)}
                        className={`font-body-bn flex-1 border-2 p-2 text-sm font-semibold ${
                          selfService === opt
                            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                            : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                        }`}
                      >
                        {t(`dalal.selfService.${opt}`)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Step>
        )}

        {currentStep === "hassle" && (
          <Step title={t("report.step.hassle")}>
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setHassle(rating)}
                  className={`font-body-bn flex w-full items-center justify-between border-2 p-3 text-left text-sm font-semibold transition-colors ${
                    hassle === rating
                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]/10"
                      : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)]"
                  }`}
                >
                  <span>{t(`report.hassle.${rating}`)}</span>
                  <span className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <span
                        key={i}
                        className={`h-3 w-3 border border-[var(--border-strong)] ${
                          i <= rating
                            ? rating <= 2
                              ? "bg-[var(--state-success)]"
                              : rating <= 3
                              ? "bg-[var(--state-warning)]"
                              : "bg-[var(--state-danger)]"
                            : "bg-transparent"
                        }`}
                      />
                    ))}
                  </span>
                </button>
              ))}
            </div>
          </Step>
        )}

        {currentStep === "experience" && (
          <Step title={t("report.step.experience")} subtitle={`(${t("common.optional")})`}>
            <textarea
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              maxLength={2000}
              rows={5}
              className="font-body-bn w-full resize-y border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-sm outline-none focus:border-[var(--brand-accent)]"
              placeholder={t("report.experience.placeholder")}
            />
            <div className="font-body-bn mt-1 text-xs text-[var(--fg-muted)]">
              {experience.length} / 2000
            </div>
            <div className="mt-3 flex items-start gap-2 border-l-2 border-[var(--state-warning)] bg-[var(--state-warning)]/5 p-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--state-warning)]" />
              <p className="font-body-bn text-xs">{t("report.experience.warn")}</p>
            </div>

            {/* Optional user-submitted link — 100% optional, never required, never inherited */}
            <div className="mt-4 border-t-2 border-[var(--border-strong)]/15 pt-4">
              <Label>{t("report.link.label")}</Label>
              <p className="font-body-bn mb-2 text-xs text-[var(--fg-muted)]">{t("report.link.help")}</p>
              <input
                type="url"
                value={userLink}
                onChange={(e) => setUserLink(e.target.value)}
                maxLength={500}
                placeholder={t("report.link.placeholder")}
                className="font-body-bn w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2.5 text-sm outline-none focus:border-[var(--brand-accent)]"
                aria-label={t("report.link.label")}
              />
            </div>
          </Step>
        )}
        </StepTransition>
      </div>

      {/* Nav */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          onClick={prev}
          disabled={step === 0}
          className="brutal-btn bg-[var(--bg-surface)] px-4 py-2 font-body-bn text-sm disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("report.prev")}
        </button>

        {step < steps.length - 1 ? (
          <button
            onClick={next}
            disabled={!canProceed(currentStep)}
            className="brutal-btn bg-[var(--brand-primary)] px-5 py-2 font-body-bn text-sm font-bold text-[var(--brand-primary-foreground)] disabled:opacity-40"
          >
            {t("report.next")}
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={status === "submitting" || !canProceed(currentStep)}
            className="brutal-btn bg-[var(--brand-accent)] px-5 py-2 font-body-bn text-sm font-bold text-white disabled:opacity-40"
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("report.submitting")}
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                {t("report.submit")}
              </>
            )}
          </button>
        )}
      </div>

      {/* Summary on final step */}
      {currentStep === "experience" && (
        <div className="brutal-card-sm mt-4 bg-[var(--bg-muted-surface)] p-3 text-xs">
          <div className="font-body-bn font-semibold text-[var(--fg-muted)]">{t("report.review")}</div>
          <ul className="font-body-bn mt-1 space-y-0.5">
            <li>✓ {serviceType === "other"
              ? `${t("report.other")}: ${serviceText}`
              : (selectedService ? (locale === "bn" ? selectedService.nameBn : selectedService.nameEn) : "—")}</li>
            <li>✓ {locationType === "other"
              ? `${t("report.other")}: ${locationText}`
              : (selectedLocation ? (locale === "bn" ? selectedLocation.labelBn : selectedLocation.labelEn) : "—")}</li>
            {totalCost && <li>৳{totalCost}</li>}
            {intermediary && <li>{t(`dalal.${intermediary === "yes" ? "yes" : intermediary === "no" ? "no" : intermediary === "assisted_by_known_person" ? "assisted" : "preferNot"}`)}</li>}
            <li>{t("report.hassle." + hassle)}</li>
          </ul>
        </div>
      )}
    </div>
  );
}

function Step({
  title, subtitle, icon, help, children,
}: {
  title: string; subtitle?: string; icon?: React.ReactNode; help?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-2">
        {icon}
        <h2 className="font-display-bn text-xl font-bold">{title}</h2>
        {subtitle && <span className="font-body-bn text-sm text-[var(--fg-muted)]">{subtitle}</span>}
      </div>
      {help && <p className="font-body-bn mb-3 text-xs text-[var(--fg-muted)]">{help}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="font-body-bn mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]">{children}</div>;
}

function NumberInput({
  value, onChange, unit, placeholder,
}: {
  value: string; onChange: (v: string) => void; unit: string; placeholder?: string;
}) {
  return (
    <div className="flex items-stretch">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="font-latin w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-lg font-bold outline-none focus:border-[var(--brand-accent)]"
      />
      <span className="font-body-bn border-2 border-l-0 border-[var(--border-strong)] bg-[var(--bg-muted-surface)] px-3 py-3 text-sm font-semibold">
        {unit}
      </span>
    </div>
  );
}

function SearchSelect<T extends { id: string }>({
  query, setQuery, placeholder, options, selectedId, onSelect, getLabel, getKey,
}: {
  query: string;
  setQuery: (v: string) => void;
  placeholder: string;
  options: T[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  getLabel: (o: T) => string;
  getKey: (o: T) => string;
}) {
  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="font-body-bn mb-2 w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-sm outline-none focus:border-[var(--brand-accent)]"
      />
      <div className="jhamela-scroll max-h-64 overflow-y-auto border-2 border-[var(--border-strong)]">
        {options.length === 0 ? (
          <div className="font-body-bn p-3 text-sm text-[var(--fg-muted)]">—</div>
        ) : (
          options.map((o) => (
            <button
              key={getKey(o)}
              onClick={() => onSelect(getKey(o))}
              className={`font-body-bn flex w-full items-center justify-between border-b border-[var(--border-strong)]/20 p-2 text-left text-sm transition-colors hover:bg-[var(--bg-muted-surface)] ${
                selectedId === getKey(o) ? "bg-[var(--brand-accent)]/10 font-bold" : ""
              }`}
            >
              {getLabel(o)}
              {selectedId === getKey(o) && <Check className="h-4 w-4 text-[var(--brand-accent)]" />}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

function ModeToggle({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`font-body-bn flex-1 border-2 p-2 text-xs font-bold transition-colors ${
        active
          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
          : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)]"
      }`}
    >
      {label}
    </button>
  );
}


// ---------------------------------------------------------------------------
// StepTransition — small in-form step transition (~160–200ms).
// Does NOT run the full page transition. Keeps the form feeling continuous.
// Slides content slightly + fades. Respects prefers-reduced-motion.
// ---------------------------------------------------------------------------
function StepTransition({ step, children }: { step: number; children: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    return <div>{children}</div>;
  }
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// HierarchicalLocationPicker — Division → District → Upazila
// Fetches from /api/locations/{divisions,districts,upazilas}.
// Districts filtered by selected division, upazilas by selected district.
// Each level is a SearchableCombobox.
// ---------------------------------------------------------------------------
interface HierarchicalLocationPickerProps {
  divisionId: string | null;
  districtId: string | null;
  upazilaId: string | null;
  onDivisionChange: (id: string) => void;
  onDistrictChange: (id: string) => void;
  onUpazilaChange: (id: string) => void;
  locale: "bn" | "en";
  t: (key: string, params?: Record<string, string | number>) => string;
}

function HierarchicalLocationPicker({
  divisionId, districtId, upazilaId,
  onDivisionChange, onDistrictChange, onUpazilaChange,
  locale, t,
}: HierarchicalLocationPickerProps) {
  const [divisions, setDivisions] = React.useState<ComboboxOption[]>([]);
  const [districts, setDistricts] = React.useState<ComboboxOption[]>([]);
  const [upazilas, setUpazilas] = React.useState<ComboboxOption[]>([]);

  // Fetch divisions on mount
  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/locations/divisions");
        if (!res.ok) return;
        const ct = res.headers.get("content-type");
        if (!ct || !ct.includes("application/json")) return;
        const data = await res.json();
        if (active && data.divisions) {
          setDivisions((data.divisions ?? []).map((d: { id: string; nameBn: string; nameEn: string; aliasesBn?: string[]; aliasesEn?: string[] }) => ({
            id: d.id, labelBn: d.nameBn, labelEn: d.nameEn,
            aliases: [...(d.aliasesBn ?? []), ...(d.aliasesEn ?? [])],
          })));
        }
      } catch (err) {
        console.error("[HierarchicalLocationPicker] Failed to load divisions:", err);
      }
    })();
    return () => { active = false; };
  }, []);

  // Fetch districts when division changes
  React.useEffect(() => {
    if (!divisionId) { setDistricts([]); return; }
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/locations/districts?divisionId=${encodeURIComponent(divisionId)}`);
        if (!res.ok) return;
        const ct = res.headers.get("content-type");
        if (!ct || !ct.includes("application/json")) return;
        const data = await res.json();
        if (active && data.districts) {
          setDistricts((data.districts ?? []).map((d: { id: string; nameBn: string; nameEn: string; aliasesBn?: string[]; aliasesEn?: string[] }) => ({
            id: d.id, labelBn: d.nameBn, labelEn: d.nameEn,
            aliases: [...(d.aliasesBn ?? []), ...(d.aliasesEn ?? [])],
          })));
        }
      } catch (err) {
        console.error("[HierarchicalLocationPicker] Failed to load districts:", err);
      }
    })();
    return () => { active = false; };
  }, [divisionId]);

  // Fetch upazilas when district changes
  React.useEffect(() => {
    if (!districtId) { setUpazilas([]); return; }
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/locations/upazilas?districtId=${encodeURIComponent(districtId)}`);
        if (!res.ok) return;
        const ct = res.headers.get("content-type");
        if (!ct || !ct.includes("application/json")) return;
        const data = await res.json();
        if (active && data.upazilas) {
          setUpazilas((data.upazilas ?? []).map((u: { id: string; nameBn: string; nameEn: string }) => ({
            id: u.id, labelBn: u.nameBn, labelEn: u.nameEn,
          })));
        }
      } catch (err) {
        console.error("[HierarchicalLocationPicker] Failed to load upazilas:", err);
      }
    })();
    return () => { active = false; };
  }, [districtId]);

  return (
    <div className="space-y-4">
      {/* Division */}
      <div>
        <label className="font-body-bn mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
          {t("report.location.division")}
        </label>
        <SearchableCombobox
          options={divisions}
          value={divisionId}
          onChange={onDivisionChange}
          placeholder={t("report.location.selectDivision")}
          emptyText={t("report.location.noResults")}
          locale={locale}
          clearable
          onClear={() => onDivisionChange("")}
        />
      </div>

      {/* District — disabled until division selected */}
      <div>
        <label className="font-body-bn mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
          {t("report.location.district")}
        </label>
        {divisionId ? (
          <SearchableCombobox
            options={districts}
            value={districtId}
            onChange={onDistrictChange}
            placeholder={t("report.location.selectDistrict")}
            emptyText={t("report.location.noResults")}
            locale={locale}
            clearable
            onClear={() => onDistrictChange("")}
          />
        ) : (
          <div className="flex items-center gap-2 border-2 border-dashed border-[var(--border-strong)]/40 bg-[var(--bg-muted-surface)]/50 p-2.5 min-h-[44px]">
            <span className="font-body-bn text-sm text-[var(--fg-muted)]/60">
              {t("report.location.selectDivisionFirst")}
            </span>
          </div>
        )}
      </div>

      {/* Upazila — disabled until district selected */}
      <div>
        <label className="font-body-bn mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
          {t("report.location.upazila")}
        </label>
        {districtId ? (
          <SearchableCombobox
            options={upazilas}
            value={upazilaId}
            onChange={onUpazilaChange}
            placeholder={t("report.location.selectUpazila")}
            emptyText={t("report.location.noResults")}
            locale={locale}
            clearable
            onClear={() => onUpazilaChange("")}
          />
        ) : (
          <div className="flex items-center gap-2 border-2 border-dashed border-[var(--border-strong)]/40 bg-[var(--bg-muted-surface)]/50 p-2.5 min-h-[44px]">
            <span className="font-body-bn text-sm text-[var(--fg-muted)]/60">
              {t("report.location.selectDistrictFirst")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
