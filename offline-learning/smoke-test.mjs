import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const chromePath =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const pageUrl = pathToFileURL(join(import.meta.dirname, "index.html")).href;
const port = 9337;
const profile = await mkdtemp(join(tmpdir(), "codex-learning-test-"));

const browser = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    pageUrl
  ],
  { stdio: "ignore" }
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getPageTarget() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await response.json();
      const page = targets.find(
        (target) => target.type === "page" && target.url.startsWith("file:")
      );
      if (page) return page;
    } catch {
      // Chrome is still starting.
    }
    await sleep(100);
  }
  throw new Error("Timed out while starting headless Chrome");
}

const target = await getPageTarget();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let commandId = 0;
const pending = new Map();

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (!message.id) return;
  const handlers = pending.get(message.id);
  if (!handlers) return;
  pending.delete(message.id);
  if (message.error) handlers.reject(new Error(message.error.message));
  else handlers.resolve(message.result);
});

function command(method, params = {}) {
  const id = ++commandId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
  });
}

async function evaluate(expression) {
  const result = await command("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || "Browser evaluation failed");
  }
  return result.result.value;
}

async function waitFor(expression, message) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (await evaluate(expression)) return;
    await sleep(80);
  }
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  await command("Runtime.enable");
  await command("Page.enable");
  await waitFor(
    "Boolean(document.querySelector('.lesson[data-lesson-id=\"overview\"]'))",
    "Initial lesson did not render"
  );

  const quizResult = await evaluate(`(() => {
    localStorage.removeItem("codex-desktop-learning-v1");
    const card = document.querySelector('[data-quiz-id="q1"]');
    card.querySelector('input[value="1"]').click();
    card.querySelector('[data-action="check-quiz"]').click();
    return {
      correct: card.classList.contains("is-correct"),
      feedback: card.querySelector(".quiz-feedback").textContent
    };
  })()`);
  assert(quizResult.correct, "Correct quiz answer was not accepted");
  assert(
    quizResult.feedback.includes("回答正确"),
    "Quiz feedback was not displayed"
  );

  await evaluate(
    `document.querySelector('[data-action="toggle-complete"]').click()`
  );
  const progress = await evaluate(
    `({ text: document.getElementById("progressText").textContent, stored: JSON.parse(localStorage.getItem("codex-desktop-learning-v1")) })`
  );
  assert(progress.text.includes("1 / 11"), "Completion progress did not update");
  assert(
    progress.stored.completed.includes("overview"),
    "Completion was not persisted"
  );

  await evaluate(`location.hash = "#lesson-audit"`);
  await waitFor(
    "Boolean(document.querySelector('.lesson[data-lesson-id=\"audit\"]'))",
    "Audit lesson did not render"
  );
  const auditText = await evaluate(
    `document.querySelector(".audit-table tbody td").textContent`
  );
  assert(auditText.includes("AGENTS.md"), "Audit table first cell is incomplete");
  assert(
    !auditText.includes("<code>"),
    "Audit table contains unrendered code markup"
  );

  await command("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await sleep(150);
  const mobile = await evaluate(`({
    viewport: window.innerWidth,
    pageWidth: document.documentElement.scrollWidth,
    sidebarHidden: getComputedStyle(document.getElementById("sidebar")).position === "fixed"
  })`);
  assert(
    mobile.pageWidth <= mobile.viewport + 1,
    `Mobile layout overflows horizontally: ${mobile.pageWidth}px > ${mobile.viewport}px`
  );
  assert(mobile.sidebarHidden, "Mobile navigation did not switch to drawer mode");

  console.log("Smoke test passed: render, quiz, progress, audit, mobile layout.");
} finally {
  socket.close();
  browser.kill();
  await sleep(150);
  await rm(profile, { recursive: true, force: true });
}
