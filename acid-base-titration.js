/**
 * Lesson: Acid-Base Titration. Rendering only. Model: ../../physics-titration.mjs
 */
import { titrationPH, equivalenceVolume } from "../../physics-titration.mjs";

export const meta = {
  id: "acid-base-titration",
  title: "Acid–Base Titration",
  subject: "Chemistry",
  summary: "Add base to a strong acid and watch the pH curve climb through the equivalence point.",
  minutes: 12
};

const INPUTS = { acidConc: 0.1, acidVolume: 25, baseConc: 0.1 };
const MAX_ML = 50;

const template = /* html */ `
  <div class="experiment-preview lesson-lab">
    <div class="preview-top">
      <span>CHEMISTRY / ACIDS &amp; BASES</span>
      <span class="preview-status"><i></i> <span data-state>READY TO EXPLORE</span></span>
    </div>
    <div class="trajectory-scene">
      <svg viewBox="0 0 520 245" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Live pH against base added graph">
        <line x1="45" y1="198" x2="475" y2="198" stroke="currentColor" opacity=".3"></line>
        <line x1="45" y1="28" x2="45" y2="198" stroke="currentColor" opacity=".3"></line>
        <path data-path class="trajectory-path" style="stroke:#3ba9e8;stroke-dasharray:none"></path>
        <circle data-marker class="trajectory-marker" cx="45" cy="198" r="6"></circle>
      </svg>
      <div class="trajectory-label">pH vs BASE ADDED</div>
    </div>
    <div class="simulation-controls">
      <div class="control-row">
        <label for="chem-add"><span>BASE ADDED</span><output data-addout for="chem-add">0.0 mL</output></label>
        <input id="chem-add" data-add type="range" min="0" max="50" step="0.5" value="0">
      </div>
    </div>
    <div class="simulation-results" aria-live="polite">
      <div class="result-cell"><small>CURRENT pH</small><strong data-ph>0 <em>pH</em></strong></div>
      <div class="result-cell"><small>EQUIVALENCE VOLUME</small><strong data-ve>0 <em>mL</em></strong></div>
    </div>
  </div>
  <section class="lesson-note">
    <h2>What the model assumes</h2>
    <ul>
      <li>0.10 M strong acid titrated with 0.10 M strong base at 25 &#176;C.</li>
      <li>Before equivalence pH = &minus;log[H&#8314;]; after it pH = 14 + log[OH&#8315;].</li>
      <li>Equivalence occurs at 25 mL of base, where pH = 7.</li>
    </ul>
  </section>
`;

export function mount(root) {
  root.innerHTML = template;
  const q = (s) => root.querySelector(s);
  const draw = () => {
    const addedVolume = Number(q("[data-add]").value);
    const ph = titrationPH({ ...INPUTS, addedVolume });
    const ve = equivalenceVolume(INPUTS);
    q("[data-addout]").textContent = addedVolume.toFixed(1) + " mL";
    q("[data-ph]").innerHTML = ph.toFixed(2) + " <em>pH</em>";
    q("[data-ve]").innerHTML = ve.toFixed(1) + " <em>mL</em>";
    let d = "";
    for (let v = 0; v <= MAX_ML; v += 0.5) {
      const x = 45 + (430 * v) / MAX_ML;
      const y = 198 - (titrationPH({ ...INPUTS, addedVolume: v }) / 14) * 170;
      d += (v === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
    }
    q("[data-path]").setAttribute("d", d.trim());
    q("[data-marker]").setAttribute("cx", (45 + (430 * addedVolume) / MAX_ML).toFixed(1));
    q("[data-marker]").setAttribute("cy", (198 - (ph / 14) * 170).toFixed(1));
  };
  root.addEventListener("input", draw);
  draw();
  return { destroy() {} };
}
