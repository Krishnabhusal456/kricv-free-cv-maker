"use client";

import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Download,
  FileInput,
  GraduationCap,
  Mail,
  RotateCcw,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldShell, InputField, TextareaField } from "@/components/ui/Field";
import { WritingAssist, type WritingTool } from "@/components/cover-letter/WritingAssist";
import {
  hasBackgroundDetails,
  type CoverLetterBackground,
  type CoverLetterData,
  type CoverLetterDraft,
  type CoverLetterJob,
  type CoverLetterPersonal,
  type CoverLetterRecipient,
  type LetterParagraphKey,
  type LetterTone,
} from "@/lib/cover-letter";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Details", icon: UserRound },
  { label: "Recipient", icon: Mail },
  { label: "Role", icon: BriefcaseBusiness },
  { label: "Background", icon: GraduationCap },
  { label: "Letter", icon: Sparkles },
];

export interface LetterFormProps {
  letter: CoverLetterData;
  draft: CoverLetterDraft;
  step: number;
  error: string | null;
  onStepSelect: (step: number) => void;
  onPersonalChange: (field: keyof CoverLetterPersonal, value: string) => void;
  onRecipientChange: (field: keyof CoverLetterRecipient, value: string) => void;
  onJobChange: (field: keyof CoverLetterJob, value: string) => void;
  onBackgroundChange: (field: keyof CoverLetterBackground, value: string) => void;
  onDateChange: (value: string) => void;
  onDraftChange: (field: keyof CoverLetterDraft, value: string) => void;
  onBack: () => void;
  onNext: () => void;
  onGenerate: () => void;
  onRegenerate: () => void;
  onImportCv: () => void;
  onApplyWriting: (tool: WritingTool, key: LetterParagraphKey, tone: LetterTone) => void;
  onDownloadPdf: () => void;
}

function StepIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="cl-step-intro">
      <p>{eyebrow}</p>
      <h2>{title}</h2>
      <span>{description}</span>
    </header>
  );
}

export function LetterForm({
  letter,
  draft,
  step,
  error,
  onStepSelect,
  onPersonalChange,
  onRecipientChange,
  onJobChange,
  onBackgroundChange,
  onDateChange,
  onDraftChange,
  onBack,
  onNext,
  onGenerate,
  onRegenerate,
  onImportCv,
  onApplyWriting,
  onDownloadPdf,
}: LetterFormProps) {
  const completed = [
    Boolean(letter.personal.fullName.trim() && letter.personal.email.trim()),
    Boolean(letter.recipient.company.trim()),
    Boolean(letter.job.jobTitle.trim()),
    hasBackgroundDetails(letter),
    Boolean(letter.draftEdited || draft.opening || draft.qualifications || draft.value),
  ];

  return (
    <div className="cl-form-shell">
      <nav className="cl-stepper" aria-label="Cover letter steps">
        <ol>
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            const active = step === index;
            const done = completed[index] && !active;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onStepSelect(index)}
                  aria-current={active ? "step" : undefined}
                  aria-label={`Step ${index + 1}: ${item.label}`}
                  className={cn("cl-step", active && "is-active", done && "is-done")}
                >
                  <span className="cl-step-dot">
                    {done ? (
                      <Check className="size-2.5" strokeWidth={2.8} aria-hidden="true" />
                    ) : (
                      <Icon className="size-3" strokeWidth={1.9} aria-hidden="true" />
                    )}
                  </span>
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="cl-form-scroll">
        {error ? (
          <div className="cl-form-error" role="alert">
            <span aria-hidden="true">!</span>
            <p>{error}</p>
          </div>
        ) : null}

        {step === 0 ? (
          <div className="cl-form-section">
            <StepIntro
              eyebrow="Step 01"
              title="Start with your details"
              description="These details sit at the top of the letter and appear in every export."
            />
            <div className="cl-import-card">
              <div>
                <p>Already have a CV in KriCV?</p>
                <span>Bring over your contact details and background in one click.</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onImportCv}
                className="shrink-0 gap-1.5 text-[10.5px]"
              >
                <FileInput className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                Import from My CV
              </Button>
            </div>

            <div className="cl-field-grid">
              <InputField
                label="Full name"
                hint="Required"
                value={letter.personal.fullName}
                onChange={(event) => onPersonalChange("fullName", event.target.value)}
                placeholder="e.g. Alex Morgan"
                autoComplete="name"
                maxLength={120}
              />
              <InputField
                label="Email address"
                hint="Required"
                type="email"
                value={letter.personal.email}
                onChange={(event) => onPersonalChange("email", event.target.value)}
                placeholder="e.g. alex@email.com"
                autoComplete="email"
                inputMode="email"
                maxLength={160}
              />
              <div className="cl-two-col">
                <InputField
                  label="Phone"
                  value={letter.personal.phone}
                  onChange={(event) => onPersonalChange("phone", event.target.value)}
                  placeholder="+1 (415) 555-0138"
                  autoComplete="tel"
                  type="tel"
                  maxLength={60}
                />
                <InputField
                  label="Location"
                  value={letter.personal.location}
                  onChange={(event) => onPersonalChange("location", event.target.value)}
                  placeholder="San Francisco, CA"
                  autoComplete="address-level2"
                  maxLength={100}
                />
              </div>
              <InputField
                label="LinkedIn"
                hint="Optional"
                value={letter.personal.linkedin}
                onChange={(event) => onPersonalChange("linkedin", event.target.value)}
                placeholder="linkedin.com/in/alexmorgan"
                inputMode="url"
                maxLength={300}
              />
              <InputField
                label="Portfolio or website"
                hint="Optional"
                value={letter.personal.portfolio}
                onChange={(event) => onPersonalChange("portfolio", event.target.value)}
                placeholder="alexmorgan.design"
                inputMode="url"
                maxLength={300}
              />
            </div>

            <p className="cl-privacy-note">
              Everything is stored only in this browser. No account, upload, or external
              service is used for the basic maker.
            </p>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="cl-form-section">
            <StepIntro
              eyebrow="Step 02"
              title="Address the letter"
              description="A named hiring manager feels more personal. If you do not have one, the letter will open with “Dear Hiring Manager”."
            />
            <div className="cl-field-grid">
              <InputField
                label="Hiring manager"
                hint="Optional"
                value={letter.recipient.hiringManager}
                onChange={(event) => onRecipientChange("hiringManager", event.target.value)}
                placeholder="e.g. Priya Raman"
                autoComplete="name"
                maxLength={120}
              />
              <InputField
                label="Company name"
                hint="Required"
                value={letter.recipient.company}
                onChange={(event) => onRecipientChange("company", event.target.value)}
                placeholder="e.g. Northstar Labs"
                autoComplete="organization"
                maxLength={160}
              />
              <TextareaField
                label="Company address"
                hint="Optional"
                value={letter.recipient.companyAddress}
                onChange={(event) => onRecipientChange("companyAddress", event.target.value)}
                placeholder={"475 Brannan Street\nSan Francisco, CA 94107"}
                rows={3}
                maxLength={300}
              />
              <FieldShell label="Letter date" hint="Shown in the letter">
                <input
                  type="date"
                  className="field-input"
                  value={letter.date}
                  onChange={(event) => onDateChange(event.target.value)}
                />
              </FieldShell>
            </div>

            <div className="cl-callout">
              <Mail className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <p>
                Add the company address if you have it. Your chosen date format lives in the
                Design panel, so you can change it without touching this date.
              </p>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="cl-form-section">
            <StepIntro
              eyebrow="Step 03"
              title="Ground it in the role"
              description="Paste the advert so the letter can use the language of the job. Nothing is sent anywhere."
            />
            <div className="cl-field-grid">
              <InputField
                label="Job title"
                hint="Required"
                value={letter.job.jobTitle}
                onChange={(event) => onJobChange("jobTitle", event.target.value)}
                placeholder="e.g. Senior Product Designer"
                maxLength={180}
              />
              <TextareaField
                label="Job description"
                hint="Optional, but recommended"
                value={letter.job.jobDescription}
                onChange={(event) => onJobChange("jobDescription", event.target.value)}
                placeholder="Paste the responsibilities, requirements, or the part of the advert that matters most."
                rows={7}
                maxLength={9000}
              />
              <InputField
                label="Where you found the job"
                hint="Optional"
                value={letter.job.jobSource}
                onChange={(event) => onJobChange("jobSource", event.target.value)}
                placeholder="e.g. the company careers page, LinkedIn, a referral"
                maxLength={160}
              />
            </div>
            <div className="cl-callout">
              <BriefcaseBusiness className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <p>
                The maker never invents experience from the job advert. It only uses the facts
                you enter in the next step.
              </p>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="cl-form-section">
            <StepIntro
              eyebrow="Step 04"
              title="Add your background"
              description="Write in plain language. Specific details make a stronger letter than a long list."
            />
            <div className="cl-field-grid">
              <TextareaField
                label="Education or qualification"
                hint="Optional"
                value={letter.background.education}
                onChange={(event) => onBackgroundChange("education", event.target.value)}
                placeholder="e.g. I completed a BFA in Interaction Design at California College of the Arts."
                rows={3}
                maxLength={1200}
              />
              <TextareaField
                label="Relevant work experience"
                hint="Optional"
                value={letter.background.experience}
                onChange={(event) => onBackgroundChange("experience", event.target.value)}
                placeholder="e.g. I have worked as a Product Designer at Haven Studio since 2021, where I…"
                rows={5}
                maxLength={2200}
              />
              <TextareaField
                label="Technical skills"
                hint="Optional"
                value={letter.background.skills}
                onChange={(event) => onBackgroundChange("skills", event.target.value)}
                placeholder="e.g. Figma, user research, design systems, prototyping"
                rows={2}
                maxLength={900}
              />
              <TextareaField
                label="Projects"
                hint="Optional"
                value={letter.background.projects}
                onChange={(event) => onBackgroundChange("projects", event.target.value)}
                placeholder="e.g. I designed Atlas, a design system used by three product teams."
                rows={3}
                maxLength={1500}
              />
              <TextareaField
                label="Achievements"
                hint="Optional"
                value={letter.background.achievements}
                onChange={(event) => onBackgroundChange("achievements", event.target.value)}
                placeholder="e.g. I received the 2024 Design Excellence Award."
                rows={3}
                maxLength={1500}
              />
              <TextareaField
                label="Why this role"
                hint="Optional"
                value={letter.background.motivation}
                onChange={(event) => onBackgroundChange("motivation", event.target.value)}
                placeholder="e.g. The role brings together the systems thinking and hands-on product work I want to do next."
                rows={3}
                maxLength={1200}
              />
            </div>
            <p className="cl-privacy-note">
              Only add claims you can support in an interview. The letter should sound like
              you, not like a template.
            </p>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="cl-form-section">
            <StepIntro
              eyebrow="Step 05"
              title="Make it yours"
              description="Edit any paragraph directly, or use the writing tools below. The preview follows every change."
            />

            {letter.draftEdited ? (
              <div className="cl-callout cl-callout-warm">
                <RotateCcw className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <p>
                  This is a custom version. Changes to your details will not overwrite it.
                  <button type="button" onClick={onRegenerate} className="cl-inline-action">
                    Regenerate from details
                  </button>
                </p>
              </div>
            ) : (
              <div className="cl-callout cl-callout-success">
                <Sparkles className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <p>
                  The draft updates automatically as you edit your details. Once you change a
                  paragraph here, it becomes your custom version.
                </p>
              </div>
            )}

            <div className="cl-field-grid">
              <InputField
                label="Greeting"
                value={draft.greeting}
                onChange={(event) => onDraftChange("greeting", event.target.value)}
                placeholder="Dear Hiring Manager,"
                maxLength={160}
              />
              <TextareaField
                label="Opening paragraph"
                value={draft.opening}
                onChange={(event) => onDraftChange("opening", event.target.value)}
                rows={4}
                maxLength={1800}
              />
              <TextareaField
                label="Qualifications"
                value={draft.qualifications}
                onChange={(event) => onDraftChange("qualifications", event.target.value)}
                rows={5}
                maxLength={2400}
              />
              <TextareaField
                label="Value you bring"
                value={draft.value}
                onChange={(event) => onDraftChange("value", event.target.value)}
                rows={4}
                maxLength={1800}
              />
              <TextareaField
                label="Closing"
                value={draft.closing}
                onChange={(event) => onDraftChange("closing", event.target.value)}
                rows={4}
                maxLength={1600}
              />
              <InputField
                label="Sign-off"
                value={draft.signoff}
                onChange={(event) => onDraftChange("signoff", event.target.value)}
                placeholder="Sincerely,"
                maxLength={100}
              />
            </div>

            <WritingAssist onApply={onApplyWriting} />

            <div className="cl-letter-tip">
              <ChevronRight className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <p>
                For a one-page letter, keep it to roughly 250–350 words. The preview shows an
                extra page automatically if the text runs longer.
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <footer className="cl-form-footer">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          disabled={step === 0}
          className={cn("gap-1.5 text-[11px]", step === 0 && "invisible")}
        >
          <ArrowLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Back
        </Button>

        {step < 3 ? (
          <Button type="button" size="sm" onClick={onNext} className="gap-1.5 text-[11px]">
            Continue
            <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </Button>
        ) : step === 3 ? (
          <Button type="button" size="sm" onClick={onGenerate} className="gap-1.5 text-[11px]">
            <Sparkles className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
            Generate cover letter
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={onDownloadPdf} className="gap-1.5 text-[11px]">
            <Download className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
            Download PDF
          </Button>
        )}
      </footer>
    </div>
  );
}
