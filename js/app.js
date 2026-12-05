(() => {
  const { uid, todayISO, load, save, normalize, exampleGarage } = window.BayStore;
  const { SERVICE_TYPES, typeById, convertLength, oilChoices, evaluateSchedule } = window.BayIntervals;
  const { SYSTEMS, CONDITIONS, SYMPTOMS, diagnose, matchStrength, lookupCode } = window.BayDiag;

  let data = load();
  const ui = {
    view: "overview",
    logQuery: "",
    logType: "all",
    diagTab: "symptoms",
    system: null,
    symptoms: new Set(),
    conditions: new Set(),
    codeQuery: "",
    codeResult: null,
  };

  const VIEWS = [
    ["overview", "Overview"],
    ["log", "Service log"],
    ["schedule", "Schedule"],
    ["diagnose", "Diagnose"],
    ["vehicles", "Garage"],
  ];

  const URGENCY_LABEL = {
    ok: "Plan on it",
    soon: "Check soon",
    park: "Park it",
    tow: "Tow it",
  };

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  function fmt(n) {
    return Math.round(Number(n) || 0).toLocaleString();
  }

  function money(n) {
    if (n == null || Number.isNaN(Number(n))) return "—";
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: data.currency || "USD",
      }).format(n);
    } catch {
      return Number(n).toFixed(2);
    }
  }

  function formatDate(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function vehicle() {
    return data.vehicles.find((v) => v.id === data.activeVehicleId) || data.vehicles[0] || null;
  }

  function titleOf(v) {
    if (!v) return "Bay";
    if (v.nickname) return v.nickname;
    return [v.year, v.make, v.model].filter(Boolean).join(" ");
  }

  function subtitleOf(v) {
    if (!v) return "";
    const base = [v.year, v.make, v.model].filter(Boolean).join(" ");
    const bits = [];
    if (v.nickname && base) bits.push(base);
    if (v.plate) bits.push(v.plate);
    return bits.join(" · ");
  }

  function serviceName(record) {
    if (record.typeId === "custom") return record.customName || "Other service";
    return typeById(record.typeId)?.name || record.customName || "Service";
  }

  function schedule() {
    const car = vehicle();
    return car ? evaluateSchedule(car, data.records, data.unit) : [];
  }

  function persist() {
    try {
      save(data);
      return true;
    } catch {
      toast("Could not save. Browser storage may be full or blocked.");
      return false;
    }
  }

  let toastTimer = 0;
  function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function dueBits(item) {
    const unit = data.unit;
    const bits = [];
    if (item.milesLeft != null && item.milesStatus && item.milesStatus !== "ok") {
      bits.push(
        item.milesLeft < 0
          ? `Overdue by ${fmt(Math.abs(item.milesLeft))} ${unit}`
          : `${fmt(item.milesLeft)} ${unit} left`
      );
    }
    if (item.daysLeft != null && item.dateStatus && item.dateStatus !== "ok") {
      bits.push(
        item.daysLeft < 0
          ? `Overdue by ${fmt(Math.abs(item.daysLeft))} days`
          : item.daysLeft === 0
            ? "Due today"
            : `Due in ${item.daysLeft} days`
      );
    }
    if (!bits.length && item.status === "ok") {
      if (item.binding === "miles" && item.milesLeft != null) bits.push(`${fmt(item.milesLeft)} ${unit} left`);
      else if (item.daysLeft != null) bits.push(item.daysLeft === 0 ? "Due today" : `Due in ${item.daysLeft} days`);
    }
    if (item.status === "none") bits.push("Not in the log yet");
    return bits.join(" · ");
  }

  function lastLine(item) {
    if (!item.lastDate) return "";
    const bits = [`Last ${formatDate(item.lastDate)}`];
    if (item.lastMileage != null) bits.push(`${fmt(item.lastMileage)} ${data.unit}`);
    return bits.join(" · ");
  }

  function statusLabel(status) {
    return { overdue: "Overdue", soon: "Due soon", ok: "On track", none: "No record" }[status] || status;
  }

  function renderNav() {
    const overdue = schedule().filter((item) => item.status === "overdue").length;
    document.getElementById("nav").innerHTML = VIEWS.map(([id, label]) => {
      const badge = id === "schedule" && overdue ? `<span class="count">${overdue}</span>` : "";
      return `<button type="button" data-action="nav" data-view="${id}" aria-current="${ui.view === id ? "page" : "false"}">${label}${badge}</button>`;
    }).join("");
  }

  function renderTop() {
    const car = vehicle();
    const headings = {
      overview: ["Overview", car ? titleOf(car) : "Add a car"],
      log: ["Service log", car ? titleOf(car) : "Service log"],
      schedule: ["Schedule", car ? titleOf(car) : "Schedule"],
      diagnose: ["Diagnose", "What is it doing?"],
      vehicles: ["Garage", "Your cars"],
    };
    const [kicker, heading] = headings[ui.view];
    const options = data.vehicles
      .map((v) => `<option value="${esc(v.id)}" ${v.id === car?.id ? "selected" : ""}>${esc(titleOf(v))}</option>`)
      .join("");
    const picker = data.vehicles.length
      ? `<label class="vehicle-switch"><span>Car</span><select id="vehicle-select">${options}</select></label>`
      : "";
    document.getElementById("topbar").innerHTML = `
      <div>
        <p class="eyebrow">${esc(kicker)}</p>
        <h2>${esc(heading)}</h2>
        ${car && ui.view !== "vehicles" && ui.view !== "diagnose" ? `<p class="sub">${esc(subtitleOf(car) || "Odometer drives the schedule")}</p>` : ""}
        ${ui.view === "diagnose" ? `<p class="sub">Match a symptom, or look up a code from a scan tool.</p>` : ""}
      </div>
      ${picker}`;
    document.title = car ? `Bay — ${titleOf(car)}` : "Bay — car maintenance";
  }

  function render() {
    const active = document.activeElement;
    const focusId = active && active.id ? active.id : "";
    const caret = active && typeof active.selectionStart === "number" ? active.selectionStart : null;
    renderNav();
    renderTop();
    const view = document.getElementById("view");
    const pages = {
      overview: renderOverview,
      log: renderLog,
      schedule: renderSchedule,
      diagnose: renderDiagnose,
      vehicles: renderVehicles,
    };
    view.innerHTML = pages[ui.view]();
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el) {
        el.focus();
        if (caret != null && el.setSelectionRange) {
          try { el.setSelectionRange(caret, caret); } catch { /* number inputs */ }
        }
      }
    }
  }

  function emptyGarage() {
    return `
      <section class="empty">
        <h2>Nothing on the lift.</h2>
        <p>Add a car and Bay will watch oil, brakes, tires, and the rest against your mileage. Or load a sample Camry and click around first.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" type="button" data-action="add-vehicle">Add my car</button>
          <button class="btn" type="button" data-action="load-example">Load the example</button>
        </div>
      </section>`;
  }

  function renderOverview() {
    const car = vehicle();
    if (!car) return emptyGarage();
    const items = schedule();
    const attention = items.filter((item) => item.status === "overdue" || item.status === "soon");
    const overdue = items.filter((item) => item.status === "overdue").length;
    const soon = items.filter((item) => item.status === "soon").length;
    const unlogged = items.filter((item) => item.status === "none").length;
    const year = String(new Date().getFullYear());
    const spent = data.records
      .filter((r) => r.vehicleId === car.id && r.date.startsWith(year) && r.cost)
      .reduce((sum, r) => sum + r.cost, 0);
    const oil = items.find((item) => item.typeId === "oil");
    const recent = data.records
      .filter((r) => r.vehicleId === car.id)
      .sort((a, b) => b.date.localeCompare(a.date) || b.mileage - a.mileage)
      .slice(0, 4);

    let meter = `<p class="meter-foot">Log an oil change to start the interval.</p>`;
    if (oil && oil.status !== "none" && oil.milesInterval && oil.milesLeft != null) {
      const used = oil.milesInterval - oil.milesLeft;
      const pct = Math.max(0, Math.min(100, (used / oil.milesInterval) * 100));
      meter = `
        <div class="meter-label"><span>Oil and filter</span><span>${esc(dueBits(oil))}</span></div>
        <div class="meter ${esc(oil.status)}" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <p class="meter-foot">${esc(lastLine(oil))}</p>`;
    } else if (oil && oil.status !== "none") {
      meter = `<div class="meter-label"><span>Oil and filter</span><span>${esc(dueBits(oil))}</span></div><p class="meter-foot">${esc(lastLine(oil))}</p>`;
    }

    const attentionHtml = attention.length
      ? attention.slice(0, 5).map(scheduleRow).join("")
      : `<p class="muted">Nothing on the schedule is due.${unlogged ? ` ${unlogged} items have never been logged.` : ""}</p>`;

    const recentHtml = recent.length
      ? recent.map((r) => `
          <div class="log-row">
            <div class="when">${esc(formatDate(r.date))}</div>
            <div>
              <h4>${esc(serviceName(r))}</h4>
              <p>${esc([r.place, `${fmt(r.mileage)} ${data.unit}`, r.notes].filter(Boolean).join(" · "))}</p>
            </div>
            <div class="cost">${esc(r.cost == null ? "—" : money(r.cost))}</div>
          </div>`).join("")
      : `<p class="muted">No services yet.</p>`;

    return `
      <section class="hero">
        <div>
          <p class="eyebrow">Odometer</p>
          <div class="odo">${fmt(car.mileage)}<small>${esc(data.unit)}</small></div>
          <div class="hero-actions">
            <button class="btn btn-primary" type="button" data-action="add-service">Log a service</button>
            <button class="btn" type="button" data-action="update-mileage">Update mileage</button>
          </div>
        </div>
        <div>${meter}</div>
      </section>
      <section class="stats">
        <article class="stat ${overdue ? "bad" : ""}"><span>Overdue</span><b>${overdue}</b></article>
        <article class="stat ${soon ? "warn" : ""}"><span>Due soon</span><b>${soon}</b></article>
        <article class="stat"><span>Spent in ${year}</span><b>${esc(money(spent))}</b></article>
      </section>
      <div class="section-head"><h3>Needs attention</h3><button class="text-btn" type="button" data-action="nav" data-view="schedule">Full schedule</button></div>
      <div class="list">${attentionHtml}</div>
      <div class="section-head"><h3>Recent work</h3><button class="text-btn" type="button" data-action="nav" data-view="log">Service log</button></div>
      <div class="list">${recentHtml}</div>
      <div class="section-head"><h3>Something feel off?</h3><button class="text-btn" type="button" data-action="nav" data-view="diagnose">Open diagnose</button></div>
      <p class="muted">Describe a noise, a light, or a smell. Bay ranks common causes and ties them to this car's log.</p>
      <p class="note">Intervals are typical for a gas car. Your owner's manual wins when they disagree. Hybrids, diesels, and many European cars use different ones.</p>`;
  }

  function scheduleRow(item) {
    const action = item.typeId === "custom"
      ? `<button class="btn btn-small" type="button" data-action="edit-service" data-id="${esc(item.recordId)}">Edit</button>`
      : `<button class="btn btn-small" type="button" data-action="add-service" data-type="${esc(item.typeId)}">Log</button>`;
    return `
      <article class="item">
        <span class="badge ${esc(item.status)}">${esc(statusLabel(item.status))}</span>
        <div>
          <h4>${esc(item.name)}</h4>
          <p>${esc(dueBits(item))}${lastLine(item) ? ` · ${esc(lastLine(item))}` : ""}</p>
        </div>
        <div class="row-actions">${action}</div>
      </article>`;
  }

  function renderSchedule() {
    const car = vehicle();
    if (!car) return emptyGarage();
    const items = schedule();
    const groups = [
      ["overdue", "Overdue"],
      ["soon", "Due soon"],
      ["ok", "On track"],
      ["none", "Not logged yet"],
    ];
    const body = groups.map(([status, label]) => {
      const rows = items.filter((item) => item.status === status);
      if (!rows.length) return "";
      return `<div class="section-head"><h3>${label}</h3></div><div class="list">${rows.map(scheduleRow).join("")}</div>`;
    }).join("");
    return `${body}<p class="note">Oil follows the interval set on the car. Other rows use a common interval, then any "next due" you typed on that service. Time and mileage both count, and the closer one wins.</p>`;
  }

  function renderLog() {
    const car = vehicle();
    if (!car) return emptyGarage();
    let rows = data.records.filter((r) => r.vehicleId === car.id);
    const types = [...new Set(rows.map((r) => r.typeId))];
    if (ui.logType !== "all") rows = rows.filter((r) => r.typeId === ui.logType);
    const q = ui.logQuery.trim().toLowerCase();
    if (q) {
      rows = rows.filter((r) => [serviceName(r), r.place, r.notes, r.date].join(" ").toLowerCase().includes(q));
    }
    rows.sort((a, b) => b.date.localeCompare(a.date) || b.mileage - a.mileage);
    const chips = [`<button class="chip" type="button" data-action="log-type" data-type="all" aria-pressed="${ui.logType === "all"}">All</button>`]
      .concat(types.map((id) => {
        const name = id === "custom" ? "Other" : (typeById(id)?.name || id);
        return `<button class="chip" type="button" data-action="log-type" data-type="${esc(id)}" aria-pressed="${ui.logType === id}">${esc(name)}</button>`;
      })).join("");
    const list = rows.length
      ? rows.map((r) => `
          <article class="log-row">
            <div class="when">${esc(formatDate(r.date))}</div>
            <div>
              <h4>${esc(serviceName(r))}</h4>
              <p>${esc([r.place, `${fmt(r.mileage)} ${data.unit}`].filter(Boolean).join(" · "))}</p>
              ${r.notes ? `<p>${esc(r.notes)}</p>` : ""}
            </div>
            <div class="cost">${esc(r.cost == null ? "—" : money(r.cost))}</div>
            <div class="log-actions row-actions">
              <button class="btn btn-small btn-ghost" type="button" data-action="edit-service" data-id="${esc(r.id)}">Edit</button>
              <button class="btn btn-small btn-danger" type="button" data-action="delete-service" data-id="${esc(r.id)}">Delete</button>
            </div>
          </article>`).join("")
      : `<p class="muted">No services match.</p>`;
    return `
      <div class="hero-actions" style="margin-bottom:12px">
        <button class="btn btn-primary" type="button" data-action="add-service">Log a service</button>
        <input class="search" id="log-search" type="search" placeholder="Search notes or place" value="${esc(ui.logQuery)}">
      </div>
      <div class="filters">${chips}</div>
      <div class="list">${list}</div>`;
  }

  function renderDiagnose() {
    const tab = ui.diagTab;
    const tabs = `
      <div class="filters">
        <button class="chip" type="button" data-action="diag-tab" data-tab="symptoms" aria-pressed="${tab === "symptoms"}">Symptoms</button>
        <button class="chip" type="button" data-action="diag-tab" data-tab="code" aria-pressed="${tab === "code"}">Trouble code</button>
      </div>`;
    return tab === "code" ? tabs + renderCodeTab() : tabs + renderSymptomTab();
  }

  function renderSymptomTab() {
    const systems = SYSTEMS.map((s) => `
      <button class="system" type="button" data-action="system" data-id="${esc(s.id)}" aria-pressed="${ui.system === s.id}">
        <b>${esc(s.label)}</b><span>${esc(s.blurb)}</span>
      </button>`).join("");
    const conditions = CONDITIONS.map((c) => `
      <button class="chip" type="button" data-action="condition" data-id="${esc(c.id)}" aria-pressed="${ui.conditions.has(c.id)}">${esc(c.label)}</button>`).join("");
    const symptoms = SYMPTOMS.filter((s) => ui.system && s.systems.includes(ui.system)).map((s) => `
      <button class="chip" type="button" data-action="symptom" data-id="${esc(s.id)}" aria-pressed="${ui.symptoms.has(s.id)}">${esc(s.label)}</button>`).join("");
    const result = ui.symptoms.size ? renderCauses() : "";
    return `
      <p class="muted">Pick the area, then everything you notice. More than one is useful.</p>
      <div class="systems">${systems}</div>
      <div class="section-head"><h3>When</h3></div>
      <div class="filters">${conditions}</div>
      ${ui.system ? `<div class="section-head"><h3>What you notice</h3><button class="text-btn" type="button" data-action="clear-symptoms">Clear</button></div><div class="filters">${symptoms}</div>` : `<p class="meter-foot">Choose the part of the car that feels wrong.</p>`}
      <div id="diag-results">${result}</div>
      <p class="note">Bay compares what you describe with common failures. It cannot see the car or read live data. Brakes, steering, fuel leaks, and overheating are safety issues. If the car feels unsafe, stop driving it.</p>`;
  }

  function renderCauses() {
    const result = diagnose([...ui.symptoms], [...ui.conditions]);
    const banner = result.banners.length
      ? `<div class="banner"><strong>${result.safety === "tow" ? "Have it towed" : "Park it"}</strong>${result.banners.map((b) => `<p>${esc(b)}</p>`).join("")}</div>`
      : "";
    if (!result.causes.length) {
      return `${banner}<p class="muted">Nothing in the guide lines up yet. Add another detail, or look up a code if the light is on.</p>`;
    }
    const car = vehicle();
    const items = car ? schedule() : [];
    const cards = result.causes.map((cause) => {
      const strength = matchStrength(cause);
      const labels = cause.matched.map((id) => SYMPTOMS.find((s) => s.id === id)?.label).filter(Boolean);
      const related = items.find((item) => item.typeId === cause.service);
      let hint = "";
      if (related && (related.status === "overdue" || related.status === "soon" || related.status === "none")) {
        hint = related.status === "none"
          ? `${related.name} has never been logged on this car.`
          : `${related.name} is ${related.status === "overdue" ? "overdue" : "coming due"} on this car.`;
      }
      return `
        <article class="cause ${esc(cause.urgency)}">
          <div class="cause-top">
            <h3>${esc(cause.title)}</h3>
            <span class="badge ${strength === "strong" ? "strong" : "possible"}">${strength === "strong" ? "Strong match" : "Possible"}</span>
          </div>
          <p class="summary">${esc(cause.summary)}</p>
          <p class="muted">${esc(cause.why)}</p>
          <p class="muted">Because you noted: ${esc(labels.join("; "))}.</p>
          <ul>${cause.checks.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
          <p class="hint">${esc(URGENCY_LABEL[cause.urgency] || "")}${hint ? ` · ${esc(hint)}` : ""}</p>
        </article>`;
    }).join("");
    return `${banner}<div class="causes">${cards}</div>`;
  }

  function renderCodeTab() {
    const examples = ["P0420", "P0300", "P0301", "P0171", "P0442", "P0128", "P0457", "P0562"];
    const chips = examples.map((code) => `<button class="chip" type="button" data-action="use-code" data-code="${code}">${code}</button>`).join("");
    return `
      <form data-form="code" class="split">
        <label class="field"><span>Code from a scan tool or a parts-store printout</span>
          <input id="code-input" name="code" value="${esc(ui.codeQuery)}" placeholder="P0420" autocapitalize="characters">
        </label>
        <div><button class="btn btn-primary" type="submit">Look up</button></div>
      </form>
      <div class="filters">${chips}</div>
      ${renderCodeResult()}
      <p class="note">A code names a circuit or a condition the computer measured. It does not name the part to buy. Freeze-frame data, the snapshot of speed and temperature when the code set, is half the diagnosis.</p>`;
  }

  function renderCodeResult() {
    const result = ui.codeResult;
    if (!result || result.status === "empty") return "";
    if (result.status === "invalid") {
      return `<article class="code-card"><h3>That does not look like a code</h3><p>Trouble codes look like P0420: one letter and four characters.</p></article>`;
    }
    if (result.status === "unknown") {
      return `<article class="code-card"><h3>${esc(result.code)} is a real code shape</h3><p>Bay does not have a write-up for it yet. A shop can read the freeze frame, which matters more than the number alone.</p></article>`;
    }
    const entry = result.entry;
    return `
      <article class="code-card">
        <div class="cause-top">
          <h3>${esc(entry.code)} · ${esc(entry.title)}</h3>
          <span class="badge ${esc(entry.urgency)}">${esc(URGENCY_LABEL[entry.urgency] || "")}</span>
        </div>
        <p>${esc(entry.meaning)}</p>
        <p class="muted">Common reasons</p>
        <ul>${entry.common.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        <ul>${entry.checks.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      </article>`;
  }

  function renderVehicles() {
    const car = vehicle();
    const cards = data.vehicles.map((v) => {
      const worst = evaluateSchedule(v, data.records, data.unit).find((item) => item.status === "overdue" || item.status === "soon");
      return `
        <article class="car ${v.id === car?.id ? "selected" : ""}">
          <button class="car-pick" type="button" data-action="select-vehicle" data-id="${esc(v.id)}">
            <b>${esc(titleOf(v))}</b>
            <span class="muted">${esc([v.year, v.make, v.model, v.plate].filter(Boolean).join(" · "))}</span>
            <span>${fmt(v.mileage)} ${esc(data.unit)}${worst ? ` · ${esc(worst.name)} ${esc(statusLabel(worst.status).toLowerCase())}` : ""}</span>
          </button>
          <div class="row-actions">
            <button class="btn btn-small" type="button" data-action="edit-vehicle" data-id="${esc(v.id)}">Edit</button>
            <button class="btn btn-small btn-danger" type="button" data-action="delete-vehicle" data-id="${esc(v.id)}">Delete</button>
          </div>
        </article>`;
    }).join("");
    return `
      <div class="hero-actions"><button class="btn btn-primary" type="button" data-action="add-vehicle">Add a car</button></div>
      <div class="cars" style="margin-top:14px">${cards || `<p class="muted">The garage is empty.</p>`}</div>
      <div class="tools">
        <button class="btn" type="button" data-action="export">Export backup</button>
        <button class="btn" type="button" data-action="import">Import backup</button>
        <button class="btn" type="button" data-action="load-example">Add example car</button>
        <button class="btn btn-danger" type="button" data-action="erase">Erase everything</button>
      </div>
      <form data-form="prefs" class="form-grid" style="margin-top:18px;max-width:520px">
        <label class="field"><span>Distance</span>
          <select name="unit">
            <option value="mi" ${data.unit === "mi" ? "selected" : ""}>Miles</option>
            <option value="km" ${data.unit === "km" ? "selected" : ""}>Kilometers</option>
          </select>
        </label>
        <label class="field"><span>Currency</span>
          <select name="currency">
            ${["USD", "EUR", "GBP", "CAD", "AUD"].map((c) => `<option ${data.currency === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
        </label>
      </form>
      <p class="note">The log lives in this browser on this computer. Export a backup before you clear site data or move computers. Nothing is uploaded.</p>
      <input id="import-file" type="file" accept="application/json,.json" hidden>`;
  }

  function openModal(html) {
    document.body.classList.add("modal-open");
    document.getElementById("modal-root").innerHTML = `
      <div class="modal-back" data-action="close-modal">
        <div class="modal" role="dialog" aria-modal="true">${html}</div>
      </div>`;
    const first = document.querySelector(".modal input, .modal select, .modal textarea");
    if (first) first.focus();
  }

  function closeModal() {
    document.body.classList.remove("modal-open");
    document.getElementById("modal-root").innerHTML = "";
  }

  function formError(message) {
    const el = document.querySelector(".form-error");
    if (el) el.textContent = message;
  }

  function vehicleForm(v = {}) {
    const unit = data.unit;
    const choices = oilChoices(unit);
    const selected = v.oilMiles || "";
    return `
      <form data-form="vehicle">
        <h3>${v.id ? "Edit car" : "Add a car"}</h3>
        <input type="hidden" name="id" value="${esc(v.id || "")}">
        <label class="field"><span>Nickname</span><input name="nickname" value="${esc(v.nickname || "")}" placeholder="Daily, the truck…"></label>
        <div class="form-grid">
          <label class="field"><span>Year</span><input name="year" type="number" min="1950" max="2035" required value="${esc(v.year || "")}"></label>
          <label class="field"><span>Current ${esc(unit)}</span><input name="mileage" type="number" min="0" step="1" required value="${v.mileage ?? ""}"></label>
        </div>
        <div class="form-grid">
          <label class="field"><span>Make</span><input name="make" required value="${esc(v.make || "")}"></label>
          <label class="field"><span>Model</span><input name="model" required value="${esc(v.model || "")}"></label>
        </div>
        <label class="field"><span>Plate</span><input name="plate" value="${esc(v.plate || "")}"></label>
        <label class="field"><span>Oil interval</span>
          <select name="oilMiles">
            <option value="">Default (${fmt(unit === "km" ? 8000 : 5000)} ${esc(unit)})</option>
            ${choices.map((n) => `<option value="${n}" ${Number(selected) === n ? "selected" : ""}>${fmt(n)} ${esc(unit)}</option>`).join("")}
          </select>
        </label>
        <p class="form-error"></p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" type="submit">Save car</button>
        </div>
      </form>`;
  }

  function serviceForm(record, preset) {
    const car = vehicle();
    const typeId = record?.typeId || preset || "oil";
    const options = SERVICE_TYPES.map((t) => `<option value="${t.id}" ${t.id === typeId ? "selected" : ""}>${esc(t.name)}</option>`).join("");
    return `
      <form data-form="service">
        <h3>${record ? "Edit service" : "Log a service"}</h3>
        <input type="hidden" name="id" value="${esc(record?.id || "")}">
        <label class="field"><span>Service</span><select name="typeId" id="type-id">${options}</select></label>
        <label class="field" id="custom-name-wrap" ${typeId === "custom" ? "" : "hidden"}><span>Name</span>
          <input name="customName" value="${esc(record?.customName || "")}" placeholder="What was done">
        </label>
        <div class="form-grid">
          <label class="field"><span>Date</span><input name="date" type="date" required value="${esc(record?.date || todayISO())}"></label>
          <label class="field"><span>${esc(data.unit)}</span><input name="mileage" type="number" min="0" step="1" required value="${record?.mileage ?? car?.mileage ?? 0}"></label>
        </div>
        <div class="form-grid">
          <label class="field"><span>Cost</span><input name="cost" type="number" min="0" step="0.01" value="${record?.cost ?? ""}"></label>
          <label class="field"><span>Where</span><input name="place" value="${esc(record?.place || "")}"></label>
        </div>
        <label class="field"><span>Notes</span><textarea name="notes" rows="3">${esc(record?.notes || "")}</textarea></label>
        <div class="form-grid">
          <label class="field"><span>Next due at ${esc(data.unit)} (optional)</span><input name="nextMiles" type="number" min="0" step="1" value="${record?.nextMiles ?? ""}"></label>
          <label class="field"><span>Next due date (optional)</span><input name="nextDate" type="date" value="${esc(record?.nextDate || "")}"></label>
        </div>
        <p class="muted">Leave the next-due fields blank to use the normal interval.</p>
        <p class="form-error"></p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" type="submit">Save service</button>
        </div>
      </form>`;
  }

  function mileageForm() {
    const car = vehicle();
    return `
      <form data-form="mileage">
        <h3>Update mileage</h3>
        <label class="field"><span>Odometer (${esc(data.unit)})</span>
          <input name="mileage" type="number" min="0" step="1" required value="${car?.mileage ?? 0}">
        </label>
        <p class="form-error"></p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`;
  }

  function saveVehicle(form) {
    const year = Number(form.year.value);
    const mileage = Number(form.mileage.value);
    const make = form.make.value.trim();
    const model = form.model.value.trim();
    if (!make || !model) return formError("Make and model are required.");
    if (!Number.isFinite(year) || year < 1950 || year > 2035) return formError("Enter a year between 1950 and 2035.");
    if (!Number.isFinite(mileage) || mileage < 0) return formError("Enter the current odometer.");
    const oil = form.oilMiles.value ? Number(form.oilMiles.value) : null;
    const existing = data.vehicles.find((v) => v.id === form.id.value);
    const vehicleRecord = {
      id: existing?.id || uid(),
      year,
      make,
      model,
      nickname: form.nickname.value.trim(),
      plate: form.plate.value.trim(),
      mileage: Math.round(mileage),
      oilMiles: oil,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    if (existing) {
      data.vehicles = data.vehicles.map((v) => (v.id === existing.id ? vehicleRecord : v));
    } else {
      data.vehicles.push(vehicleRecord);
    }
    data.activeVehicleId = vehicleRecord.id;
    persist();
    closeModal();
    ui.view = "overview";
    render();
    toast(existing ? "Car updated." : "Car added.");
  }

  function saveService(form) {
    const car = vehicle();
    if (!car) return;
    const typeId = form.typeId.value;
    const customName = form.customName.value.trim();
    if (typeId === "custom" && !customName) return formError("Name this service.");
    const mileage = Number(form.mileage.value);
    if (!Number.isFinite(mileage) || mileage < 0) return formError("Enter the mileage.");
    if (!form.date.value) return formError("Enter the date.");
    const cost = form.cost.value === "" ? null : Number(form.cost.value);
    if (cost != null && (!Number.isFinite(cost) || cost < 0)) return formError("Cost has to be a positive number.");
    const nextMiles = form.nextMiles.value === "" ? null : Number(form.nextMiles.value);
    if (nextMiles != null && (!Number.isFinite(nextMiles) || nextMiles < 0)) return formError("Next due mileage looks off.");
    const record = {
      id: form.id.value || uid(),
      vehicleId: car.id,
      typeId,
      customName,
      date: form.date.value,
      mileage: Math.round(mileage),
      cost,
      place: form.place.value.trim(),
      notes: form.notes.value.trim(),
      nextMiles: nextMiles == null ? null : Math.round(nextMiles),
      nextDate: form.nextDate.value || null,
    };
    const index = data.records.findIndex((r) => r.id === record.id);
    if (index >= 0) {
      record.vehicleId = data.records[index].vehicleId;
      data.records[index] = record;
    } else {
      data.records.push(record);
    }
    let bumped = false;
    if (record.mileage > car.mileage) {
      car.mileage = record.mileage;
      bumped = true;
    }
    persist();
    closeModal();
    render();
    toast(bumped ? `Service saved. Odometer set to ${fmt(car.mileage)} ${data.unit}.` : "Service saved.");
  }

  function saveMileage(form) {
    const car = vehicle();
    const mileage = Number(form.mileage.value);
    if (!car || !Number.isFinite(mileage) || mileage < 0) return formError("Enter the odometer reading.");
    const next = Math.round(mileage);
    if (next < car.mileage && !window.confirm(`This is lower than the saved odometer (${fmt(car.mileage)} ${data.unit}). Save it anyway?`)) return;
    car.mileage = next;
    persist();
    closeModal();
    render();
    toast("Odometer updated.");
  }

  function applyPrefs(form) {
    const nextUnit = form.unit.value === "km" ? "km" : "mi";
    const currency = form.currency.value;
    if (nextUnit !== data.unit) {
      data.vehicles.forEach((v) => {
        v.mileage = convertLength(v.mileage, data.unit, nextUnit);
        if (v.oilMiles) v.oilMiles = convertLength(v.oilMiles, data.unit, nextUnit);
      });
      data.records.forEach((r) => {
        r.mileage = convertLength(r.mileage, data.unit, nextUnit);
        if (r.nextMiles != null) r.nextMiles = convertLength(r.nextMiles, data.unit, nextUnit);
      });
      data.unit = nextUnit;
    }
    data.currency = currency;
    persist();
    render();
    toast("Settings saved.");
  }

  function loadExample() {
    if (data.vehicles.some((v) => v.id === "example-camry")) {
      data.activeVehicleId = "example-camry";
      ui.view = "overview";
      render();
      toast("The example Camry is already in the garage.");
      return;
    }
    const example = exampleGarage();
    if (!data.vehicles.length) {
      data = example;
    } else {
      data.vehicles.push(example.vehicles[0]);
      data.records.push(...example.records);
      data.activeVehicleId = "example-camry";
    }
    persist();
    ui.view = "overview";
    render();
    toast("Example car added. Rotation and wipers are overdue on purpose.");
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bay-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Backup downloaded.");
  }

  async function importBackup(file) {
    try {
      const text = await file.text();
      const parsed = normalize(JSON.parse(text));
      if (!parsed.vehicles.length) {
        toast("That file has no cars.");
        return;
      }
      data = parsed;
      persist();
      ui.view = "overview";
      render();
      toast("Backup imported.");
    } catch {
      toast("That file is not a Bay backup.");
    }
  }

  document.body.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (button.classList.contains("modal-back") && event.target.closest(".modal")) return;
    const action = button.dataset.action;
    if (action === "nav") {
      ui.view = button.dataset.view;
      render();
    } else if (action === "close-modal") {
      closeModal();
    } else if (action === "add-vehicle") {
      openModal(vehicleForm());
    } else if (action === "edit-vehicle") {
      const found = data.vehicles.find((v) => v.id === button.dataset.id);
      if (found) openModal(vehicleForm(found));
    } else if (action === "delete-vehicle") {
      const found = data.vehicles.find((v) => v.id === button.dataset.id);
      if (!found) return;
      if (!window.confirm(`Delete ${titleOf(found)} and its service history?`)) return;
      data.vehicles = data.vehicles.filter((v) => v.id !== found.id);
      data.records = data.records.filter((r) => r.vehicleId !== found.id);
      if (data.activeVehicleId === found.id) data.activeVehicleId = data.vehicles[0]?.id || null;
      persist();
      render();
      toast("Car deleted.");
    } else if (action === "select-vehicle") {
      data.activeVehicleId = button.dataset.id;
      persist();
      ui.view = "overview";
      render();
    } else if (action === "add-service") {
      if (!vehicle()) return openModal(vehicleForm());
      openModal(serviceForm(null, button.dataset.type));
    } else if (action === "edit-service") {
      const found = data.records.find((r) => r.id === button.dataset.id);
      if (found) openModal(serviceForm(found));
    } else if (action === "delete-service") {
      const found = data.records.find((r) => r.id === button.dataset.id);
      if (!found) return;
      if (!window.confirm(`Delete this ${serviceName(found)} entry?`)) return;
      data.records = data.records.filter((r) => r.id !== found.id);
      persist();
      render();
      toast("Entry deleted.");
    } else if (action === "update-mileage") {
      openModal(mileageForm());
    } else if (action === "load-example") {
      loadExample();
    } else if (action === "export") {
      exportBackup();
    } else if (action === "import") {
      document.getElementById("import-file").click();
    } else if (action === "erase") {
      if (!window.confirm("Erase every car and service in this browser?")) return;
      data = window.BayStore.blank();
      persist();
      ui.view = "overview";
      render();
      toast("Garage cleared.");
    } else if (action === "log-type") {
      ui.logType = button.dataset.type;
      render();
    } else if (action === "diag-tab") {
      ui.diagTab = button.dataset.tab;
      render();
    } else if (action === "system") {
      ui.system = button.dataset.id;
      render();
    } else if (action === "symptom") {
      const id = button.dataset.id;
      if (ui.symptoms.has(id)) ui.symptoms.delete(id);
      else ui.symptoms.add(id);
      render();
      document.getElementById("diag-results")?.scrollIntoView({ block: "nearest" });
    } else if (action === "condition") {
      const id = button.dataset.id;
      if (ui.conditions.has(id)) ui.conditions.delete(id);
      else ui.conditions.add(id);
      render();
    } else if (action === "clear-symptoms") {
      ui.symptoms.clear();
      ui.conditions.clear();
      render();
    } else if (action === "use-code") {
      ui.codeQuery = button.dataset.code;
      ui.codeResult = lookupCode(button.dataset.code);
      ui.diagTab = "code";
      render();
    }
  });

  document.body.addEventListener("change", (event) => {
    if (event.target.id === "vehicle-select") {
      data.activeVehicleId = event.target.value;
      persist();
      render();
    }
    if (event.target.form?.dataset.form === "prefs") applyPrefs(event.target.form);
    if (event.target.id === "type-id") {
      const wrap = document.getElementById("custom-name-wrap");
      if (wrap) wrap.hidden = event.target.value !== "custom";
    }
    if (event.target.id === "import-file" && event.target.files[0]) {
      importBackup(event.target.files[0]);
      event.target.value = "";
    }
  });

  document.body.addEventListener("input", (event) => {
    if (event.target.id === "log-search") {
      ui.logQuery = event.target.value;
      render();
    }
  });

  document.body.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    event.preventDefault();
    if (form.dataset.form === "vehicle") saveVehicle(form);
    if (form.dataset.form === "service") saveService(form);
    if (form.dataset.form === "mileage") saveMileage(form);
    if (form.dataset.form === "prefs") applyPrefs(form);
    if (form.dataset.form === "code") {
      ui.codeQuery = form.code.value;
      ui.codeResult = lookupCode(form.code.value);
      render();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  render();
})();
