const assert = require("node:assert/strict");
const test = require("node:test");
const {
  MAX_BACKUP_BYTES, REQUEST_LIMITS, REQUEST_ENTRY_LIMITS,
  buildBackup, parseBackup, requestsToCsv, validRequests, validCalculator,
} = require("../data-portability");

function flight(overrides = {}) {
  return {
    id: "synthetic-flight",
    date: "2026-08-18",
    flightNumber: "BA123",
    departureTime: "10:40",
    availableSeats: 2,
    routeFrom: "LHR",
    routeTo: "LIS",
    staff: [{ name: "Synthetic name", baid: false }],
    notes: "Synthetic notes",
    ...overrides,
  };
}

function assertInvalidRecord(record) {
  assert.equal(validRequests([record]), false);
  assert.throws(() => buildBackup({ requests: [record], calculatorState: {} }), /record is invalid.*Nothing has been exported/);
  const backup = buildBackup({ requests: [], calculatorState: {} });
  backup.jumpseatRequests = [record];
  assert.throws(() => parseBackup(JSON.stringify(backup)), /record is invalid.*Nothing has been restored/);
}

test("round-trips a portable OpsDeck backup", () => {
  const backup = buildBackup({
    appVersion: "2.34",
    requests: [{ id: "flight-1", date: "2026-08-18", flightNumber: "BA123", staff: [{ name: "Smith", baid: true }] }],
    calculatorState: { anchorDate: "2026-08-18", crewLimits: [] },
    exportedAt: "2026-08-18T10:00:00.000Z",
  });
  const restored = parseBackup(JSON.stringify(backup));

  assert.equal(restored.jumpseatRequests[0].flightNumber, "BA123");
  assert.equal(restored.calculatorState.anchorDate, "2026-08-18");
  assert.equal(restored.exportedAt, "2026-08-18T10:00:00.000Z");
});

test("retained over-cap legacy crew data can be backed up without enabling new over-cap entry", () => {
  const state = { crewLimits: Array.from({ length: 10 }, (_, index) => ({
    id: `crew-${index}`, category: index < 4 ? "flight" : "cabin", dutyStart: "08:00",
    maximumFdp: { hours: "13", minutes: "0" }, discretion: { hours: "0", minutes: "0" },
  })) };
  assert.equal(validCalculator(state), true);
  assert.equal(validCalculator(state, { mode: "entry" }), false);
  assert.deepEqual(parseBackup(JSON.stringify(buildBackup({ calculatorState: state }))).calculatorState, state);
});

test("rejects malformed records before export as well as restore", () => {
  for (const record of [null, { date: "2026-02-30", flightNumber: "BA1", staff: [] },
    { date: "2026-08-18", flightNumber: "BA1", staff: Array(11).fill("Name") }]) {
    assertInvalidRecord(record);
  }
});

test("shares immutable supported and entry limits without widening the record counts", () => {
  assert.ok(Object.isFrozen(REQUEST_LIMITS));
  assert.ok(Object.isFrozen(REQUEST_ENTRY_LIMITS));
  assert.equal(REQUEST_LIMITS.flights, 5000);
  assert.equal(REQUEST_LIMITS.staff, 10);
  assert.equal(REQUEST_LIMITS.availableSeats, 99);
  for (const key of ["flights", "staff", "id", "availableSeats"]) {
    assert.equal(REQUEST_ENTRY_LIMITS[key], REQUEST_LIMITS[key]);
  }
  for (const key of ["flightNumber", "routeFrom", "routeTo", "staffName", "notes"]) {
    assert.ok(REQUEST_ENTRY_LIMITS[key] < REQUEST_LIMITS[key]);
  }
});

test("separates entry text limits from legacy support without truncating either staff representation", () => {
  for (const field of ["flightNumber", "routeFrom", "routeTo", "staffName", "notes"]) {
    for (const length of [REQUEST_ENTRY_LIMITS[field], REQUEST_ENTRY_LIMITS[field] + 1, REQUEST_LIMITS[field]]) {
      for (const stringStaff of field === "staffName" ? [true, false] : [false]) {
        const content = "X".repeat(length);
        const record = flight(field === "staffName"
          ? { staff: [stringStaff ? content : { name: content, baid: true }] }
          : { [field]: content });
        const original = JSON.parse(JSON.stringify(record));
        assert.equal(validRequests([record], { mode: "entry" }), length <= REQUEST_ENTRY_LIMITS[field], field);
        assert.equal(validRequests([record], { mode: "legacy" }), true, field);
        assert.equal(validRequests([record]), true, field);
        const backup = buildBackup({ requests: [record], calculatorState: {} });
        assert.deepEqual(parseBackup(JSON.stringify(backup, null, 2)).jumpseatRequests, [original]);
        assert.deepEqual(record, original);
        backup.jumpseatRequests[0].notes = "Changed export only";
        assert.deepEqual(record, original);
      }
    }
    const content = "X".repeat(REQUEST_LIMITS[field] + 1);
    assertInvalidRecord(flight(field === "staffName" ? { staff: [{ name: content }] } : { [field]: content }));
  }
  assert.equal(validRequests([flight({ id: "X".repeat(REQUEST_LIMITS.id) })], { mode: "entry" }), true);
  assertInvalidRecord(flight({ id: "X".repeat(REQUEST_LIMITS.id + 1) }));
});

test("accepts the old form's full 0 to 99 seat range in both modes and in backups", () => {
  for (const availableSeats of [undefined, null, "", 0, "0", 20, 21, 99, "99"]) {
    const record = flight({ availableSeats });
    for (const mode of ["entry", "legacy"]) assert.equal(validRequests([record], { mode }), true);
    const backup = buildBackup({ requests: [record], calculatorState: {} });
    assert.deepEqual(parseBackup(JSON.stringify(backup)).jumpseatRequests, JSON.parse(JSON.stringify([record])));
  }
  for (const availableSeats of [-1, 100, "100", 1.5, "1.5", "1e2", true]) {
    assertInvalidRecord(flight({ availableSeats }));
  }
  for (const availableSeats of [NaN, Infinity]) {
    assert.throws(() => buildBackup({ requests: [flight({ availableSeats })], calculatorState: {} }), /record is invalid/);
  }
});

test("retains the 5000-flight and ten-staff ceilings and rejects duplicate IDs on both paths", () => {
  const records = Array.from({ length: REQUEST_LIMITS.flights }, () => ({ date: "2026-08-18", flightNumber: "BA1", staff: [] }));
  assert.equal(validRequests(records, { mode: "entry" }), true);
  const backup = buildBackup({ requests: records, calculatorState: {} });
  assert.equal(parseBackup(JSON.stringify(backup)).jumpseatRequests.length, REQUEST_LIMITS.flights);
  records.push(records[0]);
  assert.throws(() => buildBackup({ requests: records, calculatorState: {} }), /record is invalid/);
  backup.jumpseatRequests = records;
  assert.throws(() => parseBackup(JSON.stringify(backup)), /record is invalid/);

  const full = flight({ staff: Array(REQUEST_LIMITS.staff).fill("Synthetic name") });
  assert.equal(validRequests([full], { mode: "entry" }), true);
  assert.equal(parseBackup(JSON.stringify(buildBackup({ requests: [full], calculatorState: {} }))).jumpseatRequests[0].staff.length, 10);
  assertInvalidRecord(flight({ staff: [...full.staff, "Extra name"] }));

  const duplicated = [flight(), flight()];
  assert.equal(validRequests(duplicated), false);
  assert.throws(() => buildBackup({ requests: duplicated, calculatorState: {} }), /duplicated/);
  backup.jumpseatRequests = duplicated;
  assert.throws(() => parseBackup(JSON.stringify(backup)), /duplicated/);
});

test("request validation rejects malformed lists, sparse arrays, staff and unknown modes", () => {
  for (const requests of [undefined, null, {}, "requests", new Array(1)]) {
    assert.equal(validRequests(requests), false);
  }
  assert.equal(validRequests([flight()], { mode: "unknown" }), false);
  for (const overrides of [
    { flightNumber: " " }, { departureTime: "24:00" }, { routeFrom: 123 },
    { notes: {} }, { staff: [""] }, { staff: ["  "] }, { staff: [null] },
    { staff: [{ name: "Name", baid: "yes" }] }, { staff: new Array(1) },
  ]) assertInvalidRecord(flight(overrides));
  for (const requests of [null, {}, "requests"]) {
    assert.throws(() => buildBackup({ requests, calculatorState: {} }), /valid Jumpseat request list/);
    const backup = buildBackup({ calculatorState: {} });
    backup.jumpseatRequests = requests;
    assert.throws(() => parseBackup(JSON.stringify(backup)), /valid Jumpseat request list/);
  }
});

test("validates calculator data before export instead of replacing invalid inputs with defaults", () => {
  for (const calculatorState of [null, [], "invalid", { anchorDate: "2026-02-30" },
    { dataAge: { firstEntryAt: null, warningDismissed: "yes" } },
    { crewLimits: [{ id: "person", category: "invalid" }] }, { sectorTiming: { taxiOutMinutes: 60 } }]) {
    assert.throws(() => buildBackup({ requests: [], calculatorState }), /valid FDP and LTOT data/);
    const backup = buildBackup({ requests: [], calculatorState: {} });
    backup.calculatorState = calculatorState;
    assert.throws(() => parseBackup(JSON.stringify(backup)), /valid FDP and LTOT data/);
  }
  assert.deepEqual(parseBackup(JSON.stringify(buildBackup({}))).jumpseatRequests, []);
});

test("export checks the actual pretty-printed UTF-8 download against the unchanged 2 MB cap", () => {
  assert.equal(MAX_BACKUP_BYTES, 2_000_000);
  const requests = Array.from({ length: 20 }, (_, index) => flight({
    id: `synthetic-${index}`,
    notes: "x".repeat(index < 19 ? REQUEST_LIMITS.notes : 0),
  }));
  const options = { requests, calculatorState: {}, exportedAt: "2026-08-18T10:00:00.000Z" };
  const seed = buildBackup(options);
  const padding = MAX_BACKUP_BYTES - Buffer.byteLength(JSON.stringify(seed, null, 2));
  assert.ok(padding > 2 && padding < REQUEST_LIMITS.notes);
  requests.at(-1).notes = "x".repeat(padding);
  const boundary = buildBackup(options);
  assert.equal(Buffer.byteLength(JSON.stringify(boundary, null, 2)), MAX_BACKUP_BYTES);
  assert.equal(parseBackup(JSON.stringify(boundary, null, 2)).jumpseatRequests.length, 20);

  requests.at(-1).notes = `${requests.at(-1).notes.slice(0, -2)}\u00e9`;
  const unicodeBoundary = buildBackup(options);
  assert.equal(Buffer.byteLength(JSON.stringify(unicodeBoundary, null, 2)), MAX_BACKUP_BYTES);
  requests.at(-1).notes += "x";
  const oversized = { ...unicodeBoundary, jumpseatRequests: requests };
  assert.equal(validRequests(requests), true);
  assert.ok(Buffer.byteLength(JSON.stringify(oversized)) < MAX_BACKUP_BYTES);
  assert.equal(Buffer.byteLength(JSON.stringify(oversized, null, 2)), MAX_BACKUP_BYTES + 1);
  assert.equal(parseBackup(JSON.stringify(oversized)).jumpseatRequests.length, 20);
  assert.throws(() => buildBackup(options), /too large.*2 MB/);
  assert.throws(() => parseBackup(JSON.stringify(oversized, null, 2)), /too large.*2 MB/);
});

test("export fails cleanly for non-JSON data and validates any serialised transformation", () => {
  const circular = flight();
  circular.extra = circular;
  for (const record of [circular, flight({ extra: 1n })]) {
    assert.throws(() => buildBackup({ requests: [record], calculatorState: {} }), /valid JSON.*Nothing has been exported/);
  }
  assert.throws(() => buildBackup({ requests: [flight({ toJSON: () => null })], calculatorState: {} }), /record is invalid/);
  assert.throws(() => buildBackup({ requests: [], calculatorState: { toJSON: () => null } }), /valid FDP and LTOT data/);
});

test("backups preserve FDP first-entry age and dismissal, while older backups remain valid", () => {
  const age = { firstEntryAt: "2026-10-03T08:00:00.000Z", warningDismissed: true };
  const backup = buildBackup({ requests: [], calculatorState: { dataAge: age } });
  assert.deepEqual(parseBackup(JSON.stringify(backup)).calculatorState.dataAge, age);
  delete backup.calculatorState.dataAge;
  assert.deepEqual(parseBackup(JSON.stringify(backup)).calculatorState, {});
  for (const invalid of [null, { firstEntryAt: "invalid", warningDismissed: false },
    { firstEntryAt: "2026-02-30T08:00:00.000Z", warningDismissed: false },
    { firstEntryAt: null, warningDismissed: "yes" }]) {
    backup.calculatorState.dataAge = invalid;
    assert.throws(() => parseBackup(JSON.stringify(backup)), /valid FDP and LTOT data/);
  }
});

test("spreadsheet formula prefixes are exported as text", () => {
  for (const name of ["=1+1", "+1", "-1", "@SUM(1)", "  =1", "＝1"]) {
    const csv = requestsToCsv([{ staff: [{ name }] }]);
    assert.ok(csv.includes(`"\t${name}"`));
  }
});

test("rejects unrelated or incomplete JSON", () => {
  assert.throws(() => parseBackup("not json"), /valid OpsDeck JSON backup/);
  assert.throws(() => parseBackup('{"format":"something-else"}'), /not recognised/);
});

test("exports one readable CSV row per person and escapes punctuation", () => {
  const csv = requestsToCsv([{
    date: "2026-08-18",
    flightNumber: "BA123",
    departureTime: "10:40",
    routeFrom: "LHR",
    routeTo: "LIS",
    availableSeats: 2,
    staff: [{ name: 'Smith, "Ben"', baid: true }, { name: "Jones", baid: false }],
    notes: "Call dispatcher",
  }]);

  assert.match(csv, /"Smith, ""Ben"""/);
  assert.match(csv, /"Yes"/);
  assert.match(csv, /"Jones","No"/);
  assert.equal(csv.split("\r\n").filter(Boolean).length, 3);
});
