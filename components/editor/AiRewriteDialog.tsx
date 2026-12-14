"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InputField, SelectField, TextareaField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import {
  DEFAULT_AI_REWRITE_SETTINGS,
  DEFAULT_REWRITE_INSTRUCTION,
  RewriteError,
  chatCompletionsUrl,
  cleanRewriteOutput,
  clearAiRewriteSettings,
  introducedNumbers,
  listRewritePassages,
  loadAiRewriteSettings,
  providerHost,
  requestRewrite,
  rewriteTargetKey,
  saveAiRewriteSettings,
  type AiRewriteSettings,
  type RewritePassage,
  type RewriteTarget,
} from "@/lib/ai-rewrite";
import type { ResumeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

type Phase = "idle" | "requesting" | "done";

export function AiRewriteDialog({
  open,
  onClose,
  document,
  initialTarget,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  document: ResumeDocument;
  initialTarget?: RewriteTarget;
  onApply: (target: RewriteTarget, text: string, asList: boolean) => void;
}) {
  const passages = useMemo(() => listRewritePassages(document), [document]);
  const [settings, setSettings] = useState<AiRewriteSettings>(DEFAULT_AI_REWRITE_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [revealKey, setRevealKey] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [instruction, setInstruction] = useState(DEFAULT_REWRITE_INSTRUCTION);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const selected = passages.find((passage) => passage.id === selectedId) ?? null;
  const host = providerHost(settings.endpoint);
  const endpointValid = chatCompletionsUrl(settings.endpoint) !== null;
  const introduced = selected && phase === "done" ? introducedNumbers(selected.text, result) : [];

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      abortRef.current = null;
      return;
    }

    const loaded = loadAiRewriteSettings();
    setSettings(loaded);
    setSettingsOpen(!loaded.apiKey);
    setRevealKey(false);

    const match = initialTarget
      ? passages.find(
          (passage) => rewriteTargetKey(passage.target) === rewriteTargetKey(initialTarget),
        )
      : passages[0];
    setSelectedId(match?.id ?? "");
    setInstruction(DEFAULT_REWRITE_INSTRUCTION);
    setPhase("idle");
    setResult("");
    setError(null);
  }, [open, initialTarget, passages]);

  const stopRequest = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase("idle");
  };

  const handleClose = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    onClose();
  }, [onClose]);

  const handleSelect = (passage: RewritePassage | undefined) => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSelectedId(passage?.id ?? "");
    setPhase("idle");
    setResult("");
    setError(null);
  };

  const handleRememberChange = (checked: boolean) => {
    const next = { ...settings, rememberKey: checked };
    setSettings(next);
    saveAiRewriteSettings(next);
  };

  const handleForgetSettings = () => {
    clearAiRewriteSettings();
    setSettings(DEFAULT_AI_REWRITE_SETTINGS);
    setRevealKey(false);
    setSettingsOpen(true);
    setError(null);
  };

  const handleSend = async () => {
    if (!selected) return;
    if (!endpointValid) {
      setSettingsOpen(true);
      setError("Enter an https API base URL. HTTP is allowed only for localhost.");
      return;
    }
    if (!settings.model.trim()) {
      setSettingsOpen(true);
      setError("Enter the provider's model name.");
      return;
    }
    if (!settings.apiKey.trim()) {
      setSettingsOpen(true);
      setError("Add an API key before sending.");
      return;
    }

    const next = {
      ...settings,
      endpoint: settings.endpoint.trim(),
      model: settings.model.trim(),
      apiKey: settings.apiKey.trim(),
    };
    setSettings(next);
    saveAiRewriteSettings(next);

    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("requesting");
    setResult("");
    setError(null);

    try {
      const text = await requestRewrite(next, selected, instruction, {
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setResult(text);
      setPhase("done");
    } catch (cause) {
      if (cause instanceof RewriteError && cause.code === "aborted") return;
      setPhase("idle");
      setError(
        cause instanceof RewriteError
          ? cause.message
          : "The rewrite failed. Check your connection and try again.",
      );
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  const handleApply = () => {
    if (!selected) return;
    const clean = cleanRewriteOutput(result, selected.asList);
    if (!clean) {
      setError("The rewritten text is empty. Add some text before applying.");
      return;
    }
    onApply(selected.target, clean, selected.asList);
    handleClose();
  };

  const keyStored = settings.rememberKey
    ? "This key is saved in this browser's local storage, unencrypted."
    : "This key stays in this tab's session storage until you close it.";

  const footer = !passages.length ? null : phase === "done" ? (
    <>
      <Button variant="ghost" onClick={handleClose} className="mr-auto">
        Discard
      </Button>
      <Button variant="secondary" onClick={handleSend} disabled={!selected}>
        Try again
      </Button>
      <Button onClick={handleApply} disabled={!result.trim()}>
        <Check className="size-3.5" strokeWidth={2} />
        Apply to CV
      </Button>
    </>
  ) : phase === "requesting" ? (
    <>
      <Button variant="ghost" onClick={stopRequest} className="mr-auto">
        Cancel request
      </Button>
      <Button disabled>
        <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
        Waiting for {host}
      </Button>
    </>
  ) : (
    <>
      <Button variant="ghost" onClick={handleClose}>
        Cancel
      </Button>
      <Button onClick={() => void handleSend()} disabled={!selected}>
        <Send className="size-3.5" strokeWidth={2} />
        Send to {host}
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Rewrite with AI"
      description="Optional, opt-in, and powered by your own provider account. Only the passage you choose is sent."
      icon={<WandSparkles className="size-[18px]" strokeWidth={1.8} />}
      panelStyle={{ maxWidth: "42rem" }}
      footer={footer}
    >
      <div className="space-y-4 px-5 py-4 sm:px-6">
        <div className="flex items-start gap-2.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2.5">
          <ShieldAlert
            className="mt-0.5 size-3.5 shrink-0 text-[#b45309]"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <div className="text-[10.5px] leading-relaxed text-[#92400e]">
            <p className="font-semibold">Your text leaves this browser.</p>
            <p className="mt-0.5">
              When you press Send, the selected passage is sent directly from your browser to{" "}
              <span className="font-semibold">{host}</span>. KriCV has no server, proxy, or
              logging in this request. The provider may keep its own logs under its own policy.
              Never paste a passage you are not allowed to share.
            </p>
          </div>
        </div>

        {!passages.length ? (
          <div className="rounded-lg border border-dashed border-[#cbd5e1] bg-white/60 px-4 py-6 text-center">
            <p className="text-[12px] font-medium text-ink-soft">Nothing to rewrite yet.</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Add a summary or an entry description first, then come back.
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-line bg-white">
              <button
                type="button"
                onClick={() => setSettingsOpen((current) => !current)}
                aria-expanded={settingsOpen}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
              >
                <KeyRound className="size-3.5 shrink-0 text-rust" strokeWidth={1.9} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-medium text-ink">
                    Provider connection
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-[#64748b]">
                    {settings.model.trim() || "No model"} · {host}
                    {settings.apiKey.trim() ? " · key loaded" : " · no key"}
                  </span>
                </span>
                <span className="text-[10px] font-medium text-rust">
                  {settingsOpen ? "Hide" : "Edit"}
                </span>
              </button>

              {settingsOpen && (
                <div className="space-y-2.5 border-t border-line px-3 py-3">
                  <InputField
                    label="API base URL"
                    placeholder="https://api.openai.com/v1"
                    value={settings.endpoint}
                    onChange={(event) => {
                      setSettings((current) => ({ ...current, endpoint: event.target.value }));
                      setError(null);
                    }}
                    spellCheck={false}
                    autoComplete="off"
                    aria-invalid={!endpointValid && settings.endpoint.trim().length > 0}
                  />
                  <p
                    className={cn(
                      "text-[9.5px] leading-relaxed",
                      endpointValid ? "text-[#64748b]" : "text-[#b91c1c]",
                    )}
                  >
                    {endpointValid
                      ? `Requests go to ${host}/chat/completions using an OpenAI-compatible API.`
                      : "Use an https address, or http only for localhost / 127.0.0.1."}
                  </p>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <InputField
                      label="Model"
                      placeholder="gpt-4o-mini"
                      value={settings.model}
                      onChange={(event) => {
                        setSettings((current) => ({ ...current, model: event.target.value }));
                        setError(null);
                      }}
                      spellCheck={false}
                      autoComplete="off"
                    />
                    <InputField
                      label="API key"
                      type={revealKey ? "text" : "password"}
                      placeholder="sk-…"
                      value={settings.apiKey}
                      onChange={(event) => {
                        setSettings((current) => ({ ...current, apiKey: event.target.value }));
                        setError(null);
                      }}
                      spellCheck={false}
                      autoComplete="off"
                      aria-invalid={Boolean(error && /api key/i.test(error))}
                    />
                  </div>

                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <label className="flex max-w-[22rem] cursor-pointer items-start gap-2 text-[10px] leading-relaxed text-[#475569]">
                      <input
                        type="checkbox"
                        checked={settings.rememberKey}
                        onChange={(event) => handleRememberChange(event.target.checked)}
                        className="mt-0.5 size-3.5 shrink-0 accent-[#2563eb]"
                      />
                      <span>
                        <span className="font-medium text-ink">Remember this key on this device</span>
                        <span className="mt-0.5 block text-[#64748b]">{keyStored}</span>
                      </span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRevealKey((current) => !current)}
                        className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[10px] font-medium text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
                      >
                        {revealKey ? (
                          <EyeOff className="size-3" strokeWidth={1.9} aria-hidden="true" />
                        ) : (
                          <Eye className="size-3" strokeWidth={1.9} aria-hidden="true" />
                        )}
                        {revealKey ? "Hide" : "Show"} key
                      </button>
                      <button
                        type="button"
                        onClick={handleForgetSettings}
                        className="inline-flex h-7 items-center rounded-md px-2 text-[10px] font-medium text-[#b91c1c] transition-colors hover:bg-[#fef2f2] focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
                      >
                        Forget saved settings
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <SelectField
              label="Passage to rewrite"
              value={selectedId}
              onChange={(event) =>
                handleSelect(passages.find((passage) => passage.id === event.target.value))
              }
            >
              {passages.map((passage) => (
                <option key={passage.id} value={passage.id}>
                  {passage.label}
                </option>
              ))}
            </SelectField>

            {selected && (
              <div className="rounded-lg border border-line bg-white px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9.5px] font-semibold tracking-[0.1em] text-[#64748b] uppercase">
                    Original text
                  </p>
                  <span className="font-mono text-[9.5px] text-[#94a3b8]">
                    {selected.text.length.toLocaleString()} chars
                  </span>
                </div>
                <pre className="mt-1.5 max-h-32 overflow-y-auto font-sans text-[10.5px] leading-relaxed whitespace-pre-wrap text-[#475569]">
                  {selected.text}
                </pre>
              </div>
            )}

            <InputField
              label="Instruction"
              hint={`${instruction.length}/400`}
              placeholder={DEFAULT_REWRITE_INSTRUCTION}
              value={instruction}
              maxLength={400}
              onChange={(event) => setInstruction(event.target.value)}
            />

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5 text-[10.5px] leading-relaxed text-[#991b1b]"
              >
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.9} />
                <span>{error}</span>
              </div>
            )}

            {phase === "requesting" && (
              <div className="flex items-center gap-2 rounded-lg border border-[#dbeafe] bg-rust-soft/60 px-3 py-2.5 text-[10.5px] text-[#475569]">
                <Loader2 className="size-3.5 animate-spin text-rust" strokeWidth={2} />
                Waiting for {host}. This can take up to 30 seconds.
              </div>
            )}

            {phase === "done" && (
              <div className="space-y-2.5">
                <TextareaField
                  label="Review the rewrite"
                  hint="Edit freely — nothing changes until you apply"
                  rows={7}
                  value={result}
                  onChange={(event) => setResult(event.target.value)}
                />

                {introduced.length ? (
                  <div className="flex items-start gap-2 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2.5 text-[10.5px] leading-relaxed text-[#92400e]">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.9} />
                    <span>
                      <span className="font-semibold">Check the new figures.</span> The rewrite adds{" "}
                      {introduced.map((token) => `“${token}”`).join(", ")}. AI can invent numbers.
                      Confirm each one is true or remove it before applying.
                    </span>
                  </div>
                ) : (
                  <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-[#64748b]">
                    <Check className="mt-0.5 size-3 shrink-0 text-[#15803d]" strokeWidth={2.2} />
                    No new figures detected. Still check names, tools, and claims — the model can
                    be subtle or wrong.
                  </p>
                )}
              </div>
            )}

            <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-[#64748b]">
              <Sparkles className="mt-0.5 size-3 shrink-0 text-rust" strokeWidth={1.9} aria-hidden="true" />
              The rewrite never applies automatically. You review and edit it first. If the provider
              blocks browser requests with CORS, use a compatible endpoint or proxy you control.
            </p>
          </>
        )}
      </div>
    </Modal>
  );
}
