(() => {
  const SERVICE_TYPES = [
    { id: "oil", name: "Oil and filter", miles: 5000, months: 6, track: true },
    { id: "tire-rotation", name: "Tire rotation", miles: 6000, months: 6, track: true },
    { id: "engine-air", name: "Engine air filter", miles: 20000, months: 24, track: true },
    { id: "cabin-air", name: "Cabin air filter", miles: 15000, months: 12, track: true },
    { id: "brake-inspect", name: "Brake inspection", miles: 10000, months: 12, track: true },
    { id: "brake-pads", name: "Brake pads", miles: 40000, months: null, track: true },
    { id: "brake-fluid", name: "Brake fluid", miles: null, months: 36, track: true },
    { id: "coolant", name: "Coolant", miles: 100000, months: 60, track: true },
    { id: "transmission", name: "Transmission fluid", miles: 60000, months: 60, track: true },
    { id: "spark-plugs", name: "Spark plugs", miles: 100000, months: 120, track: true },
    { id: "battery", name: "Battery", miles: null, months: 48, track: true },
    { id: "wipers", name: "Wiper blades", miles: null, months: 12, track: true },
    { id: "tires", name: "Tires", miles: 50000, months: 72, track: true },
    { id: "serpentine", name: "Serpentine belt", miles: 90000, months: null, track: true },
    { id: "alignment", name: "Wheel alignment", miles: null, months: null, track: false },
    { id: "custom", name: "Other service", miles: null, months: null, track: false },
  ];

  const MI_TO_KM = 1.60934;

  function typeById(id) {
    return SERVICE_TYPES.find((t) => t.id === id) || null;
  }

  function convertLength(n, from, to) {
    if (n == null || from === to) return n;
    const value = from === "mi" ? n * MI_TO_KM : n / MI_TO_KM;
    return Math.round(value);
  }

  function defaultOil(unit) {
    return unit === "km" ? 8000 : 5000;
  }

  function oilChoices(unit) {
    return unit === "km" ? [5000, 8000, 12000, 16000] : [3000, 5000, 7500, 10000];
  }

  function soonMiles(interval, unit) {
    const base = unit === "km" ? 800 : 500;
    if (!interval) return base;
    return Math.max(base, Math.round(interval * 0.1));
  }

  function addMonths(iso, months) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1 + months, d);
    const z = (n) => String(n).padStart(2, "0");
    return `${dt.getFullYear()}-${z(dt.getMonth() + 1)}-${z(dt.getDate())}`;
  }

  function daysUntil(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split("-").map(Number);
    const target = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target - today) / 86400000);
  }

  function intervalFor(type, vehicle, unit) {
    if (type.id === "oil") {
      return {
        miles: vehicle.oilMiles || defaultOil(unit),
        months: type.months,
      };
    }
    return {
      miles: type.miles == null ? null : unit === "km" ? Math.round(type.miles * MI_TO_KM) : type.miles,
      months: type.months,
    };
  }

  function latestRecord(records, vehicleId, typeId) {
    return (
      records
        .filter((r) => r.vehicleId === vehicleId && r.typeId === typeId)
        .sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.mileage || 0) - (a.mileage || 0))[0] ||
      null
    );
  }

  function axisStatus(left, soonLimit) {
    if (left == null) return null;
    if (left < 0) return "overdue";
    if (left <= soonLimit) return "soon";
    return "ok";
  }

  function rank(status) {
    return { overdue: 3, soon: 2, ok: 1 }[status] || 0;
  }

  function judge(record, vehicle, milesInterval, months, unit) {
    const dueMileage =
      record.nextMiles != null
        ? record.nextMiles
        : milesInterval != null
          ? record.mileage + milesInterval
          : null;
    const dueDate = record.nextDate || (months && record.date ? addMonths(record.date, months) : null);
    const milesLeft = dueMileage == null ? null : dueMileage - vehicle.mileage;
    const daysLeft = dueDate ? daysUntil(dueDate) : null;
    const milesStatus = axisStatus(milesLeft, soonMiles(milesInterval, unit));
    const dateStatus = axisStatus(daysLeft, 30);

    let status = "ok";
    let binding = milesStatus ? "miles" : "date";
    if (!milesStatus && !dateStatus) {
      status = "ok";
      binding = null;
    } else if (milesStatus && (!dateStatus || rank(milesStatus) > rank(dateStatus))) {
      status = milesStatus;
      binding = "miles";
    } else if (dateStatus && (!milesStatus || rank(dateStatus) > rank(milesStatus))) {
      status = dateStatus;
      binding = "date";
    } else {
      const milesRatio = milesInterval ? milesLeft / milesInterval : 0;
      const dateRatio = months ? daysLeft / (months * 30.44) : 0;
      binding = milesRatio <= dateRatio ? "miles" : "date";
      status = binding === "miles" ? milesStatus : dateStatus;
    }

    return {
      status,
      binding,
      milesLeft,
      daysLeft,
      milesStatus,
      dateStatus,
      dueMileage,
      dueDate,
      milesInterval,
      months,
      lastDate: record.date,
      lastMileage: record.mileage,
    };
  }

  function evaluateSchedule(vehicle, records, unit) {
    if (!vehicle) return [];
    const items = [];

    SERVICE_TYPES.filter((t) => t.track).forEach((type) => {
      const interval = intervalFor(type, vehicle, unit);
      const last = latestRecord(records, vehicle.id, type.id);
      if (!last) {
        items.push({
          key: type.id,
          typeId: type.id,
          recordId: null,
          name: type.name,
          status: "none",
          binding: null,
          milesLeft: null,
          daysLeft: null,
          milesStatus: null,
          dateStatus: null,
          dueMileage: null,
          dueDate: null,
          milesInterval: interval.miles,
          months: interval.months,
          lastDate: null,
          lastMileage: null,
        });
        return;
      }
      items.push({
        key: type.id,
        typeId: type.id,
        recordId: last.id,
        name: type.name,
        ...judge(last, vehicle, interval.miles, interval.months, unit),
      });
    });

    records
      .filter(
        (r) =>
          r.vehicleId === vehicle.id &&
          r.typeId === "custom" &&
          (r.nextMiles != null || r.nextDate)
      )
      .forEach((record) => {
        items.push({
          key: record.id,
          typeId: "custom",
          recordId: record.id,
          name: record.customName || "Other service",
          ...judge(record, vehicle, null, null, unit),
        });
      });

    const order = { overdue: 0, soon: 1, ok: 2, none: 3 };
    items.sort((a, b) => {
      const byStatus = order[a.status] - order[b.status];
      if (byStatus) return byStatus;
      const av = a.milesLeft ?? a.daysLeft ?? 999999;
      const bv = b.milesLeft ?? b.daysLeft ?? 999999;
      return av - bv;
    });
    return items;
  }

  window.BayIntervals = {
    SERVICE_TYPES,
    typeById,
    convertLength,
    defaultOil,
    oilChoices,
    evaluateSchedule,
  };
})();
