(() => {
  const KEY = "bay.garage.v1";

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function todayISO() {
    const d = new Date();
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  }

  function isoDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  }

  function blank() {
    return {
      version: 1,
      unit: "mi",
      currency: "USD",
      vehicles: [],
      records: [],
      activeVehicleId: null,
    };
  }

  function cleanVehicle(v) {
    if (!v || !v.id) return null;
    const make = String(v.make || "").trim().slice(0, 40);
    const model = String(v.model || "").trim().slice(0, 40);
    if (!make || !model) return null;
    const oil = Number(v.oilMiles);
    return {
      id: String(v.id),
      year: Number(v.year) || null,
      make,
      model,
      nickname: String(v.nickname || "").trim().slice(0, 40),
      plate: String(v.plate || "").trim().slice(0, 16),
      mileage: Math.max(0, Math.round(Number(v.mileage) || 0)),
      oilMiles: Number.isFinite(oil) && oil > 0 ? Math.round(oil) : null,
      createdAt: v.createdAt || new Date().toISOString(),
    };
  }

  function cleanRecord(r) {
    if (!r || !r.id || !r.vehicleId || !r.typeId) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date || "")) return null;
    const costRaw = r.cost;
    const cost =
      costRaw === null || costRaw === "" || costRaw === undefined ? null : Number(costRaw);
    const nextMiles =
      r.nextMiles === null || r.nextMiles === "" || r.nextMiles === undefined
        ? null
        : Math.round(Number(r.nextMiles));
    return {
      id: String(r.id),
      vehicleId: String(r.vehicleId),
      typeId: String(r.typeId).slice(0, 40),
      customName: String(r.customName || "").trim().slice(0, 80),
      date: r.date,
      mileage: Math.max(0, Math.round(Number(r.mileage) || 0)),
      cost: Number.isFinite(cost) && cost >= 0 ? Math.round(cost * 100) / 100 : null,
      place: String(r.place || "").trim().slice(0, 80),
      notes: String(r.notes || "").trim().slice(0, 2000),
      nextMiles: Number.isFinite(nextMiles) && nextMiles >= 0 ? nextMiles : null,
      nextDate: /^\d{4}-\d{2}-\d{2}$/.test(r.nextDate || "") ? r.nextDate : null,
    };
  }

  function normalize(input) {
    const vehicles = (Array.isArray(input.vehicles) ? input.vehicles : [])
      .map(cleanVehicle)
      .filter(Boolean);
    const ids = new Set(vehicles.map((v) => v.id));
    const records = (Array.isArray(input.records) ? input.records : [])
      .map(cleanRecord)
      .filter((r) => r && ids.has(r.vehicleId));
    const currencies = ["USD", "EUR", "GBP", "CAD", "AUD"];
    const active = ids.has(input.activeVehicleId)
      ? input.activeVehicleId
      : vehicles[0]?.id || null;
    return {
      version: 1,
      unit: input.unit === "km" ? "km" : "mi",
      currency: currencies.includes(input.currency) ? input.currency : "USD",
      vehicles,
      records,
      activeVehicleId: active,
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      return normalize(JSON.parse(raw));
    } catch {
      return blank();
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function exampleGarage() {
    const id = "example-camry";
    const rec = (partial) => ({
      id: partial.id,
      vehicleId: id,
      customName: "",
      cost: null,
      place: "",
      notes: "",
      nextMiles: null,
      nextDate: null,
      ...partial,
    });
    return normalize({
      version: 1,
      unit: "mi",
      currency: "USD",
      activeVehicleId: id,
      vehicles: [
        {
          id,
          year: 2018,
          make: "Toyota",
          model: "Camry",
          nickname: "Daily",
          plate: "",
          mileage: 86420,
          oilMiles: 5000,
          createdAt: new Date().toISOString(),
        },
      ],
      records: [
        rec({
          id: "ex-oil-1",
          typeId: "oil",
          date: isoDaysAgo(100),
          mileage: 81600,
          cost: 68,
          place: "Quick Lane",
          notes: "0W-20 synthetic",
        }),
        rec({
          id: "ex-oil-2",
          typeId: "oil",
          date: isoDaysAgo(280),
          mileage: 77200,
          cost: 64,
          place: "Quick Lane",
        }),
        rec({
          id: "ex-rot",
          typeId: "tire-rotation",
          date: isoDaysAgo(400),
          mileage: 71000,
          cost: 20,
          place: "Discount Tire",
        }),
        rec({
          id: "ex-air",
          typeId: "engine-air",
          date: isoDaysAgo(200),
          mileage: 79000,
          cost: 24,
          place: "DIY",
        }),
        rec({
          id: "ex-cabin",
          typeId: "cabin-air",
          date: isoDaysAgo(200),
          mileage: 79000,
          cost: 20,
          place: "DIY",
        }),
        rec({
          id: "ex-brake",
          typeId: "brake-inspect",
          date: isoDaysAgo(100),
          mileage: 82100,
          cost: 0,
          place: "Quick Lane",
          notes: "Pads still have material. No grind.",
        }),
        rec({
          id: "ex-wiper",
          typeId: "wipers",
          date: isoDaysAgo(500),
          mileage: 68000,
          cost: 22,
        }),
        rec({
          id: "ex-fluid",
          typeId: "brake-fluid",
          date: isoDaysAgo(1200),
          mileage: 52000,
          cost: 150,
          place: "Dealer",
        }),
      ],
    });
  }

  window.BayStore = {
    uid,
    todayISO,
    blank,
    load,
    save,
    normalize,
    exampleGarage,
    KEY,
  };
})();
