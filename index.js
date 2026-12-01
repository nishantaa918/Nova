/**
 * NOVA lesson registry.
 *
 * Every lesson is a module in this folder exporting:
 *   export const meta = { id, title, subject, summary, minutes }
 *   export function mount(root) { ...; return { destroy() {} } }
 *
 * Add a lesson by creating the module and appending one entry here.
 * No other file needs to change.
 */
export const lessons = [
  {
    id: "projectile-motion",
    title: "Projectile Motion",
    subject: "Physics",
    summary: "Change speed, angle and gravity. Watch the trajectory and the numbers respond.",
    minutes: 12,
    module: "projectile-motion"
  },
  {
    id: "simple-harmonic-motion",
    title: "Simple Harmonic Motion",
    subject: "Physics",
    summary: "Stretch a spring, release it, and watch the period depend on mass and stiffness.",
    minutes: 12,
    module: "simple-harmonic-motion"
  },
  {
    id: "acid-base-titration",
    title: "Acid–Base Titration",
    subject: "Chemistry",
    summary: "Add base to a strong acid and watch the pH curve climb through the equivalence point.",
    minutes: 12,
    module: "acid-base-titration"
  },
  {
    id: "logistic-growth",
    title: "Population Growth",
    subject: "Biology",
    summary: "Watch a population grow fast, then level off as it reaches the carrying capacity.",
    minutes: 12,
    module: "logistic-growth"
  },
  {
    id: "compound-interest",
    title: "Compound Interest",
    subject: "Mathematics",
    summary: "See how exponential growth pulls away from simple interest over time.",
    minutes: 10,
    module: "compound-interest"
  }
];

export function findLesson(id) {
  return lessons.find((lesson) => lesson.id === id) ?? null;
}
