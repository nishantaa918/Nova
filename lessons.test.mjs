import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { lessons, findLesson } from "../js/lessons/index.js";
import { meta as projectileMeta } from "../js/lessons/projectile-motion.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const read = (p) => readFileSync(join(root, p), "utf8");

test("every registry entry is complete", () => {
  assert.ok(lessons.length > 0, "registry should not be empty");
  for (const lesson of lessons) {
    for (const field of ["id", "title", "subject", "summary", "minutes", "module"]) {
      assert.ok(lesson[field] !== undefined && lesson[field] !== "", `${lesson.id} is missing ${field}`);
    }
    assert.equal(typeof lesson.minutes, "number");
    assert.ok(lesson.minutes > 0);
  }
});

test("lesson ids are unique and kebab-case", () => {
  const ids = lessons.map((lesson) => lesson.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate lesson id");
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("each registered module file exists and its meta matches the registry", () => {
  for (const lesson of lessons) {
    const path = join(root, "js", "lessons", `${lesson.module}.js`);
    assert.ok(existsSync(path), `missing module file for ${lesson.id}: ${lesson.module}.js`);
  }
  assert.equal(projectileMeta.id, "projectile-motion");
  assert.equal(projectileMeta.subject, "Physics");
});

test("findLesson returns the entry or null, never undefined", () => {
  assert.equal(findLesson("projectile-motion").title, "Projectile Motion");
  assert.equal(findLesson("does-not-exist"), null);
});

test("the projectile lesson clears the default button chrome", () => {
  const source = read("js/lessons/projectile-motion.js");
  assert.match(source, /class="button button-primary"[^>]*data-launch/,
    "launch button must carry button-primary or it renders as a grey UA control");
  assert.match(source, /class="button button-secondary"[^>]*data-reset/);
});

test("axis labels occupy separate vertical bands so they cannot collide", () => {
  const css = read("styles.css");
  const yLabel = css.match(/\.y-label\s*\{([^}]*)\}/);
  const caption = css.match(/\.trajectory-label\s*\{([^}]*)\}/);
  assert.ok(yLabel && caption, "both label rules must exist");
  const top = (rule) => Number(rule[1].match(/top:\s*([\d.]+)/)[1]);
  const unit = (rule) => rule[1].includes("%") ? "%" : "px";
  assert.equal(unit(caption), "px");
  assert.equal(unit(yLabel), "%");
  // caption sits at 13px; a 235px scene keeps the axis label below 20% => ~47px
  assert.ok(top(yLabel) >= 20, `y-label starts at ${top(yLabel)}%, too close to the caption band`);
});

test("homepage department cards point at lessons that exist", () => {
  const html = read("index.html");
  const hrefs = [...html.matchAll(/class="department-card[^"]*"\s+href="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(hrefs.length, 4, "expected four department cards");
  for (const href of hrefs) {
    assert.ok(!href.startsWith("#"), `${href} is still a dead in-page anchor`);
    if (href.startsWith("lesson.html?lesson=")) {
      const id = new URL(href, "https://x/").searchParams.get("lesson");
      assert.ok(findLesson(id), `card links to unregistered lesson ${id}`);
    } else {
      assert.equal(href, "lesson.html");
    }
  }
});

test("lesson.html loads the runtime as a module and has a mount point", () => {
  const html = read("lesson.html");
  assert.match(html, /<script type="module" src="js\/runtime.js"><\/script>/);
  assert.match(html, /id="lessonRoot"/);
});
