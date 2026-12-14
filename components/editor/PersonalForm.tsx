"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, Trash2, UserRound } from "lucide-react";
import { InputField } from "@/components/ui/Field";
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { ExamplesMenu } from "@/components/editor/ExamplesMenu";
import { Button } from "@/components/ui/Button";
import { WritingTips } from "@/components/editor/WritingTips";
import { ROLE_EXAMPLES } from "@/lib/examples";
import { SUMMARY_WRITING_TIPS } from "@/lib/writing-tips";
import { plainTextToRichHtml, richTextPlainLength } from "@/lib/rich-text";
import type { PersonalInfo } from "@/lib/types";
import { getInitials, normalizeUrl } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    return createImageBitmap(file);
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function resizePhoto(file: File): Promise<string> {
  const image = await loadImage(file);
  const size = 480;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);
  const sourceWidth = "width" in image ? image.width : 0;
  const sourceHeight = "height" in image ? image.height : 0;
  const scale = Math.max(size / sourceWidth, size / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  if ("close" in image && typeof image.close === "function") image.close();
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function PersonalForm({
  personal,
  onChange,
}: {
  personal: PersonalInfo;
  onChange: (field: keyof PersonalInfo, value: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const emailInvalid = personal.email.trim().length > 0 && !EMAIL_RE.test(personal.email.trim());
  const websiteInvalid =
    personal.website.trim().length > 0 && normalizeUrl(personal.website) === null;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) {
      setPhotoError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setPhotoError("That image is over 12 MB. Choose a smaller file.");
      return;
    }
    setPhotoBusy(true);
    try {
      const data = await resizePhoto(file);
      onChange("photo", data);
    } catch {
      setPhotoError("Could not read that image. Try a different file.");
    } finally {
      setPhotoBusy(false);
    }
  };

  return (
    <div id="editor-personal" className="section-card scroll-mt-4">
      <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-3">
        <span className="flex size-8 items-center justify-center rounded-lg border border-line bg-[#eff6ff] text-rust">
          <UserRound className="size-3.5" strokeWidth={1.9} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[13px] font-semibold tracking-[-0.01em]">Personal details</h2>
          <p className="text-[11px] text-muted">The first thing a recruiter will see.</p>
        </div>
        <ExamplesMenu
          label="Examples"
          title="Professional summary examples"
          items={ROLE_EXAMPLES.map((role) => ({ label: role.label, text: role.summary }))}
          onPick={(text) => onChange("summary", plainTextToRichHtml(text))}
        />
      </div>

      <div className="space-y-3 p-3.5">
        <div className="flex items-center gap-3 rounded-[10px] border border-line bg-[#fbfcfe] p-2.5">
          <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-white text-[14px] font-semibold text-rust">
            {personal.photo ? (
              <img src={personal.photo} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              getInitials(personal.fullName || "CV")
            )}
            {photoBusy && (
              <span className="absolute inset-0 flex items-center justify-center bg-white/75">
                <Loader2 className="size-4 animate-spin text-rust" strokeWidth={2} />
              </span>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-medium text-ink">Profile photo</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-[#64748b]">
              Optional. Resized in your browser; never uploaded.
            </p>
            {photoError && <p className="mt-1 text-[10px] text-[#b91c1c]">{photoError}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={photoBusy}
              className="h-7 px-2 text-[10.5px]"
            >
              <Camera className="size-3" strokeWidth={1.9} />
              {personal.photo ? "Change" : "Add"}
            </Button>
            {personal.photo && (
              <button
                type="button"
                onClick={() => onChange("photo", "")}
                className="flex size-7 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                aria-label="Remove profile photo"
                title="Remove photo"
              >
                <Trash2 className="size-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
              event.target.value = "";
            }}
            aria-label="Upload profile photo"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InputField
            label="Full name"
            placeholder="e.g. Jamie Chen"
            value={personal.fullName}
            onChange={(event) => onChange("fullName", event.target.value)}
            autoComplete="name"
            containerClassName="sm:col-span-2"
          />
          <InputField
            label="Job title"
            placeholder="e.g. Product Designer"
            value={personal.jobTitle}
            onChange={(event) => onChange("jobTitle", event.target.value)}
            autoComplete="organization-title"
            containerClassName="sm:col-span-2"
          />

          <div>
            <InputField
              label="Email"
              type="email"
              placeholder="you@email.com"
              value={personal.email}
              onChange={(event) => onChange("email", event.target.value)}
              autoComplete="email"
              aria-invalid={emailInvalid}
            />
            {emailInvalid && (
              <p className="mt-1 text-[10px] leading-snug text-[#b91c1c]">
                Enter a valid email address, like you@email.com.
              </p>
            )}
          </div>
          <InputField
            label="Phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={personal.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            autoComplete="tel"
          />
          <InputField
            label="Location"
            placeholder="City, Country"
            value={personal.location}
            onChange={(event) => onChange("location", event.target.value)}
            autoComplete="address-level2"
          />
          <div>
            <InputField
              label="Portfolio / website"
              placeholder="yourportfolio.com"
              value={personal.website}
              onChange={(event) => onChange("website", event.target.value)}
              autoComplete="url"
              aria-invalid={websiteInvalid}
            />
            {websiteInvalid && (
              <p className="mt-1 text-[10px] leading-snug text-[#b91c1c]">
                Use a web address, like yourportfolio.com.
              </p>
            )}
          </div>
          <InputField
            label="LinkedIn"
            placeholder="linkedin.com/in/you"
            value={personal.linkedin}
            onChange={(event) => onChange("linkedin", event.target.value)}
          />
          <InputField
            label="GitHub"
            placeholder="github.com/you"
            value={personal.github}
            onChange={(event) => onChange("github", event.target.value)}
          />

          <div id="editor-summary" className="space-y-2 sm:col-span-2">
            <WritingTips {...SUMMARY_WRITING_TIPS} />
            <RichTextEditor
              label="Professional summary"
              hint={`${richTextPlainLength(personal.summary)}/600`}
              placeholder="Two or three sentences on what you do best and the impact you make."
              value={personal.summary}
              onChange={(value) => onChange("summary", value)}
              rows={4}
              maxLength={600}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
