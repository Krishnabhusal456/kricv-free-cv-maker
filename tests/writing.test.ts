import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import {
  buildRewriteMessages,
  chatCompletionsUrl,
  cleanRewriteOutput,
  clearAiRewriteSettings,
  introducedNumbers,
  listRewritePassages,
  loadAiRewriteSettings,
  normalizeEndpoint,
  requestRewrite,
  RewriteError,
  saveAiRewriteSettings,
  type RewritePassage,
} from "@/lib/ai-rewrite";
import { buildChecklist } from "@/lib/checklist";
import { DEFAULT_DOCUMENT, createBlankDocument } from "@/lib/defaults";
import { lintResume, lintText } from "@/lib/writing-lint";
import { installWindow, MemoryStorage, uninstallWindow } from "./memory-storage";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

describe("writing linter", () => {
  test("flags weak phrases, passive voice, filler, clichés, and typos", () => {
    const issues = lintText(
      "Responsible for the roadmap. The platform was used by 400 customers. This is really a team player move. I recieve feedback well.",
      { target: { kind: "summary" }, where: "Summary" },
    );
    const rules = new Set(issues.map((issue) => issue.rule));
    assert.equal(rules.has("weak-verb"), true);
    assert.equal(rules.has("passive-voice"), true);
    assert.equal(rules.has("filler"), true);
    assert.equal(rules.has("cliche"), true);
    assert.equal(rules.has("typo"), true);
  });

  test("flags a long line and the first-person voice in bullets", () => {
    const longLine = `${"Delivered cross-functional improvements across the product area ".repeat(
      5,
    )}with measurable results.`;
    const longIssues = lintText(longLine, {
      target: { kind: "entry", sectionId: "s", entryId: "e" },
      where: "Experience",
    });
    assert.equal(
      longIssues.some((issue) => issue.rule === "long-line"),
      true,
    );

    const firstPerson = lintText("I built a dashboard for the support team.", {
      target: { kind: "entry", sectionId: "s", entryId: "e" },
      where: "Experience",
      checkFirstPerson: true,
    });
    assert.equal(
      firstPerson.some((issue) => issue.rule === "first-person"),
      true,
    );
  });

  test("checks measurable results only when asked", () => {
    const withoutMetric = lintText("Built a dashboard for the support team.", {
      target: { kind: "entry", sectionId: "s", entryId: "e" },
      where: "Experience",
      checkMetrics: true,
    });
    assert.equal(
      withoutMetric.some((issue) => issue.rule === "no-metric"),
      true,
    );

    const withMetric = lintText("Built 3 dashboards for the support team.", {
      target: { kind: "entry", sectionId: "s", entryId: "e" },
      where: "Experience",
      checkMetrics: true,
    });
    assert.equal(
      withMetric.some((issue) => issue.rule === "no-metric"),
      false,
    );
  });

  test("flags repeated opening verbs and long summaries", () => {
    const repeated = lintText("Led alpha.\nLed beta.\nLed gamma.", {
      target: { kind: "entry", sectionId: "s", entryId: "e" },
      where: "Experience",
    });
    assert.equal(
      repeated.some((issue) => issue.rule === "repeated-opener"),
      true,
    );

    const longSummary = lintText("A".repeat(620), {
      target: { kind: "summary" },
      where: "Summary",
      checkSummaryLength: true,
    });
    assert.equal(
      longSummary.some((issue) => issue.rule === "summary-long"),
      true,
    );
  });

  test("leaves a clean, evidence-led bullet alone", () => {
    const issues = lintText(
      "Led a 6-person team to ship onboarding, lifting activation by 25%.",
      {
        target: { kind: "entry", sectionId: "s", entryId: "e" },
        where: "Experience",
        checkMetrics: true,
        checkFirstPerson: true,
      },
    );
    assert.deepEqual(issues, []);
  });

  test("collects issues from the summary and visible entries", () => {
    const document = clone(createBlankDocument());
    document.personal.summary = "Responsible for a lot of things.";
    document.sections[0] = {
      ...document.sections[0],
      kind: "experience",
      visible: true,
      entries: [
        {
          id: "entry-one",
          title: "Designer",
          subtitle: "Studio",
          location: "",
          startDate: "2020",
          endDate: "2022",
          url: "",
          description: "Built a dashboard for the support team.",
        },
      ],
    };

    const report = lintResume(document);
    assert.equal(report.total > 0, true);
    assert.equal(
      report.issues.some((issue) => issue.target.kind === "summary"),
      true,
    );
    assert.equal(
      report.issues.some(
        (issue) => issue.target.kind === "entry" && issue.rule === "no-metric",
      ),
      true,
    );
  });
});

describe("completeness checklist", () => {
  test("the sample CV is complete", () => {
    const checklist = buildChecklist(DEFAULT_DOCUMENT);
    assert.equal(checklist.score, 100);
    assert.equal(checklist.coreDone, checklist.coreTotal);
    const metric = checklist.items.find((item) => item.id === "metric");
    assert.equal(metric?.done, true);
  });

  test("a blank CV starts at zero", () => {
    const checklist = buildChecklist(createBlankDocument());
    assert.equal(checklist.score, 0);
    assert.equal(checklist.coreDone, 0);
  });

  test("removing measurable results lowers the score", () => {
    const document = clone(DEFAULT_DOCUMENT);
    const experience = document.sections.find((section) => section.kind === "experience");
    assert.ok(experience && "entries" in experience);
    experience.entries.forEach((entry) => {
      entry.description = entry.description.replace(/\d+/g, "");
    });

    const checklist = buildChecklist(document);
    const metric = checklist.items.find((item) => item.id === "metric");
    assert.equal(metric?.done, false);
    assert.equal(checklist.score < 100, true);
  });

  test("hidden sections do not count as complete", () => {
    const document = clone(DEFAULT_DOCUMENT);
    const experience = document.sections.find((section) => section.kind === "experience");
    assert.ok(experience);
    experience.visible = false;

    const checklist = buildChecklist(document);
    const role = checklist.items.find((item) => item.id === "experience");
    assert.equal(role?.done, false);
  });
});

describe("AI rewrite settings", () => {
  after(uninstallWindow);

  test("accepts https endpoints and local http only", () => {
    assert.equal(normalizeEndpoint("api.openai.com/v1/"), "https://api.openai.com/v1");
    assert.equal(normalizeEndpoint("http://localhost:11434/v1"), "http://localhost:11434/v1");
    assert.equal(normalizeEndpoint("http://127.0.0.1:8080/v1"), "http://127.0.0.1:8080/v1");
    assert.equal(normalizeEndpoint("http://api.openai.com/v1"), null);
    assert.equal(normalizeEndpoint("not a url"), null);
    assert.equal(normalizeEndpoint(""), null);
  });

  test("builds a chat completions URL without duplicating the path", () => {
    assert.equal(
      chatCompletionsUrl("https://api.openai.com/v1"),
      "https://api.openai.com/v1/chat/completions",
    );
    assert.equal(
      chatCompletionsUrl("https://api.openai.com/v1/chat/completions"),
      "https://api.openai.com/v1/chat/completions",
    );
    assert.equal(chatCompletionsUrl("http://api.openai.com/v1"), null);
  });

  test("keeps the key in session storage unless the user opts in", () => {
    const local = new MemoryStorage();
    const session = new MemoryStorage();
    installWindow(local, session);
    clearAiRewriteSettings();

    const settings = {
      endpoint: "https://api.openai.com/v1",
      model: "test-model",
      apiKey: "sk-session",
      rememberKey: false,
    };
    assert.equal(saveAiRewriteSettings(settings), true);
    assert.equal(local.getItem("kricv:ai-rewrite:v1")?.includes("sk-session"), false);
    assert.equal(session.getItem("kricv:ai-rewrite-key:v1"), "sk-session");
    assert.equal(loadAiRewriteSettings().apiKey, "sk-session");

    assert.equal(saveAiRewriteSettings({ ...settings, rememberKey: true }), true);
    assert.equal(local.getItem("kricv:ai-rewrite:v1")?.includes("sk-session"), true);
    assert.equal(session.getItem("kricv:ai-rewrite-key:v1"), null);
    assert.equal(loadAiRewriteSettings().rememberKey, true);
    assert.equal(loadAiRewriteSettings().apiKey, "sk-session");

    clearAiRewriteSettings();
    assert.equal(local.getItem("kricv:ai-rewrite:v1"), null);
    assert.equal(session.getItem("kricv:ai-rewrite-key:v1"), null);
    assert.equal(loadAiRewriteSettings().apiKey, "");
  });

  test("lists the summary and entry descriptions as passages", () => {
    const passages = listRewritePassages(DEFAULT_DOCUMENT);
    assert.equal(passages[0].id, "summary");
    assert.equal(passages[0].target.kind, "summary");
    assert.equal(
      passages.some(
        (passage) =>
          passage.target.kind === "entry" && passage.target.sectionId === "section-experience",
      ),
      true,
    );
    assert.equal(
      passages.some((passage) => passage.asList),
      true,
    );
  });

  test("prompts the provider not to invent facts", () => {
    const passage: RewritePassage = {
      id: "summary",
      target: { kind: "summary" },
      label: "Professional summary",
      text: "Product designer with 8 years of experience.",
      asList: false,
    };
    const { system, user } = buildRewriteMessages(passage, "Make it shorter.");
    assert.match(system, /Never invent/);
    assert.match(system, /Keep every fact and number/);
    assert.match(user, /Make it shorter\./);
    assert.match(user, /Product designer with 8 years/);
  });

  test("cleans fences and bullet markers", () => {
    assert.equal(
      cleanRewriteOutput("```markdown\n- First point\n- Second point\n```", true),
      "First point\nSecond point",
    );
    assert.equal(
      cleanRewriteOutput("Here is the rewritten text: A calmer summary.", false),
      "A calmer summary.",
    );
  });

  test("spots figures that were not in the original", () => {
    assert.deepEqual(
      introducedNumbers(
        "Improved activation by 25% in 2024.",
        "Improved activation by 25% in 2024, reaching 3,000 users.",
      ),
      ["3000"],
    );
    assert.deepEqual(
      introducedNumbers("Led 6 people.", "Led 6 people across two teams."),
      [],
    );
  });

  test("sends one request and returns cleaned text", async () => {
    const requests: Array<{ url: string; init?: RequestInit }> = [];
    const fakeFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      requests.push({ url: String(input), init });
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: "```text\n- Shipped onboarding\n- Lifted activation by 25%\n```" } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;
    const passage: RewritePassage = {
      id: "entry",
      target: { kind: "entry", sectionId: "s", entryId: "e" },
      label: "Experience: Designer",
      text: "Built onboarding.\nActivation rose 25%.",
      asList: true,
    };

    const text = await requestRewrite(
      {
        endpoint: "https://api.openai.com/v1",
        model: "test-model",
        apiKey: "sk-test",
        rememberKey: false,
      },
      passage,
      "Make it sharper.",
      { fetchImpl: fakeFetch },
    );

    assert.equal(text, "Shipped onboarding\nLifted activation by 25%");
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, "https://api.openai.com/v1/chat/completions");
    const headers = new Headers(requests[0].init?.headers);
    assert.equal(headers.get("Authorization"), "Bearer sk-test");
    const body = JSON.parse(String(requests[0].init?.body)) as {
      model: string;
      messages: Array<{ role: string; content: string }>;
    };
    assert.equal(body.model, "test-model");
    assert.equal(body.messages[0].role, "system");
  });

  test("maps provider failures to readable errors", async () => {
    const fakeFetch = (async () =>
      new Response(JSON.stringify({ error: { message: "bad key" } }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;
    const passage: RewritePassage = {
      id: "summary",
      target: { kind: "summary" },
      label: "Summary",
      text: "A summary.",
      asList: false,
    };

    await assert.rejects(
      requestRewrite(
        {
          endpoint: "https://api.openai.com/v1",
          model: "test-model",
          apiKey: "sk-bad",
          rememberKey: false,
        },
        passage,
        "",
        { fetchImpl: fakeFetch },
      ),
      (error: unknown) =>
        error instanceof RewriteError &&
        error.code === "auth" &&
        error.status === 401,
    );
  });

  test("rejects an empty provider response", async () => {
    const fakeFetch = (async () =>
      new Response(JSON.stringify({ choices: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;
    const passage: RewritePassage = {
      id: "summary",
      target: { kind: "summary" },
      label: "Summary",
      text: "A summary.",
      asList: false,
    };

    await assert.rejects(
      requestRewrite(
        {
          endpoint: "https://api.openai.com/v1",
          model: "test-model",
          apiKey: "sk-test",
          rememberKey: false,
        },
        passage,
        "",
        { fetchImpl: fakeFetch },
      ),
      (error: unknown) =>
        error instanceof RewriteError && error.code === "response",
    );
  });
});
