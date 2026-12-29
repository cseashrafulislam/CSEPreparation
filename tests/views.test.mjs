import test from "node:test";
import assert from "node:assert/strict";

test("every built-in route renders without a browser dependency", async () => {
  const listeners = {};
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) {
      elements.set(id, {
        id, innerHTML: "", textContent: "", content: "",
        classList: { add() {}, remove() {}, toggle() {} },
        setAttribute() {}, removeAttribute() {}
      });
    }
    return elements.get(id);
  };
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  const originalLocation = globalThis.location;
  const originalStorage = globalThis.localStorage;
  try {
    globalThis.document = {
      getElementById: element, querySelectorAll: () => [],
      querySelector: () => element("meta"), addEventListener: (name, fn) => { listeners[name] = fn; },
      body: { classList: { toggle() {} } }
    };
    globalThis.window = { addEventListener: (name, fn) => { listeners[`window:${name}`] = fn; }, scrollTo() {} };
    globalThis.location = { hash: "#dashboard", protocol: "http:", hostname: "test.invalid" };
    globalThis.localStorage = { getItem: () => null, setItem() {} };
    await import("../public/app.js");
    for (const name of ["dashboard", "circulars", "academy", "practice", "lab", "written", "syllabus", "mock", "analytics", "bcs52", "notes"]) {
      globalThis.location.hash = `#${name}`;
      listeners["window:hashchange"]();
      assert.ok(element("app").innerHTML.length > 300, `Empty ${name} page`);
    }
    assert.match(element("app").innerHTML, /Backup/);
    globalThis.location.hash = "#circulars";
    listeners["window:hashchange"]();
    listeners.change({ target: { id: "show-expired", checked: true, matches: () => false, hasAttribute: () => false } });
    assert.match(element("app").innerHTML, /সহকারী কমিশনার \(বিসিএস প্রশাসন\)/);
    assert.match(element("app").innerHTML, /সহকারী পুলিশ সুপার \(বিসিএস পুলিশ\)/);
    assert.match(element("app").innerHTML, /https:\/\/bpsc\.teletalk\.com\.bd\//);
    assert.match(element("app").innerHTML, /521c111d-0b0a-43d8-8491-eb0190dc9896\.pdf/);
    assert.match(element("app").innerHTML, /আবেদন নির্দেশিকা/);
    const click = (action, id, other = {}) => listeners.click({
      target: { id: "", matches: () => false, closest: () => ({ dataset: { action, id, ...other } }) }
    });
    globalThis.location.hash = "#bcs52";
    listeners["window:hashchange"]();
    assert.match(element("app").innerHTML, /৫২তম বিসিএস প্রস্তুতি/);
    click("bcs52-subject", "bangla");
    assert.match(element("app").innerHTML, /MCQ অনুশীলন/);
    element("s52-jump").value="৫০০";
    listeners.keydown({key:"Enter",target:element("s52-jump"),preventDefault(){}});
    assert.match(element("app").innerHTML,/প্রশ্ন ৫০০ /);
    click("bcs52-read");
    assert.match(element("app").innerHTML,/সঠিক উত্তর/);
    click("bcs52-tab","archive");
    assert.match(element("app").innerHTML,/২৩০°/);
    click("bcs52-tab","goal");
    assert.match(element("app").innerHTML,/৫২টি/);
    click("bcs52-tab", "mock");
    assert.match(element("app").innerHTML, /১৫০ প্রশ্ন|১৫০ নম্বর|মডেল টেস্ট/);
    globalThis.location.hash = "#academy";
    listeners["window:hashchange"]();
    assert.match(element("app").innerHTML, /Data Structures/);
    click("unit-done", "ds-array");
    assert.match(element("app").innerHTML, /✓ Completed/);
    click("unit-open", "ds-array");
    assert.match(element("app").innerHTML, /Hash collision/);
    globalThis.location.hash = "#lab";
    listeners["window:hashchange"]();
    click("lab-solution");
    assert.match(element("app").innerHTML, /Reference solution/);
    click("lab-rate", "lab-001", { rating: "solved" });
    assert.match(element("app").innerHTML, /selected" data-action="lab-rate" data-id="lab-001"/);
  } finally {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
    globalThis.location = originalLocation;
    globalThis.localStorage = originalStorage;
  }
});
