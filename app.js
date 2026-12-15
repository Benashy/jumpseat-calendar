const STORAGE_KEY = "jumpseat-calendar-requests-v1";
const REQUESTS_ENVELOPE_KEY = "opsdeck-jumpseat-state-v2";
const JUMPSEAT_DRAFT_KEY = "opsdeck-jumpseat-draft-v1";
const JUMPSEAT_DRAFT_SCHEMA_VERSION = 1;
const APP_VERSION = "2.101";
const CALCULATOR_STORAGE_KEY = "opsdeck-calculator-state-v1";
const CALCULATOR_SCHEMA_VERSION = 5;
const CREW_LIMIT_CAPS = { flight: 3, cabin: 6 };
const DEFAULT_FLIGHT_CREW_NAME = "Ben Ashurst";
const MAGIC_LINK_SENT_KEY = "jumpseat-calendar-magic-link-sent-at";
const APPEARANCE_STORAGE_KEY = "opsdeck-appearance-v1";
const NOTOC_POLICY_TABLE = "opsdeck_notoc_policy";
const CHECKLIST_BACKUP_TABLE = "opsdeck_checklist_backups";
const MAX_REQUESTS_PER_FLIGHT = window.OpsDeckData.REQUEST_LIMITS.staff;
const MAGIC_LINK_COOLDOWN_SECONDS = 75;
const MAGIC_LINK_RATE_LIMIT_SECONDS = 60 * 60;
const CLOUD_FRESH_HOURS = 1;
const CLOUD_STALE_HOURS = 24;
const FTL_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "2-digit", month: "short", weekday: "short" });
const FTL_SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "2-digit", month: "short" });
const REQUEST_RETENTION_DAYS = 7;
const PAGE_QUERY = new URLSearchParams(window.location.search);
const IS_LOCAL_PREVIEW = ["127.0.0.1", "localhost"].includes(window.location.hostname) &&
  PAGE_QUERY.has("preview");
const LOCAL_PREVIEW_VIEW = IS_LOCAL_PREVIEW ? PAGE_QUERY.get("view") : null;

// Shared DOM handles and app state.
const elements = {
  selectedDate: document.querySelector("#selectedDate"),
  requestDate: document.querySelector("#requestDate"),
  authPanel: document.querySelector("#authPanel"),
  authForm: document.querySelector("#authForm"),
  authEmail: document.querySelector("#authEmail"),
  authPassword: document.querySelector("#authPassword"),
  authStatus: document.querySelector("#authStatus"),
  homeSyncStatus: document.querySelector("#homeSyncStatus"),
  ftlSyncStatus: document.querySelector("#ftlSyncStatus"),
  checksSyncStatus: document.querySelector("#checksSyncStatus"),
  raSyncStatus: document.querySelector("#raSyncStatus"),
  notocSyncStatus: document.querySelector("#notocSyncStatus"),
  gpsSyncStatus: document.querySelector("#gpsSyncStatus"),
  lvtoSyncStatus: document.querySelector("#lvtoSyncStatus"),
  coldSyncStatus: document.querySelector("#coldSyncStatus"),
  notocPolicyStatus: document.querySelector("#notocPolicyStatus"),
  settingsSyncStatus: document.querySelector("#settingsSyncStatus"),
  offlineBanner: document.querySelector("#offlineBanner"),
  accountPanel: document.querySelector("#accountPanel"),
  ftlAccountPanel: document.querySelector("#ftlAccountPanel"),
  checksAccountPanel: document.querySelector("#checksAccountPanel"),
  raAccountPanel: document.querySelector("#raAccountPanel"),
  notocAccountPanel: document.querySelector("#notocAccountPanel"),
  gpsAccountPanel: document.querySelector("#gpsAccountPanel"),
  lvtoAccountPanel: document.querySelector("#lvtoAccountPanel"),
  coldAccountPanel: document.querySelector("#coldAccountPanel"),
  settingsAccountPanel: document.querySelector("#settingsAccountPanel"),
  magicLinkButton: document.querySelector("#magicLinkButton"),
  refreshCloudButton: document.querySelector("#refreshCloudButton"),
  ftlRefreshCloudButton: document.querySelector("#ftlRefreshCloudButton"),
  checksRefreshCloudButton: document.querySelector("#checksRefreshCloudButton"),
  raRefreshCloudButton: document.querySelector("#raRefreshCloudButton"),
  notocRefreshCloudButton: document.querySelector("#notocRefreshCloudButton"),
  settingsRefreshCloudButton: document.querySelector("#settingsRefreshCloudButton"),
  homeSettingsButton: document.querySelector("#homeSettingsButton"),
  ftlSettingsButton: document.querySelector("#ftlSettingsButton"),
  checksSettingsButton: document.querySelector("#checksSettingsButton"),
  raSettingsButton: document.querySelector("#raSettingsButton"),
  notocSettingsButton: document.querySelector("#notocSettingsButton"),
  gpsSettingsButton: document.querySelector("#gpsSettingsButton"),
  lvtoSettingsButton: document.querySelector("#lvtoSettingsButton"),
  coldSettingsButton: document.querySelector("#coldSettingsButton"),
  homeSignOutButton: document.querySelector("#homeSignOutButton"),
  ftlSignOutButton: document.querySelector("#ftlSignOutButton"),
  checksSignOutButton: document.querySelector("#checksSignOutButton"),
  raSignOutButton: document.querySelector("#raSignOutButton"),
  notocSignOutButton: document.querySelector("#notocSignOutButton"),
  gpsSignOutButton: document.querySelector("#gpsSignOutButton"),
  lvtoSignOutButton: document.querySelector("#lvtoSignOutButton"),
  coldSignOutButton: document.querySelector("#coldSignOutButton"),
  settingsSignOutButton: document.querySelector("#settingsSignOutButton"),
  toolMenu: document.querySelector(".tool-menu"),
  layout: document.querySelector(".layout"),
  jumpseatToolTab: document.querySelector("#jumpseatToolTab"),
  ftlToolTab: document.querySelector("#ftlToolTab"),
  checksToolTab: document.querySelector("#checksToolTab"),
  homeView: document.querySelector("#homeView"),
  addView: document.querySelector("#addView"),
  ftlView: document.querySelector("#ftlView"),
  checksView: document.querySelector("#checksView"),
  raView: document.querySelector("#raView"),
  notocView: document.querySelector("#notocView"),
  gpsView: document.querySelector("#gpsView"),
  lvtoView: document.querySelector("#lvtoView"),
  coldView: document.querySelector("#coldView"),
  settingsView: document.querySelector("#settingsView"),
  openRaCheckButton: document.querySelector("#openRaCheckButton"),
  openNotocButton: document.querySelector("#openNotocButton"),
  openGpsButton: document.querySelector("#openGpsButton"),
  openLvtoButton: document.querySelector("#openLvtoButton"),
  openColdButton: document.querySelector("#openColdButton"),
  gpsBackToChecks: document.querySelector("#gpsBackToChecks"),
  lvtoBackToChecks: document.querySelector("#lvtoBackToChecks"),
  coldBackToChecks: document.querySelector("#coldBackToChecks"),
  raBackToChecks: document.querySelector("#raBackToChecks"),
  notocBackToChecks: document.querySelector("#notocBackToChecks"),
  openAddRequestButton: document.querySelector("#openAddRequestButton"),
  previousDay: document.querySelector("#previousDay"),
  nextDay: document.querySelector("#nextDay"),
  todayButton: document.querySelector("#todayButton"),
  weekdayLabel: document.querySelector("#weekdayLabel"),
  dateLabel: document.querySelector("#dateLabel"),
  flightCount: document.querySelector("#flightCount"),
  seatCount: document.querySelector("#seatCount"),
  upcomingList: document.querySelector("#upcomingList"),
  globalSearch: document.querySelector("#globalSearch"),
  globalResults: document.querySelector("#globalResults"),
  requestList: document.querySelector("#requestList"),
  requestForm: document.querySelector("#requestForm"),
  editingId: document.querySelector("#editingId"),
  formError: document.querySelector("#formError"),
  formTitle: document.querySelector("#formTitle"),
  backToRequestsButton: document.querySelector("#backToRequestsButton"),
  saveButton: document.querySelector("#saveButton"),
  flightNumber: document.querySelector("#flightNumber"),
  departureTime: document.querySelector("#departureTime"),
  availableSeats: document.querySelector("#availableSeats"),
  availableSeatsUp: document.querySelector("#availableSeatsUp"),
  availableSeatsDown: document.querySelector("#availableSeatsDown"),
  routeFrom: document.querySelector("#routeFrom"),
  routeTo: document.querySelector("#routeTo"),
  staffFields: document.querySelector("#staffFields"),
  addSeatButton: document.querySelector("#addSeatButton"),
  notes: document.querySelector("#notes"),
  template: document.querySelector("#requestTemplate"),
  ftlForm: document.querySelector("#ftlForm"),
  fdpInputsToggle: document.querySelector("#fdpInputsToggle"),
  fdpInputsContent: document.querySelector("#fdpInputsContent"),
  sectorInputsToggle: document.querySelector("#sectorInputsToggle"),
  sectorInputsContent: document.querySelector("#sectorInputsContent"),
  reportingTimeReminder: document.querySelector("#reportingTimeReminder"),
  ftlClarifications: document.querySelector("#ftlClarifications"),
  reportingTimeClarification: document.querySelector("#reportingTimeClarification"),
  clearFtlButton: document.querySelector("#clearFtlButton"),
  sendLtotTelegramButton: document.querySelector("#sendLtotTelegramButton"),
  ftlTelegramStatus: document.querySelector("#ftlTelegramStatus"),
  fdpTableTwoContainer: document.querySelector("#fdpTableTwoContainer"),
  fdpTableThreeContainer: document.querySelector("#fdpTableThreeContainer"),
  fdpReferenceStatus: document.querySelector("#fdpReferenceStatus"),
  fdpReferenceMessage: document.querySelector("#fdpReferenceMessage"),
  fdpReferenceReturnButton: document.querySelector("#fdpReferenceReturnButton"),
  bdxInfoButton: document.querySelector("#bdxInfoButton"),
  bdxInfoDialog: document.querySelector("#bdxInfoDialog"),
  bdxInfoCloseButton: document.querySelector("#bdxInfoCloseButton"),
  elapsedInfoButton: document.querySelector("#elapsedInfoButton"),
  elapsedInfoButtonMobile: document.querySelector("#elapsedInfoButtonMobile"),
  elapsedInfoDialog: document.querySelector("#elapsedInfoDialog"),
  elapsedInfoCloseButton: document.querySelector("#elapsedInfoCloseButton"),
  addCabinCrewButton: document.querySelector("#addCabinCrewButton"),
  addIndividualCrewButton: document.querySelector("#addIndividualCrewButton"),
  removeCabinCrewButton: document.querySelector("#removeCabinCrewButton"),
  crewTabsRow: document.querySelector("#crewTabsRow"),
  flightCrewTab: document.querySelector("#flightCrewTab"),
  cabinCrewTab: document.querySelector("#cabinCrewTab"),
  flightCrewInputs: document.querySelector("#flightCrewInputs"),
  cabinCrewInputs: document.querySelector("#cabinCrewInputs"),
  flightCrewLimits: document.querySelector("#flightCrewLimits"),
  cabinCrewLimits: document.querySelector("#cabinCrewLimits"),
  crewLimitTemplate: document.querySelector("#crewLimitTemplate"),
  latestPushback: document.querySelector("#latestPushback"),
  latestPushbackCountdown: document.querySelector("#latestPushbackCountdown"),
  pushbackCrewLimit: document.querySelector("#pushbackCrewLimit"),
  pushbackDiscretion: document.querySelector("#pushbackDiscretion"),
  pushbackContingency: document.querySelector("#pushbackContingency"),
  latestTakeoff: document.querySelector("#latestTakeoff"),
  latestTakeoffCountdown: document.querySelector("#latestTakeoffCountdown"),
  takeoffCrewLimit: document.querySelector("#takeoffCrewLimit"),
  takeoffDiscretion: document.querySelector("#takeoffDiscretion"),
  takeoffContingency: document.querySelector("#takeoffContingency"),
  latestOnChocks: document.querySelector("#latestOnChocks"),
  latestOnChocksCountdown: document.querySelector("#latestOnChocksCountdown"),
  onChocksCrewLimit: document.querySelector("#onChocksCrewLimit"),
  onChocksDiscretion: document.querySelector("#onChocksDiscretion"),
  ftlMobileResultStrip: document.querySelector("#ftlMobileResultStrip"),
  ftlMobilePushback: document.querySelector("#ftlMobilePushback"),
  ftlMobileTakeoff: document.querySelector("#ftlMobileTakeoff"),
  ftlMobileOnChocks: document.querySelector("#ftlMobileOnChocks"),
  crewResults: document.querySelector("#crewResults"),
  crewComparisonStatus: document.querySelector("#crewComparisonStatus"),
  crewResultRows: document.querySelector("#crewResultRows"),
  sectorLength: document.querySelector("#sectorLength"),
  fdpReferencePanel: document.querySelector("#fdpReferencePanel"),
  fdpTargetBanner: document.querySelector("#fdpTargetBanner"),
  fdpTargetSelect: document.querySelector("#fdpTargetSelect"),
  fdpWorkflowRoutes: document.querySelectorAll("[data-fdp-route-target]"),
  telegramLinkState: document.querySelector("#telegramLinkState"),
  telegramBotState: document.querySelector("#telegramBotState"),
  telegramPairingExpiry: document.querySelector("#telegramPairingExpiry"),
  telegramPairingCode: document.querySelector("#telegramPairingCode"),
  telegramStatus: document.querySelector("#telegramStatus"),
  generatePairingButton: document.querySelector("#generatePairingButton"),
  checkPairingButton: document.querySelector("#checkPairingButton"),
  sendTelegramTestButton: document.querySelector("#sendTelegramTestButton"),
  sendSampleReminderButton: document.querySelector("#sendSampleReminderButton"),
  appearanceInputs: document.querySelectorAll('input[name="appearance"]'),
  requestConflictDialog: document.querySelector("#requestConflictDialog"),
  requestConflictSummary: document.querySelector("#requestConflictSummary"),
  useCloudConflictButton: document.querySelector("#useCloudConflictButton"),
  keepDeviceConflictButton: document.querySelector("#keepDeviceConflictButton"),
  downloadConflictButton: document.querySelector("#downloadConflictButton"),
  exportJsonButton: document.querySelector("#exportJsonButton"),
  exportCsvButton: document.querySelector("#exportCsvButton"),
  restoreBackupButton: document.querySelector("#restoreBackupButton"),
  restoreBackupInput: document.querySelector("#restoreBackupInput"),
  dataStatus: document.querySelector("#dataStatus"),
};

const ftlDurationControls = {
  taxiOut: {
    minutes: document.querySelector("#taxiOutMinutes"),
    minuteOnly: true,
    defaultMinutes: 15,
  },
  flightTime: {
    hours: document.querySelector("#flightTimeHours"),
    minutes: document.querySelector("#flightTimeMinutes"),
    maxHours: 8,
    minMinutesWhenZero: 1,
    maxMinutesAtMaxHour: 0,
    defaultHours: "",
    defaultMinutes: "",
    blankDefault: true,
  },
  holding: {
    minutes: document.querySelector("#holdingMinutes"),
    minuteOnly: true,
    defaultMinutes: 15,
  },
  taxiIn: {
    minutes: document.querySelector("#taxiInMinutes"),
    minuteOnly: true,
    defaultMinutes: 15,
  },
  contingency: {
    minutes: document.querySelector("#contingencyMinutes"),
    minuteOnly: true,
    defaultMinutes: 0,
  },
};

const FDP_TABLE_TWO_COLUMNS = [
  { key: "oneTwo", label: "1-2 sectors" },
  { key: "three", label: "3 sectors" },
  { key: "four", label: "4 sectors" },
  { key: "five", label: "5 sectors" },
];

const FDP_TABLE_TWO_ROWS = [
  { start: "0600-1329", oneTwo: "13:00", three: "12:30", four: "12:00", five: "11:30" },
  { start: "1330-1359", oneTwo: "12:45", three: "12:15", four: "11:45", five: "11:15" },
  { start: "1400-1429", oneTwo: "12:30", three: "12:00", four: "11:30", five: "11:00" },
  { start: "1430-1459", oneTwo: "12:15", three: "11:45", four: "11:15", five: "10:45" },
  { start: "1500-1529", oneTwo: "12:00", three: "11:30", four: "11:00", five: "10:30" },
  { start: "1530-1559", oneTwo: "11:45", three: "11:15", four: "10:45", five: "10:15" },
  { start: "1600-1629", oneTwo: "11:30", three: "11:00", four: "10:30", five: "10:00" },
  { start: "1630-1659", oneTwo: "11:15", three: "10:45", four: "10:15", five: "09:45" },
  { start: "1700-0459", oneTwo: "11:00", three: "10:30", four: "10:00", five: "09:30" },
  { start: "0500-0514", oneTwo: "12:00", three: "11:30", four: "11:00", five: "10:30" },
  { start: "0515-0529", oneTwo: "12:15", three: "11:45", four: "11:15", five: "10:45" },
  { start: "0530-0544", oneTwo: "12:30", three: "12:00", four: "11:30", five: "11:00" },
  { start: "0545-0559", oneTwo: "12:45", three: "12:15", four: "11:45", five: "11:15" },
];

const FDP_TABLE_THREE_COLUMNS = [
  { key: "oneTwo", label: "1-2 sectors" },
  { key: "three", label: "3 sectors" },
  { key: "four", label: "4 sectors" },
  { key: "five", label: "5 sectors" },
];

const FDP_TABLE_THREE_ROWS = [
  { start: "Maximum FDP", oneTwo: "11:00", three: "10:30", four: "10:00", five: "09:30" },
];

const deviceStorage = window.OpsDeckStorage.create(() => window.localStorage, updateStorageStatus);
const rememberedOwner = window.OpsDeckOfflineDevice.read(deviceStorage);
deviceStorage.setOwner(IS_LOCAL_PREVIEW ? "local-preview" : rememberedOwner?.userId || null, Boolean(rememberedOwner));
const initialRequestEnvelope = loadRequestEnvelope();
let requests = initialRequestEnvelope.requests;
let currentUser = null;
let notocPolicyLoadedUserId = null;
let notocPolicySource = "none";
let cloudReady = false;
let cloudLoaded = false;
let cloudUpdatedAt = null;
let saveTimer = null;
let requestRetryTimer = null;
let requestSaveInFlight = false;
let requestChangeRevision = 0;
let requestRetryAttempt = 0;
let requestLocalDirty = initialRequestEnvelope.dirty;
let requestLocalBaseUpdatedAt = initialRequestEnvelope.baseUpdatedAt;
let pendingRequestConflict = null;
let calculatorSaveTimer = null;
let calculatorRetryTimer = null;
let calculatorSaveInFlight = false;
let calculatorRetryAttempt = 0;
let calculatorChangeRevision = 0;
let magicLinkRetryTimer = null;
let syncElapsedTimer = null;
let ftlCountdownTimer = null;
let fdpReferenceStatusTimer = null;
let ftlLatestPushbackMinutes = null;
let ftlLatestTakeoffMinutes = null;
let ftlLatestOnChocksMinutes = null;
let ftlAnchorDate = null;
let nextCrewNumbers = { flight: 2, cabin: 1 };
let lastCloudSuccess = null;
let isOfflineReadOnly = false;
let telegramLinked = false;
let telegramBotConfigured = false;
let telegramLtotSupported = false;
let cabinCrewEnabled = false;
let activeFtlCrew = "flight";
let activeFdpTargetId = "flight";
let controllingFtlCrewIds = [];
let currentCrewComparison = null;
let crewLimitRecords = [];
let calculatorInitialised = false;
let calculatorDataAge = window.OpsDeckLtot.normaliseDataAge(null);
let calculatorCloudLoaded = false;
let calculatorCloudUpdatedAt = null;
let calculatorLocalDirty = false;
let calculatorLocalBaseUpdatedAt = null;
let calculatorLocalModifiedAt = null;
let pendingCalculatorConflict = null;
let calculatorConflictGeneration = 0;
let offlinePreparationPending = false;
let readinessGeneration = 0;
let referenceStatusOwner = null;
let elapsedInfoTrigger = null;
let manualSignOutInProgress = false;
let sessionGeneration = 0;
let requestLoadGeneration = 0;
let calculatorLoadGeneration = 0;
let appWorkerRegistration = null;
let updateRequested = false;
let appUpdateChecking = false;
let latestReadiness = null;
const diagnosticErrors = [];

const ftlCrewControls = {};

// Cloud setup and shared status helpers.
const cloudConfig = window.JUMPSEAT_SUPABASE || {};
const hasCloudConfig = Boolean(
  cloudConfig.url &&
    cloudConfig.anonKey &&
    !cloudConfig.url.includes("YOUR_PROJECT_REF") &&
    !cloudConfig.anonKey.includes("YOUR_SUPABASE_ANON_KEY")
);
const authStorage = window.OpsDeckAuthStorage.create(deviceStorage);
const authStorageKey = hasCloudConfig ? `sb-${new URL(cloudConfig.url).hostname.split(".")[0]}-auth-token` : "opsdeck-auth";
if (PAGE_QUERY.has("code") || new URLSearchParams(window.location.hash.slice(1)).has("access_token")) authStorage.allow();
const supabaseClient = hasCloudConfig && window.supabase
  ? window.supabase.createClient(cloudConfig.url, cloudConfig.anonKey, {
    auth: { storage: authStorage, storageKey: authStorageKey, autoRefreshToken: false },
    global: { fetch: (input, options) => {
      if (!navigator.onLine) return Promise.reject(new TypeError("Cloud access is offline"));
      return window.OpsDeckNetwork.boundedFetch(window.fetch.bind(window))(input, options);
    } },
  })
  : null;
let authCleanup = Promise.resolve();
let authSubscription = null;
let authRefreshEnabled = null;
const notocPolicyApi = window.OpsDeckNotocPolicy || null;
const notocPolicyStore = window.OpsDeckNotocPolicyStore || null;
const offlineDeviceApi = window.OpsDeckOfflineDevice || null;

function setNotocPolicyStatus(message, state = "") {
  if (!elements.notocPolicyStatus) return;
  elements.notocPolicyStatus.textContent = message;
  elements.notocPolicyStatus.classList.toggle("is-ready", state === "ready");
  elements.notocPolicyStatus.classList.toggle("is-saved", state === "saved");
  elements.notocPolicyStatus.classList.toggle("is-warning", state === "warning");
  elements.notocPolicyStatus.classList.toggle("is-unavailable", state === "unavailable");
  elements.notocPolicyStatus.classList.toggle(
    "visually-hidden",
    ["ready", "saved", "loading"].includes(state)
  );
}

function announceNotocPolicyUpdate() {
  document.dispatchEvent(new CustomEvent("opsdeck:notoc-policy-updated"));
}

function resetNotocPolicy(message = "Sign in to load the BA guidance.") {
  notocPolicyApi?.resetHandlingCodeMapping?.();
  notocPolicyApi?.resetMobilityAidPolicy?.();
  notocPolicyLoadedUserId = null;
  notocPolicySource = "none";
  setNotocPolicyStatus(message, "unavailable");
  announceNotocPolicyUpdate();
}

function policyStatusMessage(policyRecord, source) {
  const mobilityReady = Boolean(policyRecord?.mobilityPolicy || policyRecord?.mobility_policy);
  const prefix = source === "cloud"
    ? "Verified BA guidance loaded"
    : `Saved BA guidance${navigator.onLine ? "" : " · offline"}`;
  return mobilityReady ? prefix : `${prefix} · mobility-aid guidance unavailable`;
}

async function applyNotocPolicyRecord(record, userId, source) {
  if (!notocPolicyApi?.setHandlingCodeMapping || !notocPolicyApi?.setMobilityAidPolicy || !notocPolicyStore) return false;
  const generation = sessionGeneration;
  const envelope = await notocPolicyStore.verifyRecord(record, userId);
  if (!envelope || generation !== sessionGeneration || authStorage.blocked || deviceStorage.owner !== userId) return false;

  notocPolicyApi.setHandlingCodeMapping(envelope.mapping, {
    policyVersion: envelope.policyVersion,
    updatedAt: envelope.updatedAt,
    source,
  });
  if (envelope.mobilityPolicy) {
    notocPolicyApi.setMobilityAidPolicy(envelope.mobilityPolicy, {
      policyVersion: envelope.policyVersion,
      updatedAt: envelope.updatedAt,
      source,
    });
  } else {
    notocPolicyApi.resetMobilityAidPolicy?.();
  }
  notocPolicyLoadedUserId = String(userId);
  notocPolicySource = source;
  const completePolicy = Boolean(envelope.mobilityPolicy);
  setNotocPolicyStatus(
    policyStatusMessage(envelope, source),
    completePolicy ? (source === "cloud" ? "ready" : "saved") : "warning"
  );
  announceNotocPolicyUpdate();
  return true;
}

async function loadCachedNotocPolicy(user) {
  if (!user?.id || !notocPolicyStore) return false;
  const cached = await notocPolicyStore.load(deviceStorage, user.id);
  return cached ? applyNotocPolicyRecord(cached, user.id, "cache") : false;
}

async function loadNotocPolicy({ forceCloud = false } = {}) {
  if (!currentUser?.id || !notocPolicyStore || !notocPolicyApi) return;
  const userId = currentUser.id;
  const hasCachedPolicy = await loadCachedNotocPolicy(currentUser);
  if (currentUser?.id !== userId) return;

  if (!navigator.onLine || !supabaseClient) {
    if (!hasCachedPolicy) resetNotocPolicy("BA guidance unavailable offline.");
    return;
  }

  if (!forceCloud && notocPolicyLoadedUserId === userId && notocPolicySource === "cloud") return;
  setNotocPolicyStatus("Updating BA guidance...", "loading");

  const { data, error } = await supabaseClient
    .from(NOTOC_POLICY_TABLE)
    .select("policy_version,mapping,mapping_sha256,mobility_policy,mobility_policy_sha256,updated_at")
    .eq("user_id", userId)
    .maybeSingle().then((result) => result, (error) => ({ data: null, error }));

  if (currentUser?.id !== userId) return;
  if (error || !data) {
    if (hasCachedPolicy) {
      const cachedPolicy = {
        mapping: notocPolicyApi.POLICY_PACK.handlingCodes,
        mobilityPolicy: notocPolicyApi.POLICY_PACK.mobilityAidPolicy,
      };
      setNotocPolicyStatus(
        policyStatusMessage(cachedPolicy, "cache"),
        cachedPolicy.mobilityPolicy ? "saved" : "warning"
      );
    } else {
      resetNotocPolicy("BA policy unavailable. Refresh when online.");
    }
    return;
  }

  if (!await applyNotocPolicyRecord(data, userId, "cloud")) {
    if (!hasCachedPolicy) resetNotocPolicy("BA policy failed validation. Refer instead.");
    return;
  }

  try {
    await notocPolicyStore.save(deviceStorage, userId, data);
  } catch (_error) {
    setNotocPolicyStatus(`${policyStatusMessage(data, "cloud")} · offline copy not saved`, "warning");
  }
}

const systemAppearanceQuery = window.matchMedia("(prefers-color-scheme: dark)");

function readAppearancePreference() {
  try {
    const preference = deviceStorage.getItem(APPEARANCE_STORAGE_KEY);
    return ["automatic", "light", "night"].includes(preference) ? preference : "automatic";
  } catch (_error) {
    return "automatic";
  }
}

function resolveAppearance(preference) {
  if (preference === "automatic") return systemAppearanceQuery.matches ? "night" : "light";
  return preference;
}

function applyAppearance(preference, persist = false) {
  const safePreference = ["automatic", "light", "night"].includes(preference)
    ? preference
    : "automatic";
  const resolvedTheme = resolveAppearance(safePreference);

  document.documentElement.dataset.appearance = safePreference;
  document.documentElement.dataset.theme = resolvedTheme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    resolvedTheme === "night" ? "#101417" : "#eef1f2"
  );

  elements.appearanceInputs.forEach((input) => {
    input.checked = input.value === safePreference;
  });

  if (!persist) return;

  try {
    deviceStorage.setItem(APPEARANCE_STORAGE_KEY, safePreference);
  } catch (_error) {
    // The selected appearance still applies for this session.
  }
}

function initialiseAppearance() {
  applyAppearance(readAppearancePreference());

  elements.appearanceInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) applyAppearance(input.value, true);
    });
  });

  const updateAutomaticAppearance = () => {
    if (document.documentElement.dataset.appearance === "automatic") applyAppearance("automatic");
  };

  if (typeof systemAppearanceQuery.addEventListener === "function") {
    systemAppearanceQuery.addEventListener("change", updateAutomaticAppearance);
  } else {
    systemAppearanceQuery.addListener(updateAutomaticAppearance);
  }

  window.addEventListener("storage", (event) => {
    if (event.key === APPEARANCE_STORAGE_KEY) applyAppearance(readAppearancePreference());
  });
}

function setAuthStatus(message, isError = false, isSuccess = false) {
  elements.authStatus.textContent = message;
  elements.authStatus.classList.toggle("status-error", isError);
  elements.authStatus.classList.toggle("status-success", isSuccess);
}

function isSuccessStatus(message) {
  return message.startsWith("Updated");
}

function setSyncStatus(message, isError = false, isWarning = false) {
  updateDomainSyncStatus();
  if (!deviceStorage.saved) {
    message = "Not saved on this device. Keep OpsDeck open and download a backup.";
    isError = true;
    isWarning = false;
  }
  [
    elements.homeSyncStatus,
    elements.ftlSyncStatus,
    elements.checksSyncStatus,
    elements.raSyncStatus,
    elements.notocSyncStatus,
    elements.gpsSyncStatus,
    elements.lvtoSyncStatus,
    elements.coldSyncStatus,
    elements.settingsSyncStatus,
  ].forEach((statusElement) => {
    statusElement.textContent = message;
    statusElement.classList.toggle("status-error", isError);
    statusElement.classList.toggle("status-warning", isWarning);
    statusElement.classList.toggle("status-success", !isError && !isWarning && isSuccessStatus(message));
  });
}

function updateDomainSyncStatus() {
  const describe = (loaded, dirty, saving) => {
    if (!deviceStorage.saved) return "Not saved on this device";
    if (!deviceStorage.owner) return "Sign in to restore saved data";
    if (!navigator.onLine || isOfflineReadOnly) return dirty ? "On this device; cloud pending" : "On this device; cloud not checked";
    if (saving) return "Saving to cloud";
    if (dirty) return loaded ? "On this device; cloud pending" : "On this device; cloud review required";
    return loaded ? "Saved on this device and in cloud" : "On this device; cloud not confirmed";
  };
  for (const [id, loaded, dirty, saving] of [
    ["jumpseatDataState", cloudLoaded, requestLocalDirty, requestSaveInFlight],
    ["calculatorDataState", calculatorCloudLoaded, calculatorLocalDirty, calculatorSaveInFlight],
  ]) {
    const element = document.getElementById(id);
    if (element) element.textContent = describe(loaded, dirty, saving);
  }
}

function updateStorageStatus(status) {
  const banner = document.querySelector("#storageWarning");
  if (!banner) return;
  banner.classList.toggle("hidden", status.saved);
  banner.textContent = status.saved ? "" : "Not saved on this device. Keep OpsDeck open and download a backup in Settings.";
}

function formatElapsed(fromDate) {
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - fromDate.getTime()) / 1000));
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const hours = Math.floor(elapsedMinutes / 60);
  const minutes = elapsedMinutes % 60;

  if (elapsedSeconds < 45) return "now";
  if (elapsedMinutes < 60) return `${elapsedMinutes} ${pluralize(elapsedMinutes, "min")} ago`;
  if (minutes === 0) return `${hours} ${pluralize(hours, "hr")} ago`;
  return `${hours} ${pluralize(hours, "hr")} ${minutes} ${pluralize(minutes, "min")} ago`;
}

function updateCloudSuccessStatus() {
  if (!lastCloudSuccess || !cloudLoaded || !calculatorCloudLoaded || requestLocalDirty || calculatorLocalDirty || isOfflineReadOnly) return;
  const elapsedHours = (Date.now() - lastCloudSuccess.at.getTime()) / (60 * 60 * 1000);
  const isStale = elapsedHours >= CLOUD_STALE_HOURS;
  const isAged = elapsedHours >= CLOUD_FRESH_HOURS && !isStale;

  setSyncStatus(`Updated ${formatElapsed(lastCloudSuccess.at)}`, isStale, isAged);
}

function setCloudSuccessStatus() {
  if (!cloudLoaded || !calculatorCloudLoaded) return;
  if (requestLocalDirty || calculatorLocalDirty) {
    setSyncStatus("Changes not yet synced · retrying automatically", false, true);
    return;
  }

  lastCloudSuccess = {
    at: new Date(),
  };

  updateCloudSuccessStatus();
  window.clearInterval(syncElapsedTimer);
  syncElapsedTimer = window.setInterval(updateCloudSuccessStatus, 30000);
}

function setMagicLinkRetryCountdown(seconds) {
  let remaining = seconds;
  window.clearInterval(magicLinkRetryTimer);
  elements.magicLinkButton.disabled = true;

  const updateMessage = () => {
    const timeLabel = remaining >= 60
      ? `${Math.ceil(remaining / 60)} ${pluralize(Math.ceil(remaining / 60), "minute")}`
      : `${remaining} ${pluralize(remaining, "second")}`;
    setAuthStatus(`You can request another magic link in ${timeLabel}. Use password sign-in if you need access now.`, true);
  };

  updateMessage();
  magicLinkRetryTimer = window.setInterval(() => {
    remaining -= 1;

    if (remaining <= 0) {
      window.clearInterval(magicLinkRetryTimer);
      elements.magicLinkButton.disabled = false;
      setAuthStatus("You can request another magic link now.");
      return;
    }

    updateMessage();
  }, 1000);
}

function getRetrySeconds(message) {
  const minuteMatch = message.match(/after\s+(\d+)\s+minutes?/i) || message.match(/(\d+)\s+minutes?/i);
  if (minuteMatch) return Number(minuteMatch[1]) * 60;

  const match = message.match(/after\s+(\d+)\s+seconds?/i) || message.match(/(\d+)\s+seconds?/i);
  return match ? Number(match[1]) : null;
}

function getMagicLinkCooldownSeconds() {
  const sentAt = Number(deviceStorage.getItem(MAGIC_LINK_SENT_KEY));
  if (!Number.isFinite(sentAt)) return 0;

  const elapsedSeconds = Math.floor((Date.now() - sentAt) / 1000);
  return Math.max(0, MAGIC_LINK_COOLDOWN_SECONDS - elapsedSeconds);
}

function rememberMagicLinkSent() {
  deviceStorage.setItem(MAGIC_LINK_SENT_KEY, String(Date.now()));
}

function isRateLimitError(message) {
  return /rate limit|too many|over_email_send_rate_limit/i.test(message);
}

function setCredentialValue(field, value) {
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

function useCredentialPasteEvent(field, event) {
  const text = event.clipboardData?.getData("text/plain") || event.clipboardData?.getData("text");
  if (!text) return;

  event.preventDefault();
  setCredentialValue(field, text.trim());
  setAuthStatus("Pasted from clipboard.", false, true);
}

function useCredentialBeforeInput(field, event) {
  if (event.inputType !== "insertFromPaste") return;

  const text = event.dataTransfer?.getData("text/plain") || event.dataTransfer?.getData("text");
  if (!text) return;

  event.preventDefault();
  setCredentialValue(field, text.trim());
  setAuthStatus("Pasted from clipboard.", false, true);
}

function strengthenCredentialPaste(field) {
  field.addEventListener("paste", (event) => useCredentialPasteEvent(field, event));
  field.addEventListener("beforeinput", (event) => useCredentialBeforeInput(field, event));
}

function setOfflineReadOnly(isReadOnly) {
  isOfflineReadOnly = isReadOnly;
  document.body.classList.toggle("offline-readonly", isReadOnly);
  elements.offlineBanner.classList.toggle("hidden", !isReadOnly);
  elements.openAddRequestButton.disabled = isReadOnly;
  elements.refreshCloudButton.disabled = isReadOnly;
  elements.ftlRefreshCloudButton.disabled = isReadOnly;
  elements.checksRefreshCloudButton.disabled = isReadOnly;
  elements.raRefreshCloudButton.disabled = isReadOnly;
  elements.notocRefreshCloudButton.disabled = isReadOnly;
  elements.settingsRefreshCloudButton.disabled = isReadOnly;
  elements.generatePairingButton.disabled = isReadOnly;
  elements.checkPairingButton.disabled = isReadOnly;
  elements.sendTelegramTestButton.disabled = isReadOnly;
  elements.sendSampleReminderButton.disabled = isReadOnly;
  elements.restoreBackupButton.disabled = isReadOnly;
  document.querySelector("#resumeCloudSignInButton").classList.toggle("hidden", !isReadOnly || authStorage.blocked || !offlineDeviceApi?.read(deviceStorage));
  updateLtotTelegramButton();

  if (isReadOnly) {
    if (!elements.addView.classList.contains("hidden")) persistJumpseatDraft();
    if (!elements.addView.classList.contains("hidden")) setActiveTab("home");
    setSyncStatus("Offline: viewing saved data", false, true);
  }

  render();
}

function setAuthRefreshEnabled(enabled) {
  const shouldRun = Boolean(enabled && navigator.onLine && !document.hidden && !authStorage.blocked && !manualSignOutInProgress);
  if (authRefreshEnabled === shouldRun || !supabaseClient) return;
  authRefreshEnabled = shouldRun;
  Promise.resolve(shouldRun ? supabaseClient.auth.startAutoRefresh() : supabaseClient.auth.stopAutoRefresh())
    .catch(() => { authRefreshEnabled = null; });
}

function useTrustedOfflineAccess(message = "Cloud unavailable: saved data only") {
  if (authStorage.blocked || manualSignOutInProgress || !restoreTrustedOfflineDevice()) return false;
  startOfflineMode(message, true);
  return true;
}

function startOfflineMode(message = "Offline: viewing saved data", privateChecklistsAvailable = false) {
  closeCalculatorConflict(true);
  // Local device access is independent of a renewable cloud session.
  if (currentUser || !isOfflineReadOnly) {
    sessionGeneration += 1;
    requestLoadGeneration += 1;
    calculatorLoadGeneration += 1;
  }
  currentUser = null;
  requestSaveInFlight = false;
  calculatorSaveInFlight = false;
  window.clearTimeout(saveTimer);
  window.clearTimeout(calculatorSaveTimer);
  window.clearTimeout(requestRetryTimer);
  window.clearTimeout(calculatorRetryTimer);
  window.clearInterval(syncElapsedTimer);
  setAuthRefreshEnabled(false);
  if (!privateChecklistsAvailable) {
    deviceStorage.setOwner(null);
    setPrivateChecklistContext(null);
    resetNotocPolicy();
    if (calculatorInitialised) applyCalculatorState(createDefaultCalculatorState());
  }
  const local = loadRequestEnvelope();
  requests = local.requests;
  requestLocalDirty = local.dirty;
  requestLocalBaseUpdatedAt = local.baseUpdatedAt;
  cloudLoaded = false;
  cloudUpdatedAt = null;
  calculatorCloudLoaded = false;
  elements.authPanel.classList.add("hidden");
  elements.accountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.ftlAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.checksAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.raAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.notocAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.gpsAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.lvtoAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.coldAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.settingsAccountPanel.classList.toggle("hidden", !privateChecklistsAvailable);
  elements.offlineBanner.textContent = privateChecklistsAvailable
    ? "Saved on this device. Cloud sync is paused; saved checklists and guidance remain available."
    : "Offline. No private saved data is available. Connect and sign in to prepare this device.";
  setAppVisible(true);
  setOfflineReadOnly(true);
  setSyncStatus(message, false, true);
  if (privateChecklistsAvailable && deviceStorage.owner && notocPolicyLoadedUserId !== deviceStorage.owner) {
    void loadCachedNotocPolicy({ id: deviceStorage.owner });
  }
}

function setAppVisible(isVisible) {
  elements.toolMenu.classList.toggle("hidden", !isVisible);
  elements.layout.classList.toggle("hidden", !isVisible);
}

function checklistRecordLoader(table, userId) {
  return async () => {
    if (!supabaseClient || isOfflineReadOnly || currentUser?.id !== userId) throw new Error("Checklist unavailable");
    const { data, error } = await supabaseClient.from(table)
      .select("checklist,content_sha256,updated_at").eq("user_id", userId).maybeSingle();
    if (error || !data) throw new Error("Checklist unavailable");
    return data;
  };
}

function checklistBackupLoader(checklistKey, userId) {
  return async (contentHash) => {
    if (!supabaseClient || !navigator.onLine || isOfflineReadOnly || currentUser?.id !== userId) throw new Error("PDF backup unavailable");
    const { data, error } = await supabaseClient.from(CHECKLIST_BACKUP_TABLE)
      .select("checklist_key,content_sha256,filename,pdf_sha256,pdf_base64")
      .eq("user_id", userId).eq("checklist_key", checklistKey)
      .eq("content_sha256", contentHash).maybeSingle();
    if (error || !data) throw new Error("PDF backup unavailable");
    return data;
  };
}

function setPrivateChecklistContext(userId) {
  const owner = userId || null;
  if (owner !== referenceStatusOwner) {
    referenceStatusOwner = owner;
    readinessGeneration += 1;
    latestReadiness = null;
    document.querySelector("#offlineReadinessList").replaceChildren();
    document.querySelector("#offlineReadinessList").classList.add("hidden");
    document.querySelector("#sourceRevisionList").replaceChildren();
    document.querySelector("#deviceReadinessStatus").textContent = "";
    document.querySelectorAll(".tool-offline-status").forEach(node => node.remove());
  }
  window.OpsDeckGpsUi?.setContext(
    owner,
    owner ? checklistRecordLoader("opsdeck_gps_checklist", owner) : null,
    owner ? checklistBackupLoader("gps", owner) : null
  );
  window.OpsDeckLvtoUi?.setContext(
    owner,
    owner ? checklistRecordLoader("opsdeck_lvto_checklist", owner) : null,
    owner ? checklistBackupLoader("lvto", owner) : null
  );
  window.OpsDeckColdUi?.setContext(
    owner,
    owner ? checklistRecordLoader("opsdeck_cold_checklist", owner) : null,
    owner ? checklistBackupLoader("cold-weather", owner) : null
  );
  const loading = briefingSheets.map(sheet =>
    sheet.setContext(owner, owner ? checklistBackupLoader(sheet.descriptor.key, owner) : null));
  if (owner && !elements.checksView.classList.contains("hidden")) {
    void Promise.all(loading).then(() => {
      if (deviceStorage.owner === owner) return checkOfflineReadiness();
    });
  }
}

async function requestPersistentDeviceStorage() {
  if (!navigator.storage?.persist) return;
  try {
    if (!navigator.storage.persisted || !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch (_) {
    // Offline access still works while the browser retains ordinary site storage.
  }
}

function rememberTrustedOfflineDevice(userId) {
  try {
    offlineDeviceApi?.remember(deviceStorage, userId);
  } catch (_) {
    // Cloud use continues even if this browser cannot prepare offline access.
  }
  void requestPersistentDeviceStorage();
}

function restoreTrustedOfflineDevice() {
  if (authStorage.blocked) return false;
  const profile = offlineDeviceApi?.read(deviceStorage);
  if (!profile) return false;
  deviceStorage.setOwner(profile.userId, true);
  setPrivateChecklistContext(profile.userId);
  return true;
}

function setSignedInState(user) {
  const previousUserId = currentUser?.id || null;
  if (previousUserId !== (user?.id || null)) {
    closeCalculatorConflict(true);
    sessionGeneration += 1;
    requestSaveInFlight = false;
    calculatorSaveInFlight = false;
    window.clearTimeout(saveTimer);
    window.clearTimeout(calculatorSaveTimer);
    window.clearTimeout(requestRetryTimer);
    window.clearTimeout(calculatorRetryTimer);
    cloudLoaded = false;
    calculatorCloudLoaded = false;
  }
  if (user && deviceStorage.owner !== user.id) {
    const priorProfile = offlineDeviceApi?.read(deviceStorage);
    deviceStorage.setOwner(user.id, priorProfile?.userId === user.id);
    const local = loadRequestEnvelope();
    requests = local.requests;
    requestLocalDirty = local.dirty;
    requestLocalBaseUpdatedAt = local.baseUpdatedAt;
    const calculator = loadCalculatorEnvelope();
    applyCalculatorState(calculator.state);
    document.querySelector("#ftlExpiryNotice").classList.toggle("hidden", !calculator.expired);
    calculatorLocalDirty = calculator.dirty;
    calculatorLocalBaseUpdatedAt = calculator.baseUpdatedAt;
    calculatorLocalModifiedAt = calculator.modifiedAt || null;
    clearForm();
  }
  currentUser = user;
  if (user) setOfflineReadOnly(false);
  setPrivateChecklistContext(user?.id || null);
  if (!user || (previousUserId && previousUserId !== user.id)) resetNotocPolicy();
  elements.authForm.classList.toggle("hidden", Boolean(user));
  elements.authPanel.classList.toggle("hidden", Boolean(user));
  elements.accountPanel.classList.toggle("hidden", !user);
  elements.ftlAccountPanel.classList.toggle("hidden", !user);
  elements.checksAccountPanel.classList.toggle("hidden", !user);
  elements.raAccountPanel.classList.toggle("hidden", !user);
  elements.notocAccountPanel.classList.toggle("hidden", !user);
  elements.gpsAccountPanel.classList.toggle("hidden", !user);
  elements.lvtoAccountPanel.classList.toggle("hidden", !user);
  elements.coldAccountPanel.classList.toggle("hidden", !user);
  elements.settingsAccountPanel.classList.toggle("hidden", !user);
  setAppVisible(Boolean(user));

  if (user) {
    rememberTrustedOfflineDevice(user.id);
    setAuthStatus(`Signed in as ${user.email}`);
  } else {
    document.querySelector("#resumeCloudSignInButton").classList.add("hidden");
    cloudLoaded = false;
    cloudUpdatedAt = null;
    calculatorCloudLoaded = false;
    calculatorCloudUpdatedAt = calculatorLocalBaseUpdatedAt;
    lastCloudSuccess = null;
    window.clearInterval(syncElapsedTimer);
    window.clearInterval(magicLinkRetryTimer);
    window.clearTimeout(requestRetryTimer);
    window.clearTimeout(calculatorRetryTimer);
    elements.magicLinkButton.disabled = false;
    elements.magicLinkButton.textContent = "Email magic link";
    setAuthStatus("Sign in to load and save your OpsDeck data.");
    setSyncStatus("Cloud ready");
    resetTelegramPanel();
  }
}

function setActiveTab(tabName) {
  elements.coldView.classList.add("hidden");
  elements.coldView.setAttribute("aria-hidden", "true");
  elements.gpsView.classList.add("hidden");
  elements.gpsView.setAttribute("aria-hidden", "true");
  elements.lvtoView.classList.add("hidden");
  elements.lvtoView.setAttribute("aria-hidden", "true");
  const isHome = tabName === "home";
  elements.homeView.classList.toggle("hidden", !isHome);
  elements.addView.classList.toggle("hidden", isHome);
  elements.ftlView.classList.add("hidden");
  elements.checksView.classList.add("hidden");
  elements.raView.classList.add("hidden");
  elements.notocView.classList.add("hidden");
  elements.settingsView.classList.add("hidden");
  elements.homeView.setAttribute("aria-hidden", String(!isHome));
  elements.addView.setAttribute("aria-hidden", String(isHome));
  elements.ftlView.setAttribute("aria-hidden", "true");
  elements.checksView.setAttribute("aria-hidden", "true");
  elements.raView.setAttribute("aria-hidden", "true");
  elements.notocView.setAttribute("aria-hidden", "true");
  elements.settingsView.setAttribute("aria-hidden", "true");
  elements.jumpseatToolTab.classList.add("active");
  elements.ftlToolTab.classList.remove("active");
  elements.checksToolTab.classList.remove("active");
  elements.jumpseatToolTab.setAttribute("aria-selected", "true");
  elements.ftlToolTab.setAttribute("aria-selected", "false");
  elements.checksToolTab.setAttribute("aria-selected", "false");
}

function setActiveTool(toolName) {
  if (!elements.addView.classList.contains("hidden")) persistJumpseatDraft();

  const isJumpseat = toolName === "jumpseat";
  const isFtl = toolName === "ftl";
  const isChecks = toolName === "checks";
  const isRa = toolName === "ra";
  const isNotoc = toolName === "notoc";
  const isGps = toolName === "gps";
  const isLvto = toolName === "lvto";
  const isCold = toolName === "cold";
  const isChecksSection = isChecks || isRa || isNotoc || isGps || isLvto || isCold;
  elements.coldView.classList.toggle("hidden", !isCold);
  elements.coldView.setAttribute("aria-hidden", String(!isCold));
  elements.gpsView.classList.toggle("hidden", !isGps);
  elements.gpsView.setAttribute("aria-hidden", String(!isGps));
  elements.lvtoView.classList.toggle("hidden", !isLvto);
  elements.lvtoView.setAttribute("aria-hidden", String(!isLvto));

  elements.homeView.classList.toggle("hidden", !isJumpseat);
  elements.addView.classList.add("hidden");
  elements.ftlView.classList.toggle("hidden", !isFtl);
  elements.checksView.classList.toggle("hidden", !isChecks);
  elements.raView.classList.toggle("hidden", !isRa);
  elements.notocView.classList.toggle("hidden", !isNotoc);
  elements.settingsView.classList.add("hidden");
  elements.homeView.setAttribute("aria-hidden", String(!isJumpseat));
  elements.addView.setAttribute("aria-hidden", "true");
  elements.ftlView.setAttribute("aria-hidden", String(!isFtl));
  elements.checksView.setAttribute("aria-hidden", String(!isChecks));
  elements.raView.setAttribute("aria-hidden", String(!isRa));
  elements.notocView.setAttribute("aria-hidden", String(!isNotoc));
  elements.settingsView.setAttribute("aria-hidden", "true");
  elements.jumpseatToolTab.classList.toggle("active", isJumpseat);
  elements.ftlToolTab.classList.toggle("active", isFtl);
  elements.checksToolTab.classList.toggle("active", isChecksSection);
  elements.jumpseatToolTab.setAttribute("aria-selected", String(isJumpseat));
  elements.ftlToolTab.setAttribute("aria-selected", String(isFtl));
  elements.checksToolTab.setAttribute("aria-selected", String(isChecksSection));

  if (isJumpseat) setActiveTab("home");
  if (isNotoc) document.dispatchEvent(new CustomEvent("opsdeck:notoc-open"));
  if (isGps) { window.OpsDeckGpsUi?.resume(); void window.OpsDeckGpsUi?.load(); }
  if (isLvto) { window.OpsDeckLvtoUi?.resume(); void window.OpsDeckLvtoUi?.load(); }
  if (isCold) { window.OpsDeckColdUi?.resume(); void window.OpsDeckColdUi?.load(); }
  if (isChecks) void Promise.all(briefingSheets.map(sheet => sheet.load())).then(checkOfflineReadiness);
  if (isFtl) updateCalculatorAgeWarning();
}

function openSettings() {
  elements.coldView.classList.add("hidden");
  elements.coldView.setAttribute("aria-hidden", "true");
  elements.gpsView.classList.add("hidden");
  elements.gpsView.setAttribute("aria-hidden", "true");
  elements.lvtoView.classList.add("hidden");
  elements.lvtoView.setAttribute("aria-hidden", "true");
  elements.homeView.classList.add("hidden");
  elements.addView.classList.add("hidden");
  elements.ftlView.classList.add("hidden");
  elements.checksView.classList.add("hidden");
  elements.raView.classList.add("hidden");
  elements.notocView.classList.add("hidden");
  elements.settingsView.classList.remove("hidden");
  elements.homeView.setAttribute("aria-hidden", "true");
  elements.addView.setAttribute("aria-hidden", "true");
  elements.ftlView.setAttribute("aria-hidden", "true");
  elements.checksView.setAttribute("aria-hidden", "true");
  elements.raView.setAttribute("aria-hidden", "true");
  elements.notocView.setAttribute("aria-hidden", "true");
  elements.settingsView.setAttribute("aria-hidden", "false");
  elements.jumpseatToolTab.classList.remove("active");
  elements.ftlToolTab.classList.remove("active");
  elements.checksToolTab.classList.remove("active");
  elements.jumpseatToolTab.setAttribute("aria-selected", "false");
  elements.ftlToolTab.setAttribute("aria-selected", "false");
  elements.checksToolTab.setAttribute("aria-selected", "false");
  refreshTelegramStatus();
  void updateSourceVersions();
}

function todayIso() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createDefaultCrewLimitRecord(category, options = {}) {
  const baseline = options.baseline !== false;
  return {
    id: baseline ? category : (options.id || `${category}-${createId()}`),
    category,
    baseline,
    displayNumber: baseline ? (category === "flight" ? 1 : 0) : (options.displayNumber || null),
    name: sanitizeStoredText(options.name, 40),
    dutyDate: options.dutyDate ?? window.OpsDeckLtot.utcTodayIso(),
    dutyStart: "",
    maximumFdp: { hours: "", minutes: "" },
    discretion: { hours: "", minutes: "" },
    selectedFdpReferenceKey: null,
  };
}

function createDefaultCalculatorState() {
  const dutyDate = window.OpsDeckLtot.utcTodayIso();
  return {
    schemaVersion: CALCULATOR_SCHEMA_VERSION,
    anchorDate: dutyDate,
    nextCrewNumbers: { flight: 2, cabin: 1 },
    dataAge: window.OpsDeckLtot.normaliseDataAge(null),
    crewLimits: [createDefaultCrewLimitRecord("flight", { dutyDate })],
    sectorTiming: {
      taxiOutMinutes: "15",
      flightTime: { hours: "", minutes: "" },
      holdingMinutes: "15",
      taxiInMinutes: "15",
      contingencyMinutes: "0",
    },
  };
}

function sanitizeStoredText(value, maxLength = 60) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, maxLength);
}

function sanitizeStoredTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value || "")) ? String(value) : "";
}

function sanitizeStoredNumber(value, min, max, options = {}) {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(value);
  const step = options.step || 1;
  if (!Number.isInteger(number) || number < min || number > max || number % step !== 0) return "";
  return String(number);
}

function sanitizeStoredDuration(value, type) {
  const source = value && typeof value === "object" ? value : {};
  const isMaximumFdp = type === "maximumFdp";
  const maxHours = isMaximumFdp ? 14 : 2;
  const minHours = isMaximumFdp ? 9 : 0;
  const minuteStep = isMaximumFdp ? 5 : 1;
  const hours = sanitizeStoredNumber(source.hours, minHours, maxHours);
  let minutes = sanitizeStoredNumber(source.minutes, 0, 59, { step: minuteStep });

  if (hours === String(maxHours) && minutes !== "0") minutes = "0";
  return { hours, minutes };
}

function sanitizeStoredCrewLimits(value) {
  const source = Array.isArray(value) ? value : [];
  const result = [];
  const usedIds = new Set();

  ["flight", "cabin"].forEach((category) => {
    const categoryRecords = source.filter((candidate) => candidate?.category === category);
    const baselineRecord = categoryRecords.find((candidate) => candidate.id === category || candidate.baseline === true) || categoryRecords[0];
    if (!baselineRecord) return;

    result.push({
      id: category,
      category,
      baseline: true,
      displayNumber: category === "flight" ? 1 : 0,
      name: category === "flight" ? sanitizeStoredText(baselineRecord.name, 40) : "",
      dutyDate: window.OpsDeckLtot.isIsoDate(baselineRecord.dutyDate) ? baselineRecord.dutyDate : "",
      dutyStart: sanitizeStoredTime(baselineRecord.dutyStart),
      maximumFdp: sanitizeStoredDuration(baselineRecord.maximumFdp, "maximumFdp"),
      discretion: sanitizeStoredDuration(baselineRecord.discretion, "discretion"),
      selectedFdpReferenceKey: sanitizeStoredText(baselineRecord.selectedFdpReferenceKey, 160) || null,
    });
    usedIds.add(category);
    const usedNumbers = new Set(category === "flight" ? [1] : []);
    let nextNumber = category === "flight" ? 2 : 1;

    categoryRecords
      .filter((candidate) => candidate !== baselineRecord && candidate.id !== category && candidate.baseline !== true)
      .forEach((candidate) => {
        let id = String(candidate.id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
        if (!id || usedIds.has(id) || id === "flight" || id === "cabin") id = `${category}-${createId()}`;
        usedIds.add(id);
        let displayNumber = Number(candidate.displayNumber);
        if (!Number.isSafeInteger(displayNumber) || displayNumber < (category === "flight" ? 2 : 1) || usedNumbers.has(displayNumber)) {
          while (usedNumbers.has(nextNumber)) nextNumber += 1;
          displayNumber = nextNumber;
        }
        usedNumbers.add(displayNumber);
        nextNumber = Math.max(nextNumber, displayNumber + 1);
        result.push({
          id,
          category,
          baseline: false,
          displayNumber,
          name: sanitizeStoredText(candidate.name, 40),
          dutyDate: window.OpsDeckLtot.isIsoDate(candidate.dutyDate) ? candidate.dutyDate : "",
          dutyStart: sanitizeStoredTime(candidate.dutyStart),
          maximumFdp: sanitizeStoredDuration(candidate.maximumFdp, "maximumFdp"),
          discretion: sanitizeStoredDuration(candidate.discretion, "discretion"),
          selectedFdpReferenceKey: sanitizeStoredText(candidate.selectedFdpReferenceKey, 160) || null,
        });
      });
  });

  if (!result.some((record) => record.category === "flight")) {
    result.unshift(createDefaultCrewLimitRecord("flight"));
  }
  return result;
}

function sanitizeCalculatorState(value) {
  const fallback = createDefaultCalculatorState();
  if (!value || typeof value !== "object") return fallback;

  const sourceTiming = value.sectorTiming && typeof value.sectorTiming === "object"
    ? value.sectorTiming
    : {};
  const flightTimeSource = sourceTiming.flightTime && typeof sourceTiming.flightTime === "object"
    ? sourceTiming.flightTime
    : {};
  let flightHours = sanitizeStoredNumber(flightTimeSource.hours, 0, 8);
  let flightMinutes = sanitizeStoredNumber(flightTimeSource.minutes, flightHours === "0" ? 1 : 0, 59);
  if (flightHours === "8" && flightMinutes !== "0") flightMinutes = "0";
  if (!flightHours) flightMinutes = "";

  const crewLimits = sanitizeStoredCrewLimits(value.crewLimits);
  const flight = crewLimits.find((record) => record.id === "flight");
  if (Number(value.schemaVersion || 0) < 5) {
    const referenceMinutes = flight.dutyStart ? durationStringToMinutes(flight.dutyStart) : null;
    crewLimits.forEach((record) => {
      if (record.dutyDate) return;
      record.dutyDate = window.OpsDeckLtot.migrateReportDate(
        value.anchorDate,
        record.dutyStart ? durationStringToMinutes(record.dutyStart) : null,
        referenceMinutes
      );
    });
  }
  const counters = {};
  ["flight", "cabin"].forEach((category) => {
    const minimum = Math.max(category === "flight" ? 1 : 0, ...crewLimits.filter((record) => record.category === category).map((record) => record.displayNumber)) + 1;
    const saved = Number(value.nextCrewNumbers?.[category]);
    counters[category] = Number.isSafeInteger(saved) ? Math.max(saved, minimum) : minimum;
  });
  // Earlier saves did not retain a name for the original Flight crew entry.
  if (Number(value.schemaVersion || 0) < 4 && crewLimits.some((record) => record.category === "flight" && !record.baseline)) {
    const flight = crewLimits.find((record) => record.id === "flight");
    if (!flight.name) flight.name = DEFAULT_FLIGHT_CREW_NAME;
  }

  return {
    schemaVersion: CALCULATOR_SCHEMA_VERSION,
    anchorDate: window.OpsDeckLtot.isIsoDate(flight.dutyDate) ? flight.dutyDate : null,
    nextCrewNumbers: counters,
    dataAge: window.OpsDeckLtot.normaliseDataAge(value.dataAge),
    crewLimits,
    sectorTiming: {
      taxiOutMinutes: sanitizeStoredNumber(sourceTiming.taxiOutMinutes, 0, 59) || "15",
      flightTime: { hours: flightHours, minutes: flightMinutes },
      holdingMinutes: sanitizeStoredNumber(sourceTiming.holdingMinutes, 0, 59) || "15",
      taxiInMinutes: sanitizeStoredNumber(sourceTiming.taxiInMinutes, 0, 59) || "15",
      contingencyMinutes: sanitizeStoredNumber(sourceTiming.contingencyMinutes, 0, 59) || "0",
    },
  };
}

function loadCalculatorEnvelope() {
  try {
    const saved = JSON.parse(deviceStorage.getItem(CALCULATOR_STORAGE_KEY) || "null");
    if (!saved) return { state: createDefaultCalculatorState(), dirty: false, baseUpdatedAt: null };
    if (saved.state) {
      const prepared = prepareCalculatorState(saved.state, saved.baseUpdatedAt);
      return {
        ...prepared,
        dirty: Boolean(saved.dirty) || prepared.expired,
        baseUpdatedAt: saved.baseUpdatedAt || null,
        modifiedAt: saved.modifiedAt || saved.baseUpdatedAt || null,
      };
    }
    const prepared = prepareCalculatorState(saved);
    return { ...prepared, dirty: prepared.expired, baseUpdatedAt: null };
  } catch {
    return { state: createDefaultCalculatorState(), dirty: false, baseUpdatedAt: null };
  }
}

function prepareCalculatorState(value, savedAt) {
  const state = sanitizeCalculatorState(value);
  if (hasSavedCalculatorEntry(state)) state.dataAge = window.OpsDeckLtot.restoreDataAge(state, savedAt);
  const expired = window.OpsDeckLtot.isDataExpired(state.dataAge);
  return { state: expired ? createDefaultCalculatorState() : state, expired };
}

function isIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T12:00:00`).getTime());
}

function formatDate(iso, options) {
  return new Intl.DateTimeFormat("en-GB", options).format(new Date(`${iso}T12:00:00`));
}

function shiftDate(iso, days) {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function pluralize(count, singular, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

function formatDepartureTime(time) {
  return time ? `${time}Z` : "Time not set";
}

function twoDigits(value) {
  return String(value).padStart(2, "0");
}

function formatZuluTime(totalMinutes) {
  return window.OpsDeckLtot.formatZuluTime(totalMinutes);
}

function populateSelect(select, start, end, selectedValue, options = {}) {
  select.innerHTML = "";
  const step = options.step || 1;

  if (options.includeBlank) {
    const blankOption = document.createElement("option");
    blankOption.value = "";
    blankOption.textContent = "--";
    blankOption.selected = selectedValue === "";
    select.append(blankOption);
  }

  for (let value = start; value <= end; value += step) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = twoDigits(value);
    option.selected = String(value) === String(selectedValue);
    select.append(option);
  }
}

function updateMinuteOptions(control) {
  if (control.minuteOnly) return;
  const minuteStep = control.minuteStep || 1;

  if (control.blankDefault && control.hours.value === "") {
    populateSelect(control.minutes, 0, 59, "", { includeBlank: true, step: minuteStep });
    updateDurationIncompleteState(control);
    return;
  }

  const currentMinute = Number(control.minutes.value || control.defaultMinutes || 0);
  const selectedHour = Number(control.hours.value || 0);
  const minMinute = selectedHour === 0 ? (control.minMinutesWhenZero || 0) : 0;
  const maxMinute = selectedHour === control.maxHours && control.maxMinutesAtMaxHour !== undefined
    ? control.maxMinutesAtMaxHour
    : 59;
  const isForcedMaximumMinute = selectedHour === control.maxHours && control.maxMinutesAtMaxHour !== undefined;

  if (control.blankDefault && control.minutes.value === "" && !isForcedMaximumMinute) {
    populateSelect(control.minutes, minMinute, maxMinute, "", { includeBlank: true, step: minuteStep });
    updateDurationIncompleteState(control);
    return;
  }

  const steppedMinute = Math.round(currentMinute / minuteStep) * minuteStep;
  const nextMinute = Math.min(maxMinute, Math.max(minMinute, steppedMinute));

  populateSelect(control.minutes, minMinute, maxMinute, nextMinute, { step: minuteStep });
  updateDurationIncompleteState(control);
}

function updateDurationIncompleteState(control) {
  if (control.minuteOnly) return;
  const isIncomplete = Boolean(control.blankDefault && control.hours.value !== "" && control.minutes.value === "");
  control.minutes.classList.toggle("is-incomplete", isIncomplete);
  control.minutes.setAttribute("aria-invalid", String(isIncomplete));
  control.hours.closest(".duration-control")?.classList.toggle("has-incomplete-minutes", isIncomplete);
}

function setupDurationControl(control) {
  if (control.minuteOnly) {
    populateSelect(control.minutes, 0, 59, control.defaultMinutes);
    control.minutes.addEventListener("change", calculateFtl);
    return;
  }

  populateSelect(control.hours, control.minHours || 0, control.maxHours, control.defaultHours, { includeBlank: Boolean(control.blankDefault) });
  updateMinuteOptions(control);
  if (!control.blankDefault) control.minutes.value = String(control.defaultMinutes);
  updateMinuteOptions(control);
  control.hours.addEventListener("change", () => {
    updateMinuteOptions(control);
    calculateFtl();
  });
  control.minutes.addEventListener("change", () => {
    if (control.blankDefault && control.minutes.value !== "" && control.hours.value === "" && !control.minHours) {
      control.hours.value = "0";
      updateMinuteOptions(control);
    }

    updateDurationIncompleteState(control);
    calculateFtl();
  });
}

function crewCategoryLabel(category) {
  return category === "cabin" ? "Cabin crew" : "Flight crew";
}

function isSharedCrewLimitMode() {
  return crewLimitRecords.length === 1 && crewLimitRecords[0]?.id === "flight";
}

function crewLimitName(control) {
  return sanitizeStoredText(control?.nameInput?.value ?? control?.name, 40);
}

function crewLimitIsNamed(control) {
  return Boolean(control && (control.baseline === false || (
    control.category === "flight" && crewLimitRecords.some((record) => record.category === "flight" && record.baseline === false)
  )));
}

function crewLimitRoleLabel(control) {
  if (!control) return "Crew";
  if (isSharedCrewLimitMode() && control.id === "flight") return "All crew";
  const group = crewLimitRecords.filter((record) => record.category === control.category);
  if (!group.some((record) => record.baseline === false)) return crewCategoryLabel(control.category);
  if (control.category === "cabin" && control.baseline !== false) return "Cabin crew group";
  return `${crewCategoryLabel(control.category)} ${control.displayNumber}`;
}

function crewLimitDisplayLabel(control) {
  const role = crewLimitRoleLabel(control);
  const name = crewLimitIsNamed(control) ? crewLimitName(control) : "";
  return name ? `${role}: ${name}` : role;
}

function crewLimitTargetLabel(control) {
  return crewLimitDisplayLabel(control);
}

function crewLimitStatusLabel(control) {
  if (isSharedCrewLimitMode() && control?.id === "flight") return "Crew limit";
  return `${crewLimitDisplayLabel(control)} limit`;
}

function createCrewDurationControl(hours, minutes, type, savedValue) {
  const isMaximumFdp = type === "maximumFdp";
  return {
    hours,
    minutes,
    minHours: isMaximumFdp ? 9 : 0,
    maxHours: isMaximumFdp ? 14 : 2,
    maxMinutesAtMaxHour: 0,
    minuteStep: isMaximumFdp ? 5 : 1,
    defaultHours: savedValue?.hours ?? "",
    defaultMinutes: savedValue?.minutes ?? "",
    blankDefault: true,
  };
}

function createCrewLimitCard(record) {
  const card = elements.crewLimitTemplate.content.firstElementChild.cloneNode(true);
  const title = crewCategoryLabel(record.category);
  const isIndividual = record.baseline === false;
  const isNamed = crewLimitIsNamed(record);
  const identity = card.querySelector(".crew-limit-identity");
  const nameInput = card.querySelector(".crew-limit-name");
  const removeButton = card.querySelector(".crew-limit-remove");
  const dutyStart = card.querySelector(".crew-limit-duty-start");
  const dutyDate = card.querySelector(".crew-limit-duty-date");
  const dutyStartShell = card.querySelector(".time-input-shell");
  const maxFdp = createCrewDurationControl(
    card.querySelector(".crew-limit-max-hours"),
    card.querySelector(".crew-limit-max-minutes"),
    "maximumFdp",
    record.maximumFdp
  );
  const discretion = createCrewDurationControl(
    card.querySelector(".crew-limit-discretion-hours"),
    card.querySelector(".crew-limit-discretion-minutes"),
    "discretion",
    record.discretion
  );
  const lookupButton = card.querySelector(".fdp-lookup-button");
  const control = {
    id: record.id,
    category: record.category,
    baseline: !isIndividual,
    displayNumber: record.displayNumber,
    name: record.name || "",
    nameInput,
    removeButton,
    label: title,
    card,
    dutyStart,
    dutyDate,
    dutyStartShell,
    maxFdp,
    discretion,
    maxAllowableFdp: card.querySelector(".crew-limit-allowable"),
    selectedFdpReferenceKey: record.selectedFdpReferenceKey || null,
    lookupButton,
  };

  card.dataset.crewLimitId = record.id;
  card.classList.toggle("is-individual", isIndividual);
  identity.classList.toggle("hidden", !isNamed);
  identity.classList.toggle("is-baseline", !isIndividual);
  removeButton.classList.toggle("hidden", !isIndividual);
  nameInput.value = record.name || "";
  dutyStart.value = record.dutyStart || "";
  dutyDate.value = record.dutyDate || "";
  dutyStart.setAttribute("aria-label", `${title} duty start time Zulu`);

  maxFdp.hours.setAttribute("aria-label", `${title} Maximum FDP hours`);
  maxFdp.minutes.setAttribute("aria-label", `${title} Maximum FDP minutes`);
  discretion.hours.setAttribute("aria-label", `${title} Commander's discretion hours`);
  discretion.minutes.setAttribute("aria-label", `${title} Commander's discretion minutes`);
  setupDurationControl(maxFdp);
  setupDurationControl(discretion);
  setDurationControl(maxFdp, record.maximumFdp?.hours ?? "", record.maximumFdp?.minutes ?? "");
  setDurationControl(discretion, record.discretion?.hours ?? "", record.discretion?.minutes ?? "");
  updateDurationIncompleteState(maxFdp);
  updateDurationIncompleteState(discretion);
  dutyStartShell.classList.toggle("is-empty", !dutyStart.value);

  const handleCrewChange = (event) => {
    dutyStartShell.classList.toggle("is-empty", !dutyStart.value);
    if (record.id === "flight" && event.currentTarget === dutyDate) {
      ftlAnchorDate = window.OpsDeckLtot.isIsoDate(dutyDate.value) ? dutyDate.value : null;
    }
    updateCrewLimitAccessibleLabels(control);
    updateFdpTargetBanner();
    calculateFtl();
  };
  if (isNamed) {
    nameInput.addEventListener("input", handleCrewChange);
    nameInput.addEventListener("change", handleCrewChange);
  }
  if (isIndividual) {
    removeButton.addEventListener("click", () => removeIndividualCrewLimit(record.id));
  }
  dutyStart.addEventListener("input", handleCrewChange);
  dutyStart.addEventListener("change", handleCrewChange);
  dutyDate.addEventListener("input", handleCrewChange);
  dutyDate.addEventListener("change", handleCrewChange);
  lookupButton.addEventListener("click", () => openFdpReferenceFor(record.id));
  ftlCrewControls[record.id] = control;
  updateCrewLimitAccessibleLabels(control);
  return card;
}

function updateCrewLimitAccessibleLabels(control) {
  const label = crewLimitDisplayLabel(control);
  const role = crewLimitRoleLabel(control);
  control.card.querySelector(".crew-limit-heading").textContent = role;
  control.dutyDate.setAttribute("aria-label", `${label} report date Zulu`);
  control.nameInput.placeholder = role;
  control.nameInput.setAttribute("aria-label", `${role} name or identifier (optional)`);
  control.removeButton.setAttribute("aria-label", `Remove ${label} limit`);
  control.removeButton.title = `Remove ${label} limit`;
  control.card.setAttribute("aria-label", `${label} FDP limit`);
  control.dutyStart.setAttribute("aria-label", `${label} duty start time Zulu`);
  control.maxFdp.hours.setAttribute("aria-label", `${label} Maximum FDP hours`);
  control.maxFdp.minutes.setAttribute("aria-label", `${label} Maximum FDP minutes`);
  control.discretion.hours.setAttribute("aria-label", `${label} Commander's discretion hours`);
  control.discretion.minutes.setAttribute("aria-label", `${label} Commander's discretion minutes`);
  control.lookupButton.setAttribute("aria-label", `Open FDP table for ${label}`);
  control.lookupButton.title = `Open FDP table for ${label}`;
}

function renderCrewLimitRecords(records) {
  Object.keys(ftlCrewControls).forEach((key) => delete ftlCrewControls[key]);
  elements.flightCrewLimits.replaceChildren();
  elements.cabinCrewLimits.replaceChildren();
  crewLimitRecords = sanitizeStoredCrewLimits(records);
  ["flight", "cabin"].forEach((category) => {
    nextCrewNumbers[category] = Math.max(nextCrewNumbers[category], ...crewLimitRecords.filter((record) => record.category === category).map((record) => record.displayNumber + 1));
  });

  ["flight", "cabin"].forEach((category) => {
    const container = category === "flight" ? elements.flightCrewLimits : elements.cabinCrewLimits;
    crewLimitRecords
      .filter((record) => record.category === category)
      .forEach((record) => container.append(createCrewLimitCard(record)));
  });

  cabinCrewEnabled = crewLimitRecords.some((record) => record.category === "cabin");
  if (!ftlCrewControls[activeFdpTargetId]) {
    activeFdpTargetId = ftlCrewControls[activeFtlCrew] ? activeFtlCrew : "flight";
  }
  updateFdpTargetBanner();
  renderFtlCrewMode();
}

function crewLimitHasOperationalData(control) {
  return Boolean(
    control.dutyStart.value ||
    hasDurationValue(control.maxFdp) ||
    hasPartialDurationValue(control.maxFdp) ||
    hasDurationValue(control.discretion) ||
    hasPartialDurationValue(control.discretion)
  );
}

function crewLimitHasData(control) {
  return Boolean(crewLimitName(control) || crewLimitHasOperationalData(control));
}

function durationStringToParts(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return { hours, minutes };
}

function durationStringToMinutes(value) {
  const { hours, minutes } = durationStringToParts(value);
  return (hours * 60) + minutes;
}

function currentMaximumFdpTableValue(crewId = activeFdpTargetId) {
  const control = ftlCrewControls[crewId]?.maxFdp;
  if (!control) return "";
  if (!hasDurationValue(control)) return "";
  const hours = String(Number(control.hours.value)).padStart(2, "0");
  const minutes = String(Number(control.minutes.value)).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function updateFdpReferenceSelection() {
  const selectedValue = currentMaximumFdpTableValue();
  const selectedKey = ftlCrewControls[activeFdpTargetId]?.selectedFdpReferenceKey || null;
  [elements.fdpTableTwoContainer, elements.fdpTableThreeContainer].forEach((container) => {
    if (!container) return;
    container.querySelectorAll(".fdp-table-button").forEach((button) => {
      const isSelected = button.dataset.key === selectedKey && button.dataset.value === selectedValue;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  });
}

function updateFdpTargetBanner() {
  if (!elements.fdpTargetSelect) return;
  const shared = crewLimitRecords.length === 1;
  const options = crewLimitRecords.map((record) => {
    const option = document.createElement("option");
    option.value = record.id;
    option.textContent = crewLimitTargetLabel(ftlCrewControls[record.id]);
    return option;
  });
  [elements.fdpTargetSelect, ...document.querySelectorAll(".fdp-table-target-select")].forEach((select) => {
    select.replaceChildren(...options.map((option) => option.cloneNode(true)));
    select.value = activeFdpTargetId;
    select.disabled = shared;
    select.classList.toggle("hidden", shared);
  });
  document.querySelectorAll(".fdp-target-value").forEach((value) => {
    value.textContent = crewLimitTargetLabel(ftlCrewControls[activeFdpTargetId]);
    value.classList.toggle("hidden", !shared);
  });
}

function setFdpReferenceTarget(crewId, preservePosition = false) {
  const control = ftlCrewControls[crewId];
  if (!control) return;
  const previousTop = preservePosition ? elements.fdpTargetBanner.getBoundingClientRect().top : null;
  activeFdpTargetId = crewId;
  activeFtlCrew = control.category;
  renderFtlCrewMode();
  updateFdpTargetBanner();
  updateFdpReferenceSelection();
  window.clearTimeout(fdpReferenceStatusTimer);
  elements.fdpReferenceMessage.textContent = "";
  elements.fdpReferenceReturnButton.dataset.crewId = "";
  elements.fdpReferenceStatus.classList.add("hidden");
  if (preservePosition) {
    window.scrollBy({ top: elements.fdpTargetBanner.getBoundingClientRect().top - previousTop, behavior: "instant" });
  }
}

function openFdpReferenceFor(crewId) {
  if (!ftlCrewControls[crewId]) return;
  setFdpReferenceTarget(crewId);
  elements.fdpReferencePanel.open = true;
  window.requestAnimationFrame(() => {
    elements.fdpTargetBanner.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function openFdpWorkflowSection(targetId) {
  const section = document.getElementById(targetId);
  if (!section) return;

  section.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => section.querySelector("h3")?.focus({ preventScroll: true }), 350);
}

function scheduleFdpReferenceDismiss() {
  window.clearTimeout(fdpReferenceStatusTimer);
  fdpReferenceStatusTimer = window.setTimeout(() => {
    if (elements.fdpReferenceStatus.contains(document.activeElement)) return;
    elements.fdpReferenceStatus.classList.add("hidden");
  }, 8000);
}

function showFdpReferenceStatus(message) {
  if (!elements.fdpReferenceStatus) return;

  elements.fdpReferenceMessage.textContent = message;
  elements.fdpReferenceReturnButton.dataset.crewId = activeFdpTargetId;
  elements.fdpReferenceReturnButton.setAttribute("aria-label", `Return to Maximum FDP for ${crewLimitDisplayLabel(ftlCrewControls[activeFdpTargetId])}`);
  elements.fdpReferenceStatus.classList.remove("hidden");
  scheduleFdpReferenceDismiss();
}

function setFtlInputSectionOpen(section, open) {
  elements[`${section}InputsToggle`].setAttribute("aria-expanded", String(open));
  elements[`${section}InputsContent`].classList.toggle("hidden", !open);
}

function returnToFdpInput() {
  const crewId = elements.fdpReferenceReturnButton.dataset.crewId;
  const crew = ftlCrewControls[crewId];
  if (!crew) return;

  setFdpReferenceTarget(crewId);
  setFtlInputSectionOpen("fdp", true);
  window.requestAnimationFrame(() => {
    crew.lookupButton.scrollIntoView({ behavior: ftlScrollBehaviour(), block: "center" });
    crew.lookupButton.focus({ preventScroll: true });
  });
}

function ftlScrollBehaviour() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

function openReportingTimeClarification() {
  elements.ftlClarifications.open = true;
  elements.reportingTimeClarification.scrollIntoView({ behavior: ftlScrollBehaviour(), block: "center" });
  elements.reportingTimeClarification.focus({ preventScroll: true });
}

// A UI reminder only: these inputs cannot establish the briefing or sector-sequence conditions.
function shouldShowReportingTimeReminder(comparison) {
  if (!comparison?.comparisonComplete) return false;
  const flight = comparison.results.find((result) => result.id === "flight");
  if (!flight) return false;
  if (comparison.results.length === 1) return flight.discretionMinutes > 0;
  if (comparison.results.length !== 2) return false;
  const cabin = comparison.results.find((result) => result.id === "cabin");
  if (!cabin || cabin.discretionMinutes <= 0) return false;
  const earlierReportMinutes = flight.dutyStartMinutes - cabin.dutyStartMinutes;
  return earlierReportMinutes > 0 && earlierReportMinutes <= 60;
}

function setMaximumFdpFromReference(value, rowLabel, columnLabel, tableLabel, referenceKey) {
  const targetId = activeFdpTargetId;
  const crew = ftlCrewControls[targetId];
  if (!crew) return;
  const isSelected = referenceKey === crew.selectedFdpReferenceKey && currentMaximumFdpTableValue(targetId) === value;
  if (isSelected) {
    crew.selectedFdpReferenceKey = null;
    setDurationControl(crew.maxFdp, "", "");
    updateDurationIncompleteState(crew.maxFdp);
    calculateFtl();
    if (document.activeElement?.classList?.contains("fdp-table-button")) {
      document.activeElement.blur();
    }

    showFdpReferenceStatus(`${crewLimitStatusLabel(crew)} cleared.`);
    return;
  }

  crew.selectedFdpReferenceKey = referenceKey;
  const { hours, minutes } = durationStringToParts(value);
  setDurationControl(crew.maxFdp, hours, minutes);
  updateDurationIncompleteState(crew.maxFdp);
  calculateFtl();

  showFdpReferenceStatus(
    `${crewLimitStatusLabel(crew)} set to ${formatDurationWithZeroMinutes(durationStringToMinutes(value))} from ${tableLabel}, ${rowLabel}, ${columnLabel}.`
  );
}

function renderFdpReferenceTable(container, rows, columns, firstColumnLabel, tableLabel) {
  if (!container) return;

  const table = document.createElement("table");
  table.className = "fdp-reference-table fdp-value-table";
  const colgroup = document.createElement("colgroup");
  [20, 20, 20, 20, 20].forEach((width) => {
    const col = document.createElement("col");
    col.style.width = `${width}%`;
    colgroup.append(col);
  });
  table.append(colgroup);

  const header = document.createElement("thead");
  const headerRow = document.createElement("tr");
  [firstColumnLabel, ...columns.map((column) => column.label)].forEach((label) => {
    const heading = document.createElement("th");
    heading.scope = "col";
    heading.textContent = label;
    headerRow.append(heading);
  });
  header.append(headerRow);
  table.append(header);

  const body = document.createElement("tbody");
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    const rowHeading = document.createElement("th");
    rowHeading.scope = "row";
    rowHeading.textContent = row.start;
    tr.append(rowHeading);

    columns.forEach((column) => {
      const cell = document.createElement("td");
      const referenceKey = `${tableLabel}-${row.start}-${column.key}`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fdp-table-button";
      button.textContent = row[column.key];
      button.dataset.value = row[column.key];
      button.dataset.key = referenceKey;
      button.setAttribute(
        "aria-label",
        `Set Maximum FDP to ${row[column.key]} from ${tableLabel}, ${row.start}, ${column.label}`
      );
      button.addEventListener("click", (event) => {
        setMaximumFdpFromReference(row[column.key], row.start, column.label, tableLabel, referenceKey);
        if (event.detail > 0) button.blur();
      });
      cell.append(button);
      tr.append(cell);
    });

    body.append(tr);
  });
  table.append(body);

  const toolbar = document.createElement("div");
  toolbar.className = "fdp-table-toolbar";
  const target = document.createElement("div");
  target.className = "fdp-table-target";
  const caption = document.createElement("span");
  caption.textContent = "Maximum FDP for";
  const select = document.createElement("select");
  select.className = "fdp-table-target-select";
  select.setAttribute("aria-label", `${tableLabel} Maximum FDP for`);
  select.addEventListener("change", () => setFdpReferenceTarget(select.value, true));
  const targetValue = document.createElement("strong");
  targetValue.className = "fdp-target-value hidden";
  target.append(caption, targetValue, select);
  const headingsViewport = document.createElement("div");
  headingsViewport.className = "fdp-column-viewport";
  headingsViewport.setAttribute("aria-hidden", "true");
  const headings = document.createElement("div");
  headings.className = "fdp-column-headings";
  [firstColumnLabel, ...columns.map((column) => column.label)].forEach((label) => {
    const heading = document.createElement("span");
    heading.textContent = label;
    if (label === "Start of FDP") {
      const timeBasis = document.createElement("small");
      timeBasis.textContent = "Local/reference";
      heading.append(timeBasis);
    }
    headings.append(heading);
  });
  headingsViewport.append(headings);
  toolbar.append(target, headingsViewport);
  const scroll = document.createElement("div");
  scroll.className = "fdp-table-scroll";
  scroll.append(table);
  // The real table keeps its accessible headings; the pinned copy follows horizontal scrolling.
  scroll.addEventListener("scroll", () => { headingsViewport.scrollLeft = scroll.scrollLeft; }, { passive: true });
  container.classList.remove("fdp-table-scroll");
  container.classList.add("fdp-selection-table");
  container.replaceChildren(toolbar, scroll);
}

function renderFdpReferenceTables() {
  renderFdpReferenceTable(
    elements.fdpTableTwoContainer,
    FDP_TABLE_TWO_ROWS,
    FDP_TABLE_TWO_COLUMNS,
    "Start of FDP",
    "Table 2"
  );
  renderFdpReferenceTable(
    elements.fdpTableThreeContainer,
    FDP_TABLE_THREE_ROWS,
    FDP_TABLE_THREE_COLUMNS,
    "Unknown state",
    "Table 3"
  );
  updateFdpReferenceSelection();
  updateFdpTargetBanner();
}

function setDurationControl(control, hours, minutes) {
  if (control.minuteOnly) {
    control.minutes.value = String(minutes);
    return;
  }

  if (control.blankDefault && hours === "") {
    control.hours.value = "";
    updateMinuteOptions(control);
    return;
  }

  control.hours.value = String(hours);
  updateMinuteOptions(control);
  control.minutes.value = String(minutes);
}

function hasDurationValue(control) {
  if (control.minuteOnly) return control.minutes.value !== "";
  return control.hours.value !== "" && control.minutes.value !== "";
}

function hasPartialDurationValue(control) {
  if (control.minuteOnly) return false;
  return (control.hours.value !== "" && control.minutes.value === "") ||
    (control.hours.value === "" && control.minutes.value !== "");
}

function getDurationMinutes(control) {
  if (!hasDurationValue(control)) return 0;
  if (control.minuteOnly) return Number(control.minutes.value);
  return (Number(control.hours.value) * 60) + Number(control.minutes.value);
}

function serializeCalculatorState() {
  const crewLimits = crewLimitRecords.map((record) => {
    const control = ftlCrewControls[record.id];
    if (!control) return record;
    return {
      id: record.id,
      category: record.category,
      baseline: record.baseline !== false,
      displayNumber: record.displayNumber,
      name: crewLimitName(control),
      dutyDate: control.dutyDate.value || "",
      dutyStart: control.dutyStart.value || "",
      maximumFdp: {
        hours: control.maxFdp.hours.value,
        minutes: control.maxFdp.minutes.value,
      },
      discretion: {
        hours: control.discretion.hours.value,
        minutes: control.discretion.minutes.value,
      },
      selectedFdpReferenceKey: control.selectedFdpReferenceKey,
    };
  });

  return sanitizeCalculatorState({
    schemaVersion: CALCULATOR_SCHEMA_VERSION,
    anchorDate: ftlAnchorDate,
    nextCrewNumbers,
    dataAge: calculatorDataAge,
    crewLimits,
    sectorTiming: {
      taxiOutMinutes: ftlDurationControls.taxiOut.minutes.value,
      flightTime: {
        hours: ftlDurationControls.flightTime.hours.value,
        minutes: ftlDurationControls.flightTime.minutes.value,
      },
      holdingMinutes: ftlDurationControls.holding.minutes.value,
      taxiInMinutes: ftlDurationControls.taxiIn.minutes.value,
      contingencyMinutes: ftlDurationControls.contingency.minutes.value,
    },
  });
}

function saveCalculatorEnvelope() {
  if (!calculatorInitialised || (!deviceStorage.owner && !calculatorLocalDirty)) return false;
  return deviceStorage.setItem(CALCULATOR_STORAGE_KEY, JSON.stringify({
    state: serializeCalculatorState(),
    dirty: calculatorLocalDirty,
    baseUpdatedAt: calculatorLocalBaseUpdatedAt,
    modifiedAt: calculatorLocalModifiedAt,
  }));
}

function queueCalculatorSave() {
  if (!calculatorInitialised) return;
  if (!calculatorDataAge.firstEntryAt && hasCalculatorEntry()) {
    calculatorDataAge = window.OpsDeckLtot.beginDataAge(calculatorDataAge);
  }
  if (hasCalculatorEntry()) document.querySelector("#ftlExpiryNotice").classList.add("hidden");
  updateCalculatorAgeWarning();
  calculatorChangeRevision += 1;
  calculatorLocalModifiedAt = new Date().toISOString();
  calculatorLocalDirty = true;
  if (calculatorCloudLoaded) calculatorLocalBaseUpdatedAt = calculatorCloudUpdatedAt;
  saveCalculatorEnvelope();

  if (!navigator.onLine || !supabaseClient || !currentUser || !calculatorCloudLoaded) return;
  if (calculatorSaveInFlight) return;
  window.clearTimeout(calculatorSaveTimer);
  calculatorSaveTimer = window.setTimeout(() => {
    saveCloudCalculatorState();
  }, 500);
}

function scheduleCalculatorRetry() {
  if (!calculatorLocalDirty || !navigator.onLine || !currentUser || !calculatorCloudLoaded) return;
  const delays = [2000, 5000, 15000, 30000];
  const delay = delays[Math.min(calculatorRetryAttempt, delays.length - 1)];
  calculatorRetryAttempt += 1;
  window.clearTimeout(calculatorRetryTimer);
  setSyncStatus("Calculator changes not yet synced · retrying automatically", false, true);
  calculatorRetryTimer = window.setTimeout(() => saveCloudCalculatorState(), delay);
}

function applySectorTimingState(sectorTiming) {
  const timing = sanitizeCalculatorState({ crewLimits: crewLimitRecords, sectorTiming }).sectorTiming;
  setDurationControl(ftlDurationControls.taxiOut, 0, timing.taxiOutMinutes);
  setDurationControl(ftlDurationControls.flightTime, timing.flightTime.hours, timing.flightTime.minutes);
  setDurationControl(ftlDurationControls.holding, 0, timing.holdingMinutes);
  setDurationControl(ftlDurationControls.taxiIn, 0, timing.taxiInMinutes);
  setDurationControl(ftlDurationControls.contingency, 0, timing.contingencyMinutes);
  updateDurationIncompleteState(ftlDurationControls.flightTime);
}

function applyCalculatorState(value, savedAt) {
  const { state, expired } = prepareCalculatorState(value, savedAt);
  calculatorDataAge = state.dataAge;
  ftlAnchorDate = state.anchorDate;
  nextCrewNumbers = state.nextCrewNumbers;
  applySectorTimingState(state.sectorTiming);
  renderCrewLimitRecords(state.crewLimits);
  if (!cabinCrewEnabled && activeFtlCrew === "cabin") activeFtlCrew = "flight";
  renderFtlCrewMode();
  calculateFtl(false);
  document.querySelector("#ftlExpiryNotice").classList.toggle("hidden", !expired);
  return expired;
}

function hasDutyStartValue(crewKey) {
  return ftlCrewControls[crewKey].dutyStart.value !== "";
}

function updateDutyStartEmptyState(crewKey) {
  const crew = ftlCrewControls[crewKey];
  crew.dutyStartShell.classList.toggle("is-empty", crew.dutyStart.value === "");
}

function getDutyStartMinutes(crewKey) {
  const [hours, minutes] = ftlCrewControls[crewKey].dutyStart.value.split(":").map(Number);
  return (hours * 60) + minutes;
}

function formatDurationFromMinutes(totalMinutes) {
  const absoluteMinutes = Math.abs(Math.round(totalMinutes));
  const hours = Math.floor(absoluteMinutes / 60);
  const minutes = absoluteMinutes % 60;

  if (hours === 0) return `${minutes} ${pluralize(minutes, "min")}`;
  if (minutes === 0) return `${hours} ${pluralize(hours, "hr")}`;
  return `${hours} ${pluralize(hours, "hr")} ${minutes} ${pluralize(minutes, "min")}`;
}

function formatOptionalDuration(control) {
  if (!hasDurationValue(control)) return "--";
  return formatDurationWithZeroMinutes(getDurationMinutes(control));
}

function formatOptionalMinuteDuration(control) {
  if (!hasDurationValue(control)) return "--";
  return formatDurationFromMinutes(getDurationMinutes(control));
}

function formatDurationWithZeroMinutes(totalMinutes) {
  const absoluteMinutes = Math.abs(Math.round(totalMinutes));
  const hours = Math.floor(absoluteMinutes / 60);
  const minutes = absoluteMinutes % 60;
  return `${hours} hr ${minutes} min`;
}

function formatContingencyIncluded(totalMinutes) {
  const minutes = Math.abs(Math.round(totalMinutes));
  return `${minutes} ${pluralize(minutes, "minute")} contingency included`;
}

function formatCommanderDiscretion(totalMinutes) {
  return `${formatDurationWithZeroMinutes(totalMinutes)} Commander's discretion included`;
}

function ftlResultDate(targetMinutes, includeWeekday = true) {
  const date = window.OpsDeckLtot.dateForMinutes(ftlAnchorDate, targetMinutes);
  return date ? (includeWeekday ? FTL_DATE_FORMATTER : FTL_SHORT_DATE_FORMATTER).format(new Date(`${date}T00:00:00Z`)) : "";
}

function updateCountdownElement(element, targetMinutes) {
  const card = element.closest(".ftl-result-card");
  const status = window.OpsDeckLtot.countdownPresentation(ftlAnchorDate, targetMinutes);
  const isPast = status.state === "overdue" || status.state === "expired";
  const isClose = status.state === "warning";
  element.textContent = status.text;
  element.classList.toggle("status-error", isPast);
  element.classList.toggle("status-warning", isClose);
  element.classList.toggle("status-success", status.state === "normal");
  card?.classList.toggle("is-warning", isClose);
  card?.classList.toggle("is-overdue", isPast);
  card?.classList.toggle("is-pending", status.state === "incomplete");
  const date = card?.querySelector(".result-date");
  if (date) {
    date.textContent = ftlResultDate(targetMinutes);
    date.classList.toggle("hidden", !date.textContent);
  }
}

function updateFtlCountdown() {
  if (expireCalculatorInputs()) return;
  updateCalculatorAgeWarning();
  updateCountdownElement(elements.latestOnChocksCountdown, ftlLatestOnChocksMinutes);
  updateCountdownElement(elements.latestPushbackCountdown, ftlLatestPushbackMinutes);
  updateCountdownElement(elements.latestTakeoffCountdown, ftlLatestTakeoffMinutes);
  elements.ftlView.classList.toggle("is-fdp-only", ftlLatestPushbackMinutes === null && ftlLatestTakeoffMinutes === null);
  updateMobileFtlResults();
}

function hasCalculatorEntry() {
  return hasSavedCalculatorEntry(serializeCalculatorState());
}

function hasSavedCalculatorEntry(state) {
  return state.crewLimits.some((crew) => crew.dutyStart || crew.name || crew.maximumFdp.hours !== "" ||
    crew.discretion.hours !== "" || crew.dutyDate && crew.dutyDate !== window.OpsDeckLtot.utcTodayIso()) ||
    state.sectorTiming.flightTime.hours !== "" ||
    ["taxiOutMinutes", "holdingMinutes", "taxiInMinutes"].some((key) => state.sectorTiming[key] !== "15") ||
    state.sectorTiming.contingencyMinutes !== "0";
}

function expireCalculatorInputs() {
  if (!calculatorInitialised || !window.OpsDeckLtot.isDataExpired(calculatorDataAge)) return false;
  applyCalculatorState(createDefaultCalculatorState());
  document.querySelector("#ftlExpiryNotice").classList.remove("hidden");
  queueCalculatorSave();
  return true;
}

function updateCalculatorAgeWarning() {
  const notice = document.querySelector("#ftlDataAgeWarning");
  notice.classList.toggle("hidden", !window.OpsDeckLtot.showDataAgeWarning(calculatorDataAge));
}

function updateMobileFtlResults() {
  if (!elements.ftlMobileResultStrip) return;

  const hasResult = ftlLatestOnChocksMinutes !== null;
  const summaries = [
    [elements.ftlMobilePushback, elements.latestPushback, ftlLatestPushbackMinutes],
    [elements.ftlMobileTakeoff, elements.latestTakeoff, ftlLatestTakeoffMinutes],
    [elements.ftlMobileOnChocks, elements.latestOnChocks, ftlLatestOnChocksMinutes],
  ];
  summaries.forEach(([element, source, minutes]) => {
    const status = window.OpsDeckLtot.countdownPresentation(ftlAnchorDate, minutes);
    element.textContent = status.state === "expired" ? "--:--Z" : source.textContent;
    element.parentElement.dataset.state = status.state;
    element.parentElement.querySelector(".mobile-result-date").textContent = ftlResultDate(minutes, false);
    element.parentElement.querySelector(".mobile-result-status").textContent = status.shortText;
  });
  elements.ftlMobileResultStrip.classList.toggle("hidden", !hasResult);
  elements.ftlMobileResultStrip.setAttribute(
    "aria-label",
    hasResult
      ? `View calculated latest times. ${elements.ftlMobileResultStrip.innerText.replace(/\n/g, ", ")}`
      : "View calculated latest times"
  );
}

function hasCompleteLtotResult() {
  return ftlLatestOnChocksMinutes !== null &&
    ftlLatestPushbackMinutes !== null &&
    ftlLatestTakeoffMinutes !== null;
}

function setLtotTelegramStatus(message = "", isError = false, isSuccess = false) {
  elements.ftlTelegramStatus.textContent = message;
  elements.ftlTelegramStatus.classList.toggle("hidden", !message);
  elements.ftlTelegramStatus.classList.toggle("status-error", isError);
  elements.ftlTelegramStatus.classList.toggle("status-success", isSuccess);
}

function updateLtotTelegramButton() {
  if (!elements.sendLtotTelegramButton) return;

  const showButton = telegramLtotSupported;
  const hasResult = hasCompleteLtotResult();
  elements.sendLtotTelegramButton.classList.toggle("hidden", !showButton);

  if (!showButton) {
    elements.sendLtotTelegramButton.disabled = true;
    return;
  }

  elements.sendLtotTelegramButton.disabled = isOfflineReadOnly || !telegramLinked || !hasResult;
  elements.sendLtotTelegramButton.title = !telegramLinked
    ? "Link Telegram in Settings first"
    : !hasResult
      ? "Enter final sector timing before sending LTOT"
      : "";
}

function buildLtotTelegramSummary() {
  if (!hasCompleteLtotResult() || !currentCrewComparison?.controllingIds?.length) return null;

  const controllingControls = currentCrewComparison.controllingIds
    .map((id) => ftlCrewControls[id])
    .filter(Boolean);
  const includeCrewLabels = controllingControls.length > 1;
  const formatCrewValue = (crew, value) => includeCrewLabels
    ? `${crewLimitDisplayLabel(crew)} ${value}`
    : value;
  const limitingCrew = controllingControls.length === 1
    ? crewLimitDisplayLabel(controllingControls[0])
    : `Joint: ${controllingControls.map(crewLimitDisplayLabel).join("; ")}`;

  return {
    latest_pushback: elements.latestPushback.textContent,
    latest_takeoff: elements.latestTakeoff.textContent,
    latest_on_chocks: elements.latestOnChocks.textContent,
    limiting_crew: limitingCrew,
    duty_start: controllingControls.map((crew) => formatCrewValue(crew, `${crew.dutyStart.value}Z`)).join("; "),
    maximum_fdp: controllingControls.map((crew) => formatCrewValue(crew, formatOptionalDuration(crew.maxFdp))).join("; "),
    commander_discretion: controllingControls.map((crew) => formatCrewValue(crew, formatOptionalDuration(crew.discretion))).join("; "),
    flight_time: formatOptionalDuration(ftlDurationControls.flightTime),
    taxi_out: formatOptionalMinuteDuration(ftlDurationControls.taxiOut),
    holding: formatOptionalMinuteDuration(ftlDurationControls.holding),
    taxi_in: formatOptionalMinuteDuration(ftlDurationControls.taxiIn),
    contingency: formatOptionalMinuteDuration(ftlDurationControls.contingency),
    sector_length: elements.sectorLength.textContent,
  };
}

function updateContingencyNote(element, contingency) {
  const hasContingency = contingency > 0;
  element.textContent = hasContingency ? formatContingencyIncluded(contingency) : "";
  element.classList.toggle("hidden", !hasContingency);
  element.classList.toggle("is-included", contingency > 0);
}

function updateMaximumAllowableFdp(element, maximumAllowableFdp, discretion) {
  element.textContent = formatDurationWithZeroMinutes(maximumAllowableFdp);
  if (discretion <= 0) return;

  const discretionNote = document.createElement("span");
  discretionNote.className = "discretion-note is-active";
  discretionNote.textContent = `(${formatCommanderDiscretion(discretion)})`;
  element.append(discretionNote);
}

function updateResultDiscretionNote(element, discretion) {
  const hasDiscretion = discretion > 0;
  element.textContent = hasDiscretion ? formatCommanderDiscretion(discretion) : "";
  element.classList.toggle("hidden", !hasDiscretion);
}

function updateResultDiscretionText(element, text) {
  element.textContent = text;
  element.classList.toggle("hidden", !text);
}

function getCrewDiscretionMinutes(crewId) {
  return getDurationMinutes(ftlCrewControls[crewId].discretion);
}

function controllingDiscretionText(controllingIds) {
  const entries = controllingIds
    .map((id) => ({ control: ftlCrewControls[id], minutes: getCrewDiscretionMinutes(id) }))
    .filter((entry) => entry.control && entry.minutes > 0);
  if (entries.length === 0) return "";
  if (controllingIds.length === 1) return formatCommanderDiscretion(entries[0].minutes);

  return `${entries
    .map((entry) => `${crewLimitDisplayLabel(entry.control)} ${formatDurationWithZeroMinutes(entry.minutes)}`)
    .join("; ")} Commander's discretion included`;
}

function updateResultDiscretionNotes(text) {
  updateResultDiscretionText(elements.pushbackDiscretion, text);
  updateResultDiscretionText(elements.takeoffDiscretion, text);
}

function controllingCrewSourceLabel(controllingIds) {
  if (!controllingIds.length) return "";
  const labels = controllingIds.map((id) => crewLimitDisplayLabel(ftlCrewControls[id])).filter(Boolean);
  return labels.length > 1 ? `Joint limit: ${labels.join("; ")}` : labels[0];
}

function updateCrewLimitSources(controllingIds, hasFinalSector) {
  const label = controllingIds.length > 1 ? `Joint limit (${controllingIds.length} crew entries)` : controllingCrewSourceLabel(controllingIds);

  [elements.pushbackCrewLimit, elements.takeoffCrewLimit].forEach((element) => {
    element.textContent = hasFinalSector ? label : "";
    element.classList.toggle("hidden", !hasFinalSector || !label);
  });
  elements.onChocksCrewLimit.textContent = label;
  elements.onChocksCrewLimit.classList.toggle("hidden", !label);
}

function crewResultTime(result, property) {
  const value = result?.calculation?.[property] ?? result?.[property];
  return Number.isFinite(value) ? formatZuluTime(value) : "--:--Z";
}

function updateCrewComparison(comparison) {
  const showComparison = comparison.results.length > 1;
  elements.crewResults.classList.toggle("hidden", !showComparison);
  elements.crewResults.setAttribute("aria-hidden", String(!showComparison));
  elements.crewResultRows.replaceChildren();
  elements.crewComparisonStatus.textContent = "";
  elements.crewComparisonStatus.classList.toggle("hidden", comparison.comparisonComplete);
  if (!showComparison) return;

  comparison.results.forEach((result) => {
    const control = ftlCrewControls[result.id];
    const row = document.createElement("div");
    const name = document.createElement("span");
    const dutyStart = document.createElement("strong");
    const allowable = document.createElement("span");
    const allowableValue = document.createElement("strong");
    const discretion = document.createElement("small");
    const onChocks = document.createElement("strong");
    const isLimiting = comparison.controllingIds.includes(result.id);

    row.className = "crew-result-row";
    row.setAttribute("role", "row");
    row.classList.toggle("is-limiting", isLimiting);
    name.className = "crew-result-name";
    name.setAttribute("role", "rowheader");
    name.textContent = crewLimitRoleLabel(control);
    if (crewLimitIsNamed(control) && crewLimitName(control)) {
      const person = document.createElement("small");
      person.className = "crew-result-person";
      person.textContent = crewLimitName(control);
      name.append(person);
    }
    if (isLimiting) {
      const badge = document.createElement("small");
      badge.className = "crew-limiting-badge";
      badge.textContent = comparison.controllingIds.length > 1 ? "Joint limit" : "Limiting";
      name.append(badge);
    }
    dutyStart.setAttribute("role", "cell");
    dutyStart.dataset.label = "Duty start";
    dutyStart.textContent = Number.isFinite(result.dutyStartMinutes) ? formatZuluTime(result.dutyStartMinutes) : "--:--Z";
    allowable.className = "crew-result-fdp";
    allowable.setAttribute("role", "cell");
    allowable.dataset.label = "Allowable FDP";
    allowableValue.textContent = Number.isFinite(result.calculation.maximumAllowableFdpMinutes)
      ? formatDurationWithZeroMinutes(result.calculation.maximumAllowableFdpMinutes)
      : "--";
    discretion.textContent = result.discretionMinutes > 0
      ? `+ ${formatDurationWithZeroMinutes(result.discretionMinutes)} discretion`
      : "No discretion";
    discretion.classList.toggle("crew-discretion-active", result.discretionMinutes > 0);
    allowable.append(allowableValue, discretion);
    onChocks.setAttribute("role", "cell");
    onChocks.dataset.label = "On-chocks";
    onChocks.textContent = crewResultTime(result, "latestOnChocksMinutes");
    row.append(name, dutyStart, allowable, onChocks);
    elements.crewResultRows.append(row);
  });

  if (!comparison.comparisonComplete) {
    const incomplete = comparison.results.filter((result) => !result.complete);
    elements.crewComparisonStatus.textContent = incomplete.length === 1
      ? `${crewLimitDisplayLabel(ftlCrewControls[incomplete[0].id])} incomplete`
      : `${incomplete.length} crew limits incomplete`;
  }
}

function resetFtlResults() {
  elements.latestOnChocks.textContent = "--:--Z";
  ftlLatestOnChocksMinutes = null;
  updateResultDiscretionNote(elements.onChocksDiscretion, 0);
  updateCrewLimitSources([], false);
  resetFinalSectorResults();
}

function resetFinalSectorResults() {
  elements.latestTakeoff.textContent = "--:--Z";
  elements.latestPushback.textContent = "--:--Z";
  updateContingencyNote(elements.pushbackContingency, 0);
  updateContingencyNote(elements.takeoffContingency, 0);
  updateResultDiscretionNotes("");
  elements.pushbackCrewLimit.classList.add("hidden");
  elements.takeoffCrewLimit.classList.add("hidden");
  ftlLatestPushbackMinutes = null;
  ftlLatestTakeoffMinutes = null;
  updateFtlCountdown();
  updateLtotTelegramButton();
}

function buildCrewFtlInput(crewId) {
  const crew = ftlCrewControls[crewId];
  const name = crewLimitName(crew);
  const hasDutyStart = hasDutyStartValue(crewId);
  const hasMaximumFdp = hasDurationValue(crew.maxFdp);
  const hasPartialDiscretion = hasPartialDurationValue(crew.discretion);

  return {
    id: crew.id,
    category: crew.category,
    name,
    dutyDate: crew.dutyDate.value,
    dutyStartMinutes: hasDutyStart ? getDutyStartMinutes(crewId) : null,
    maximumFdpMinutes: hasMaximumFdp && !hasPartialDiscretion
      ? getDurationMinutes(crew.maxFdp)
      : null,
    discretionMinutes: getDurationMinutes(crew.discretion),
  };
}

function updateCrewMaximumAllowableFdp(crewId, calculation) {
  const crew = ftlCrewControls[crewId];
  if (!crew) return;
  const hasMaximumFdp = hasDurationValue(crew.maxFdp);
  const hasPartialDiscretion = hasPartialDurationValue(crew.discretion);

  if (hasMaximumFdp && !hasPartialDiscretion && Number.isFinite(calculation?.maximumAllowableFdpMinutes)) {
    updateMaximumAllowableFdp(
      crew.maxAllowableFdp,
      calculation.maximumAllowableFdpMinutes,
      getDurationMinutes(crew.discretion)
    );
  } else {
    crew.maxAllowableFdp.textContent = "--";
  }
}

function calculateFtl(shouldPersist = true) {
  ftlAnchorDate = window.OpsDeckLtot.isIsoDate(ftlCrewControls.flight?.dutyDate.value) ? ftlCrewControls.flight.dutyDate.value : null;
  const hasFlightTime = hasDurationValue(ftlDurationControls.flightTime);
  const sectorTiming = {
    taxiOutMinutes: getDurationMinutes(ftlDurationControls.taxiOut),
    flightTimeMinutes: hasFlightTime ? getDurationMinutes(ftlDurationControls.flightTime) : null,
    holdingMinutes: getDurationMinutes(ftlDurationControls.holding),
    taxiInMinutes: getDurationMinutes(ftlDurationControls.taxiIn),
    contingencyMinutes: getDurationMinutes(ftlDurationControls.contingency),
  };
  const comparison = window.OpsDeckLtot.calculateCrewLimits({
    anchorId: "flight",
    anchorDate: ftlAnchorDate,
    crewLimits: crewLimitRecords.map((record) => buildCrewFtlInput(record.id)),
    sectorTiming,
  });
  const sectorLength = comparison.results[0]?.calculation?.sectorLengthMinutes ?? 0;
  const contingency = sectorTiming.contingencyMinutes;

  currentCrewComparison = comparison;
  elements.reportingTimeReminder.classList.toggle("hidden", !shouldShowReportingTimeReminder(comparison));
  controllingFtlCrewIds = comparison.controllingIds;
  comparison.results.forEach((result) => updateCrewMaximumAllowableFdp(result.id, result.calculation));
  updateCrewComparison(comparison);
  updateFdpReferenceSelection();
  elements.sectorLength.textContent = hasFlightTime ? formatDurationWithZeroMinutes(sectorLength) : "--";

  const controllingResult = comparison.controllingResult;
  if (!controllingResult) {
    resetFtlResults();
    if (shouldPersist) queueCalculatorSave();
    return;
  }

  const discretionText = comparison.controllingIds.length > 1 && comparison.controllingIds.some((id) => getCrewDiscretionMinutes(id) > 0)
    ? "Discretion: crew comparison."
    : controllingDiscretionText(comparison.controllingIds);
  const latestOnChocks = controllingResult.latestOnChocksMinutes;
  elements.latestOnChocks.textContent = formatZuluTime(latestOnChocks);
  updateResultDiscretionText(elements.onChocksDiscretion, discretionText);
  ftlLatestOnChocksMinutes = latestOnChocks;
  updateCrewLimitSources(comparison.controllingIds, hasFlightTime);

  if (!hasFlightTime) {
    resetFinalSectorResults();
    updateFtlCountdown();
    if (shouldPersist) queueCalculatorSave();
    return;
  }

  const latestTakeoff = controllingResult.latestTakeoffMinutes;
  const latestPushback = controllingResult.latestPushbackMinutes;
  elements.latestTakeoff.textContent = formatZuluTime(latestTakeoff);
  elements.latestPushback.textContent = formatZuluTime(latestPushback);
  updateContingencyNote(elements.pushbackContingency, contingency);
  updateContingencyNote(elements.takeoffContingency, contingency);
  updateResultDiscretionNotes(discretionText);
  ftlLatestPushbackMinutes = latestPushback;
  ftlLatestTakeoffMinutes = latestTakeoff;
  updateFtlCountdown();
  updateLtotTelegramButton();
  if (shouldPersist) queueCalculatorSave();
}

function renderFtlCrewMode() {
  const showCabin = cabinCrewEnabled;
  elements.crewTabsRow.classList.toggle("hidden", !showCabin);
  elements.addCabinCrewButton.classList.toggle("hidden", showCabin);
  elements.addCabinCrewButton.setAttribute("aria-expanded", String(showCabin));

  const cabinActive = showCabin && activeFtlCrew === "cabin";
  elements.flightCrewTab.classList.toggle("active", !cabinActive);
  elements.flightCrewTab.setAttribute("aria-selected", String(!cabinActive));
  elements.cabinCrewTab.classList.toggle("active", cabinActive);
  elements.cabinCrewTab.setAttribute("aria-selected", String(cabinActive));
  elements.flightCrewInputs.classList.toggle("hidden", cabinActive);
  elements.flightCrewInputs.setAttribute("aria-hidden", String(cabinActive));
  elements.cabinCrewInputs.classList.toggle("hidden", !cabinActive);
  elements.cabinCrewInputs.setAttribute("aria-hidden", String(!cabinActive));
  const category = cabinActive ? "cabin" : "flight";
  const atCapacity = !canAddIndividualCrewLimit(category);
  elements.addIndividualCrewButton.disabled = atCapacity;
  elements.addIndividualCrewButton.setAttribute("aria-label", atCapacity
    ? `${crewCategoryLabel(category)} limit reached: ${CREW_LIMIT_CAPS[category]} entries`
    : `Add an individual ${crewCategoryLabel(category)} limit`);
  elements.addIndividualCrewButton.title = atCapacity
    ? `Maximum ${CREW_LIMIT_CAPS[category]} ${crewCategoryLabel(category)} entries, including the original entry`
    : "";
}

function setActiveFtlCrew(crewKey) {
  if (crewKey === "cabin" && !cabinCrewEnabled) return;
  activeFtlCrew = crewKey;
  activeFdpTargetId = ftlCrewControls[crewKey]
    ? crewKey
    : crewLimitRecords.find((record) => record.category === crewKey)?.id || "flight";
  setFdpReferenceTarget(activeFdpTargetId);
}

function addCabinCrew() {
  if (cabinCrewEnabled) return;
  const state = serializeCalculatorState();
  const shared = state.crewLimits.find((record) => record.id === "flight");
  state.crewLimits.push({
    ...createDefaultCrewLimitRecord("cabin", { dutyDate: shared.dutyDate }),
    dutyStart: shared.dutyStart,
    maximumFdp: { ...shared.maximumFdp },
    discretion: { ...shared.discretion },
    selectedFdpReferenceKey: shared.selectedFdpReferenceKey,
  });
  setFtlInputSectionOpen("fdp", true);
  activeFtlCrew = "cabin";
  activeFdpTargetId = "cabin";
  renderCrewLimitRecords(state.crewLimits);
  calculateFtl();
}

function canAddIndividualCrewLimit(category) {
  return crewLimitRecords.filter((record) => record.category === category).length < (CREW_LIMIT_CAPS[category] || 0);
}

function addIndividualCrewLimit() {
  if (!cabinCrewEnabled || !canAddIndividualCrewLimit(activeFtlCrew)) return;
  setFtlInputSectionOpen("fdp", true);
  const state = serializeCalculatorState();
  if (activeFtlCrew === "flight" && !state.crewLimits.some((record) => record.category === "flight" && !record.baseline)) {
    const flight = state.crewLimits.find((record) => record.id === "flight");
    if (!flight.name) flight.name = DEFAULT_FLIGHT_CREW_NAME;
  }
  const record = createDefaultCrewLimitRecord(activeFtlCrew, {
    baseline: false,
    displayNumber: nextCrewNumbers[activeFtlCrew]++,
    dutyDate: ftlCrewControls[activeFtlCrew].dutyDate.value,
  });
  state.crewLimits.push(record);
  activeFdpTargetId = record.id;
  renderCrewLimitRecords(state.crewLimits);
  calculateFtl();
  window.requestAnimationFrame(() => ftlCrewControls[record.id]?.nameInput?.focus());
}

function removeIndividualCrewLimit(crewId) {
  const record = crewLimitRecords.find((candidate) => candidate.id === crewId && candidate.baseline === false);
  const control = ftlCrewControls[crewId];
  if (!record || !control) return;
  const label = crewLimitDisplayLabel(control);
  if (crewLimitHasData(control) && !window.confirm(`Remove the individual crew limit for ${label}?`)) return;

  const state = serializeCalculatorState();
  state.crewLimits = state.crewLimits.filter((candidate) => candidate.id !== crewId);
  if (activeFdpTargetId === crewId) activeFdpTargetId = record.category;
  renderCrewLimitRecords(state.crewLimits);
  calculateFtl();
}

function removeCabinCrew() {
  if (!cabinCrewEnabled) return;
  const state = serializeCalculatorState();
  const separateControls = crewLimitRecords
    .filter((record) => record.id !== "flight")
    .map((record) => ftlCrewControls[record.id]);
  const hasSeparateData = separateControls.some(crewLimitHasData);
  const retainedCrew = ftlCrewControls.flight;
  const retainedName = crewLimitIsNamed(retainedCrew) ? crewLimitName(retainedCrew) : "";
  const retainedLabel = `${crewLimitRoleLabel(retainedCrew)}${retainedName ? ` (${retainedName})` : ""}`;
  if (hasSeparateData && !window.confirm(`Use shared crew limit? Separate and individual crew inputs will be removed. All crew will use the values entered for ${retainedLabel}.`)) return;
  state.crewLimits = state.crewLimits.filter((record) => record.id === "flight");
  activeFtlCrew = "flight";
  activeFdpTargetId = "flight";
  renderCrewLimitRecords(state.crewLimits);
  calculateFtl();
}

function setupFtlCalculator() {
  const saved = loadCalculatorEnvelope();
  calculatorDataAge = saved.state.dataAge;
  calculatorLocalDirty = saved.dirty;
  calculatorLocalBaseUpdatedAt = saved.baseUpdatedAt;
  calculatorLocalModifiedAt = saved.modifiedAt || null;
  calculatorCloudUpdatedAt = saved.baseUpdatedAt;
  Object.values(ftlDurationControls).forEach(setupDurationControl);
  crewLimitRecords = saved.state.crewLimits;
  ftlAnchorDate = saved.state.anchorDate;
  nextCrewNumbers = saved.state.nextCrewNumbers;
  applySectorTimingState(saved.state.sectorTiming);
  renderCrewLimitRecords(saved.state.crewLimits);
  renderFdpReferenceTables();
  elements.addCabinCrewButton.addEventListener("click", addCabinCrew);
  elements.addIndividualCrewButton.addEventListener("click", addIndividualCrewLimit);
  elements.removeCabinCrewButton.addEventListener("click", removeCabinCrew);
  elements.flightCrewTab.addEventListener("click", () => setActiveFtlCrew("flight"));
  elements.cabinCrewTab.addEventListener("click", () => setActiveFtlCrew("cabin"));
  elements.fdpTargetSelect.addEventListener("change", () => setFdpReferenceTarget(elements.fdpTargetSelect.value, true));
  elements.fdpReferenceReturnButton.addEventListener("click", returnToFdpInput);
  elements.fdpReferenceStatus.addEventListener("pointerenter", () => window.clearTimeout(fdpReferenceStatusTimer));
  elements.fdpReferenceStatus.addEventListener("pointerleave", scheduleFdpReferenceDismiss);
  elements.fdpReferenceStatus.addEventListener("focusin", () => window.clearTimeout(fdpReferenceStatusTimer));
  elements.fdpReferenceStatus.addEventListener("focusout", scheduleFdpReferenceDismiss);
  elements.reportingTimeReminder.addEventListener("click", openReportingTimeClarification);
  ["fdp", "sector"].forEach((section) => {
    const toggle = elements[`${section}InputsToggle`];
    toggle.addEventListener("click", () => setFtlInputSectionOpen(section, toggle.getAttribute("aria-expanded") !== "true"));
  });
  renderFtlCrewMode();
  calculatorInitialised = true;
  calculateFtl(false);
  document.querySelector("#ftlExpiryNotice").classList.toggle("hidden", !saved.expired);
  saveCalculatorEnvelope();
  window.clearInterval(ftlCountdownTimer);
  ftlCountdownTimer = window.setInterval(updateFtlCountdown, 1000);
  const updateStickyOffsets = () => {
    elements.ftlView.style.setProperty("--ftl-nav-height", `${elements.toolMenu.getBoundingClientRect().height}px`);
    elements.ftlView.style.setProperty("--ftl-summary-height", `${elements.ftlMobileResultStrip.getBoundingClientRect().height}px`);
  };
  const stickyObserver = new ResizeObserver(updateStickyOffsets);
  stickyObserver.observe(elements.toolMenu);
  stickyObserver.observe(elements.ftlMobileResultStrip);
  updateStickyOffsets();
}

function releaseFtlPickerFocus(event) {
  const focusedControl = document.activeElement;
  if (!(focusedControl instanceof HTMLElement)) return;
  if (!elements.ftlForm.contains(focusedControl)) return;
  if (!focusedControl.matches('select, input[type="time"], input[type="date"]')) return;
  if (focusedControl === event.target || focusedControl.contains(event.target)) return;

  focusedControl.blur();
}

function clearFtlCalculator() {
  const confirmed = window.confirm("Reset all crew limits and final sector inputs?");
  if (!confirmed) return;

  setFtlInputSectionOpen("fdp", true);
  setFtlInputSectionOpen("sector", true);
  window.clearTimeout(fdpReferenceStatusTimer);
  elements.fdpReferenceStatus?.classList.add("hidden");
  const state = createDefaultCalculatorState();
  calculatorDataAge = state.dataAge;
  ftlAnchorDate = state.crewLimits[0].dutyDate;
  nextCrewNumbers = state.nextCrewNumbers;
  applySectorTimingState(state.sectorTiming);
  activeFtlCrew = "flight";
  activeFdpTargetId = "flight";
  controllingFtlCrewIds = [];
  currentCrewComparison = null;
  renderCrewLimitRecords(state.crewLimits);
  document.querySelector("#ftlExpiryNotice").classList.add("hidden");
  calculateFtl();
}

function openBdxInfo() {
  window.OpsDeckDialogs.open(elements.bdxInfoDialog, elements.bdxInfoButton);
}

function closeBdxInfo() {
  window.OpsDeckDialogs.close(elements.bdxInfoDialog);
}

function openElapsedInfo(event) {
  elapsedInfoTrigger = event?.currentTarget || null;
  window.OpsDeckDialogs.open(elements.elapsedInfoDialog, elapsedInfoTrigger);
}

function closeElapsedInfo() {
  window.OpsDeckDialogs.close(elements.elapsedInfoDialog);
  elapsedInfoTrigger = null;
}

function requestSortValue(request) {
  return request.departureTime || "99:99";
}

function hasAvailableSeats(request) {
  return request.availableSeats !== null && request.availableSeats !== undefined && request.availableSeats !== "";
}

function availabilityText(request) {
  if (!hasAvailableSeats(request)) {
    return `${request.staff.length} ${pluralize(request.staff.length, "request")}`;
  }

  const available = Number(request.availableSeats);
  if (!Number.isInteger(available) || available < 0) {
    return `${request.staff.length} ${pluralize(request.staff.length, "request")}`;
  }
  return `${request.staff.length} ${pluralize(request.staff.length, "request")} · ${available} available`;
}

function isOverRequested(request) {
  if (!hasAvailableSeats(request)) return false;

  const available = Number(request.availableSeats);
  return Number.isInteger(available) && request.staff.length > available;
}

function availabilityStatus(request) {
  if (!hasAvailableSeats(request)) return "unknown";

  const available = Number(request.availableSeats);
  if (!Number.isInteger(available) || available < 0) return "unknown";
  if (request.staff.length > available) return "over";
  if (request.staff.length === available) return "full";
  return "spare";
}

function loadRequests() {
  return loadRequestEnvelope().requests;
}

function persistLoadedRequestEnvelope(envelope) {
  try {
    if (deviceStorage.owner) deviceStorage.setItem(REQUESTS_ENVELOPE_KEY, JSON.stringify(envelope));
  } catch {
    // Loading can continue with the retained in-memory copy if device storage is unavailable.
  }
}

function loadRequestEnvelope() {
  try {
    const saved = JSON.parse(deviceStorage.getItem(REQUESTS_ENVELOPE_KEY) || "null");
    if (saved && Array.isArray(saved.requests)) {
      const envelope = {
        requests: sanitizeRequests(saved.requests),
        dirty: Boolean(saved.dirty),
        baseUpdatedAt: saved.baseUpdatedAt || null,
      };
      persistLoadedRequestEnvelope(envelope);
      return envelope;
    }

    const legacy = JSON.parse(deviceStorage.getItem(STORAGE_KEY) || "[]");
    const envelope = {
      requests: sanitizeRequests(Array.isArray(legacy) ? legacy : []),
      dirty: false,
      baseUpdatedAt: null,
    };
    persistLoadedRequestEnvelope(envelope);
    return envelope;
  } catch {
    return { requests: [], dirty: false, baseUpdatedAt: null };
  }
}

function saveRequestEnvelope() {
  try {
    const sanitized = sanitizeRequests(requests);
    return deviceStorage.setItem(REQUESTS_ENVELOPE_KEY, JSON.stringify({
      requests: sanitized,
      dirty: requestLocalDirty,
      baseUpdatedAt: requestLocalBaseUpdatedAt,
    }));
  } catch {
    setSyncStatus("This device could not store the latest changes.", true);
    return false;
  }
}

function saveRequests() {
  requestChangeRevision += 1;
  requestLocalDirty = true;
  if (cloudLoaded) requestLocalBaseUpdatedAt = cloudUpdatedAt;
  const saved = saveRequestEnvelope();

  if (!navigator.onLine || !supabaseClient || !currentUser || !cloudLoaded) {
    setSyncStatus(saved ? "Changes saved on this device · waiting for cloud" : "Changes not saved on this device", !saved, saved);
  }
  queueCloudSave();
}

function normalizeStaffEntry(entry) {
  if (typeof entry === "string") {
    const name = normalizeText(entry);
    return name ? { name, baid: false } : null;
  }

  if (!entry || typeof entry !== "object") return null;

  const name = normalizeText(String(entry.name || ""));
  if (!name) return null;

  return {
    name,
    baid: Boolean(entry.baid),
  };
}

function staffName(entry) {
  return typeof entry === "string" ? normalizeText(entry) : normalizeText(String(entry?.name || ""));
}

function staffHasBaid(entry) {
  return typeof entry === "object" && Boolean(entry?.baid);
}

function sanitizeRequests(value) {
  if (!Array.isArray(value)) return [];

  const sanitized = value
    .filter((request) => request && window.OpsDeckLtot.isIsoDate(request.date) && request.flightNumber && Array.isArray(request.staff))
    .map((request) => ({
      id: request.id || createId(),
      date: request.date,
      flightNumber: normalizeText(String(request.flightNumber)).toUpperCase(),
      departureTime: request.departureTime || "",
      availableSeats: request.availableSeats ?? null,
      routeFrom: normalizeText(String(request.routeFrom || "")).toUpperCase(),
      routeTo: normalizeText(String(request.routeTo || "")).toUpperCase(),
      staff: request.staff.slice(0, MAX_REQUESTS_PER_FLIGHT).map(normalizeStaffEntry).filter(Boolean),
      notes: normalizeText(String(request.notes || "")),
      updatedAt: request.updatedAt || new Date().toISOString(),
    }));

  return window.OpsDeckRetention.partitionRequests(sanitized, {
    retentionDays: REQUEST_RETENTION_DAYS,
  }).retained;
}

function queueCloudSave(delay = 350) {
  if (!requestLocalDirty || isOfflineReadOnly || !navigator.onLine || !supabaseClient || !currentUser || !cloudLoaded) return;

  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    saveCloudRequests();
  }, delay);
}

function scheduleRequestRetry() {
  if (!requestLocalDirty || !navigator.onLine || !currentUser || !cloudLoaded || pendingRequestConflict) return;
  const delays = [2000, 5000, 15000, 30000];
  const delay = delays[Math.min(requestRetryAttempt, delays.length - 1)];
  requestRetryAttempt += 1;
  window.clearTimeout(requestRetryTimer);
  setSyncStatus("Changes not yet synced · retrying automatically", false, true);
  requestRetryTimer = window.setTimeout(() => saveCloudRequests(), delay);
}

function downloadTextFile(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function downloadJsonFile(filename, value) {
  downloadTextFile(filename, JSON.stringify(value, null, 2), "application/json");
}

function backupTimestamp() {
  return new Date().toISOString().replace(/[:]/g, "").slice(0, 15);
}

function setDataStatus(message = "", isError = false, isSuccess = false) {
  elements.dataStatus.textContent = message;
  elements.dataStatus.classList.toggle("status-error", isError);
  elements.dataStatus.classList.toggle("status-success", isSuccess);
}

function savedChecklistReady(core, kind, owner) {
  return (async () => {
    if (!owner) return false;
    const cached = core.readSaved(deviceStorage, "policy", owner);
    if (!cached || !core.validatePolicy(cached.checklist)) return false;
    return await core.policyHash(cached.checklist, window.crypto) === cached.content_sha256;
  })().catch(() => false);
}

function checkOfflineShell() {
  return new Promise((resolve) => {
    const worker = navigator.serviceWorker?.controller;
    if (!worker) { resolve(false); return; }
    const channel = new MessageChannel();
    const done = (value) => { window.clearTimeout(timer); channel.port1.close(); resolve(value); };
    const timer = window.setTimeout(() => done(false), 3000);
    channel.port1.onmessage = (event) => done(event.data?.ready === true);
    try { worker.postMessage({ type: "CHECK_OFFLINE_SHELL" }, [channel.port2]); }
    catch (_) { done(false); }
  });
}

async function savedPdfReady(core, kind, owner) {
  if (!owner) return false;
  try {
    const cached = core.readSaved(deviceStorage, "policy", owner);
    return Boolean(cached && await window.OpsDeckChecklistBackup.readSaved(deviceStorage, owner, kind, cached.content_sha256));
  } catch (_) { return false; }
}

function referenceTimestamp(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Time not recorded";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(value)) + "Z";
}

async function updateSourceVersions() {
  const owner = authStorage.blocked ? null : deviceStorage.owner;
  const token = sessionGeneration;
  const entries = [];
  const notoc = owner ? await notocPolicyStore.load(deviceStorage, owner) : null;
  entries.push(["NOTOC guidance", notoc ? [notoc.policyVersion] : ["No verified saved copy."]]);
  for (const [label, core] of [["GPS interference", window.OpsDeckGpsChecklist], ["Low-visibility take-off", window.OpsDeckLvtoChecklist], ["Cold-weather operations", window.OpsDeckColdChecklist]]) {
    const valid = await savedChecklistReady(core, "", owner);
    const policy = valid ? core.readSaved(deviceStorage, "policy", owner)?.checklist : null;
    entries.push([label, policy ? [policy.revision, ...new Set((policy.sources || []).map(source =>
      [source.document, source.revision, source.section, source.pages ? `p${source.pages}` : ""].filter(Boolean).join(" · ")))].filter(Boolean) : ["No verified saved copy."]]);
  }
  for (const sheet of briefingSheets) {
    const { label, revision } = sheet.descriptor;
    entries.push([label, await sheet.ready(owner) ? [`${revision} · Ben's approved personal reference. Not BA/Airbus approval.`] : ["No verified saved copy."]]);
  }
  if (owner !== deviceStorage.owner || token !== sessionGeneration) return;
  const list = document.querySelector("#sourceRevisionList");
  list.replaceChildren();
  for (const [label, lines] of entries) {
    const row = document.createElement("div"); row.className = "source-revision";
    const title = document.createElement("strong"); title.textContent = label; row.append(title);
    for (const line of lines) { const p = document.createElement("p"); p.textContent = line; row.append(p); }
    list.append(row);
  }
}

async function prepareOfflineTools() {
  if (offlinePreparationPending) return;
  offlinePreparationPending = true;
  const owner = deviceStorage.owner;
  const token = sessionGeneration;
  const current = () => token === sessionGeneration && owner === deviceStorage.owner && !authStorage.blocked;
  const button = document.querySelector("#checkOfflineButton");
  button.disabled = true;
  try {
    if (currentUser?.id === owner && navigator.onLine && !isOfflineReadOnly) {
      document.querySelector("#deviceReadinessStatus").textContent = "Preparing saved tools and PDFs...";
      for (const ui of [window.OpsDeckGpsUi, window.OpsDeckLvtoUi, window.OpsDeckColdUi]) {
        if (!current()) return;
        await ui?.prepareOffline().catch(() => {});
      }
      if (!current()) return;
      await Promise.all(briefingSheets.map(sheet => sheet.prepareOffline().catch(() => false)));
      if (!current()) return;
      await loadNotocPolicy().catch(() => {});
      if (!current()) return;
      await requestPersistentDeviceStorage();
    }
    if (current()) await checkOfflineReadiness();
  } finally { offlinePreparationPending = false; button.disabled = false; }
}

function showToolReadiness(indicator, prepared, checkedAt) {
  indicator.textContent = prepared ? "Prepared for offline use" : "Not prepared for offline use";
  indicator.classList.toggle("tool-prepared", prepared);
  indicator.classList.toggle("tool-unprepared", !prepared);
  indicator.title = prepared ? `Verified ${referenceTimestamp(checkedAt)}` : "Prepare for offline use in Settings";
}

async function checkOfflineReadiness() {
  const button = document.querySelector("#checkOfflineButton");
  const list = document.querySelector("#offlineReadinessList");
  const status = document.querySelector("#deviceReadinessStatus");
  button.disabled = true;
  status.textContent = "Checking saved copies...";
  const generation = sessionGeneration;
  const checkId = ++readinessGeneration;
  const owner = authStorage.blocked ? null : deviceStorage.owner;
  const localWrites = deviceStorage.probe();
  const shell = await checkOfflineShell();
  const gps = await savedChecklistReady(window.OpsDeckGpsChecklist, "gps", owner);
  const lvto = await savedChecklistReady(window.OpsDeckLvtoChecklist, "lvto", owner);
  const cold = await savedChecklistReady(window.OpsDeckColdChecklist, "cold-weather", owner);
  const gpsPdf = await savedPdfReady(window.OpsDeckGpsChecklist, "gps", owner);
  const lvtoPdf = await savedPdfReady(window.OpsDeckLvtoChecklist, "lvto", owner);
  const coldPdf = await savedPdfReady(window.OpsDeckColdChecklist, "cold-weather", owner);
  const references = await Promise.all(briefingSheets.map(async sheet => ({
    sheet, saved: Boolean(owner) && await sheet.ready(owner),
  })));
  const notocRecord = owner ? await notocPolicyStore.load(deviceStorage, owner) : null;
  const notoc = Boolean(notocRecord?.mapping && notocRecord?.mobilityPolicy);
  if (checkId !== readinessGeneration) return;
  if (generation !== sessionGeneration || owner !== deviceStorage.owner) { button.disabled = false; return; }
  const canSave = Boolean(localWrites && deviceStorage.saved && owner);
  const referenceStatus = Object.fromEntries(references.map(({ sheet, saved }) => [`${sheet.descriptor.id}Pdf`, saved]));
  latestReadiness = { checkedAt: new Date().toISOString(), appVersion: APP_VERSION, shell, gps, lvto, cold, gpsPdf, lvtoPdf, coldPdf, ...referenceStatus, notoc, localWrites };
  list.replaceChildren();
  const checks = [
    ["App and calculators", shell], ["GPS interference", gps], ["GPS PDF backup", gpsPdf],
    ["Low-visibility take-off", lvto], ["Take-off PDF backup", lvtoPdf],
    ["Cold-weather operations", cold], ["Cold-weather PDF backup", coldPdf],
    ...references.map(({ sheet, saved }) => [sheet.descriptor.label, saved]),
    ["NOTOC guidance", notoc], ["Local saving", canSave],
  ];
  for (const [label, ready] of checks) {
    const row = document.createElement("li");
    const name = document.createElement("span");
    const result = document.createElement("strong");
    name.textContent = label;
    result.textContent = ready ? "Prepared" : "Not prepared";
    result.className = ready ? "ready" : "unavailable";
    row.append(name, result);
    list.append(row);
  }
  list.classList.remove("hidden");
  const allReady = checks.every(([, ready]) => ready);
  status.textContent = allReady ? `Prepared · verified ${referenceTimestamp(latestReadiness.checkedAt)}. Keep separate PDF copies before departure.` :
    "Some copies are not prepared. Connect and sign in for cloud sync, then select Prepare for offline use. Saved tools remain available.";
  for (const [id, ready] of [["openGpsButton", gps && gpsPdf], ["openLvtoButton", lvto && lvtoPdf], ["openColdButton", cold && coldPdf], ["openNotocButton", notoc], ["openRaCheckButton", shell]]) {
    const card = document.querySelector(`#${id} .checks-action-copy`);
    let indicator = card.querySelector(".tool-offline-status");
    if (!indicator) { indicator = document.createElement("small"); indicator.className = "tool-offline-status"; card.append(indicator); }
    showToolReadiness(indicator, Boolean(ready && shell && canSave), latestReadiness.checkedAt);
  }
  for (const { sheet, saved } of references) {
    if (sheet.available) showToolReadiness(sheet.status, saved && shell && canSave, latestReadiness.checkedAt);
  }
  await updateSourceVersions();
  button.disabled = false;
}

function downloadDiagnostics() {
  downloadJsonFile(`opsdeck-diagnostics-${backupTimestamp()}.json`, {
    version: APP_VERSION, generatedAt: new Date().toISOString(),
    browserReportsOnline: navigator.onLine, standalone: navigator.standalone === true,
    signedIn: Boolean(currentUser), trustedDevice: !authStorage.blocked && Boolean(offlineDeviceApi.read(deviceStorage)),
    localWritesSucceeded: deviceStorage.saved,
    pending: { jumpseat: requestLocalDirty, calculator: calculatorLocalDirty },
    readiness: latestReadiness, errors: diagnosticErrors,
  });
  document.querySelector("#deviceReadinessStatus").textContent = "Diagnostics downloaded. No names, tokens or checklist content included.";
}

function watchAppUpdate(registration) {
  if (appWorkerRegistration === registration) { updateAppUpdateControls(); return; }
  appWorkerRegistration = registration;
  updateAppUpdateControls();
  const observeInstalling = () => {
    registration.installing?.addEventListener("statechange", () => window.setTimeout(updateAppUpdateControls, 0));
  };
  observeInstalling();
  registration.addEventListener("updatefound", observeInstalling);
}

function updateAppUpdateControls() {
  const ready = Boolean(appWorkerRegistration?.waiting);
  document.querySelector("#applyAppUpdateButton").classList.toggle("hidden", !ready);
  document.querySelector("#appUpdateNotice").classList.toggle("hidden", !ready);
  document.querySelector("#checkAppUpdateButton").disabled = appUpdateChecking || updateRequested;
  if (ready && !updateRequested) document.querySelector("#appUpdateStatus").textContent = "Update downloaded. Select Update ready: reload when convenient.";
}

function downloadAppUpdate(registration, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    let worker;
    const finish = (error) => {
      window.clearTimeout(timer);
      worker?.removeEventListener("statechange", changed);
      error ? reject(error) : resolve();
    };
    const changed = () => {
      if (worker.state === "installed" || worker.state === "activated") finish();
      else if (worker.state === "redundant") finish(new Error("App download incomplete"));
    };
    const timer = window.setTimeout(() => finish(new Error("App update timed out")), timeoutMs);
    registration.update().then(() => {
      worker = registration.installing;
      if (!worker) { finish(); return; }
      worker.addEventListener("statechange", changed);
      changed();
    }, finish);
  });
}

async function checkForAppUpdate() {
  if (appUpdateChecking || updateRequested) return;
  const status = document.querySelector("#appUpdateStatus");
  if (appWorkerRegistration?.waiting) { updateAppUpdateControls(); return; }
  if (!navigator.onLine) {
    status.textContent = "Offline. Connect to unrestricted Wi-Fi or mobile data to check for updates. Saved tools remain available.";
    return;
  }
  if (!("serviceWorker" in navigator)) {
    status.textContent = "App updates are not supported in this browser. Open OpsDeck in Safari or your Home Screen app.";
    return;
  }
  appUpdateChecking = true;
  updateAppUpdateControls();
  status.textContent = "Checking for updates...";
  try {
    const response = await window.OpsDeckNetwork.boundedFetch(window.fetch.bind(window))(
      `./release.json?check=${Date.now()}`, { cache: "no-store" }
    );
    if (!response.ok || response.redirected || !response.headers.get("content-type")?.includes("application/json")) throw new Error("Update server unavailable");
    const release = await response.json();
    if (!/^\d+\.\d+$/.test(release.appVersion || "")) throw new Error("Invalid update information");
    const registration = appWorkerRegistration || await navigator.serviceWorker.getRegistration();
    if (!registration) throw new Error("App update preparation not ready");
    watchAppUpdate(registration);
    status.textContent = release.appVersion === APP_VERSION ? "Checking the saved app..." : `Downloading v${release.appVersion}...`;
    await downloadAppUpdate(registration);
    await new Promise((resolve) => window.setTimeout(resolve, 0));
    updateAppUpdateControls();
    if (!registration.waiting) status.textContent = release.appVersion === APP_VERSION
      ? `You're up to date: v${APP_VERSION}.`
      : `v${release.appVersion} is available, but the download is not complete. Try again on unrestricted Wi-Fi or mobile data.`;
  } catch (_) {
    if (appWorkerRegistration?.waiting) updateAppUpdateControls();
    else status.textContent = "Could not check or finish the update. Try unrestricted Wi-Fi or mobile data. Your current app and saved data are unchanged.";
  } finally {
    appUpdateChecking = false;
    updateAppUpdateControls();
  }
}

function applyAppUpdate() {
  if (!appWorkerRegistration?.waiting) return;
  if (!deviceStorage.saved || window.OpsDeckGpsUi?.getStatus().saved === false || window.OpsDeckLvtoUi?.getStatus().saved === false || window.OpsDeckColdUi?.getStatus().saved === false) {
    document.querySelector("#deviceReadinessStatus").textContent = "Some changes are not saved on this device. Keep this window open and preserve them before reloading.";
    return;
  }
  if (!window.confirm("Reload OpsDeck to apply the downloaded update? Saved entries and checklist progress will be retained.")) return;
  updateRequested = true;
  updateAppUpdateControls();
  document.querySelector("#appUpdateStatus").textContent = "Applying update...";
  appWorkerRegistration.waiting.postMessage({ type: "ACTIVATE_UPDATE" });
}

function buildPortableBackup() {
  return window.OpsDeckData.buildBackup({
    appVersion: APP_VERSION,
    requests: sanitizeRequests(requests),
    calculatorState: serializeCalculatorState(),
  });
}

function exportJsonBackup() {
  try {
    downloadJsonFile(`opsdeck-backup-${backupTimestamp()}.json`, buildPortableBackup());
    setDataStatus("Data backup downloaded.", false, true);
  } catch (error) { setDataStatus(error.message || "Backup could not be created. Your data is unchanged.", true); }
}

function exportCsvBackup() {
  downloadTextFile(
    `opsdeck-jumpseat-${backupTimestamp()}.csv`,
    window.OpsDeckData.requestsToCsv(sanitizeRequests(requests)),
    "text/csv;charset=utf-8"
  );
  setDataStatus("CSV export downloaded.", false, true);
}

async function restoreJsonBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const owner = deviceStorage.owner;
  const generation = sessionGeneration;

  try {
    if (file.size > window.OpsDeckData.MAX_BACKUP_BYTES) throw new Error("This backup is too large. Maximum size is 2 MB.");
    const backup = window.OpsDeckData.parseBackup(await file.text());
    if (owner !== deviceStorage.owner || generation !== sessionGeneration) throw new Error("Account changed. Open the backup again in the intended account.");
    const restoredRequests = sanitizeRequests(backup.jumpseatRequests);
    const restoredCalculator = sanitizeCalculatorState(backup.calculatorState);
    const confirmed = window.confirm(
      `Restore ${restoredRequests.length} ${pluralize(restoredRequests.length, "flight")} and the saved FDP and LTOT inputs? This replaces the current data on this account.${backup.jumpseatRequests.length > restoredRequests.length ? " Older flights outside the retention period will not be restored." : ""}`
    );
    if (!confirmed) {
      setDataStatus("Restore cancelled.");
      return;
    }

    requests = restoredRequests;
    applyCalculatorState(restoredCalculator);
    saveRequests();
    queueCalculatorSave();
    render();
    setDataStatus(deviceStorage.saved ? "Backup restored on this device. Cloud synchronisation is pending." : "Backup is open but could not be saved on this device. Keep this window open.", !deviceStorage.saved, deviceStorage.saved);
  } catch (error) {
    setDataStatus(error.message || "The backup could not be restored.", true);
  } finally {
    event.target.value = "";
  }
}

function closeRequestConflictDialog() {
  window.OpsDeckDialogs.close(elements.requestConflictDialog);
  pendingRequestConflict = null;
  if (pendingCalculatorConflict) renderCalculatorConflict();
}

function showRequestConflict(localRequests, cloudRequests, latestCloudUpdatedAt) {
  pendingRequestConflict = {
    localRequests: sanitizeRequests(localRequests),
    cloudRequests: sanitizeRequests(cloudRequests),
    cloudUpdatedAt: latestCloudUpdatedAt || null,
  };
  elements.requestConflictSummary.textContent = `This device has ${localRequests.length} ${pluralize(localRequests.length, "flight")} and the cloud has ${cloudRequests.length}. Choose which copy to keep.`;
  window.OpsDeckDialogs.open(elements.requestConflictDialog);
}

function useCloudConflictCopy() {
  if (!pendingRequestConflict) return;
  requests = pendingRequestConflict.cloudRequests;
  cloudUpdatedAt = pendingRequestConflict.cloudUpdatedAt;
  requestLocalBaseUpdatedAt = cloudUpdatedAt;
  requestLocalDirty = false;
  cloudLoaded = true;
  requestRetryAttempt = 0;
  saveRequestEnvelope();
  closeRequestConflictDialog();
  render();
  setCloudSuccessStatus();
}

async function keepDeviceConflictCopy() {
  if (!pendingRequestConflict) return;
  requests = pendingRequestConflict.localRequests;
  cloudUpdatedAt = pendingRequestConflict.cloudUpdatedAt;
  requestLocalBaseUpdatedAt = cloudUpdatedAt;
  requestLocalDirty = true;
  cloudLoaded = true;
  saveRequestEnvelope();
  closeRequestConflictDialog();
  render();
  await saveCloudRequests();
}

function downloadRequestConflictCopies() {
  if (!pendingRequestConflict) return;
  downloadJsonFile(`opsdeck-conflict-${new Date().toISOString().slice(0, 10)}.json`, {
    exportedAt: new Date().toISOString(),
    deviceCopy: pendingRequestConflict.localRequests,
    cloudCopy: pendingRequestConflict.cloudRequests,
    cloudUpdatedAt: pendingRequestConflict.cloudUpdatedAt,
  });
}

async function handleCloudConflict() {
  if (!currentUser) return;
  const owner = currentUser.id;
  const generation = sessionGeneration;
  cloudLoaded = false;
  window.clearTimeout(saveTimer);
  window.clearTimeout(requestRetryTimer);
  setSyncStatus("Cloud changed on another device · review required", true);

  const { data, error } = await supabaseClient
    .from("jumpseat_data")
    .select("requests, updated_at")
    .eq("user_id", owner)
    .maybeSingle().then((result) => result, (error) => ({ data: null, error }));

  if (currentUser?.id !== owner || generation !== sessionGeneration) return;
  if (error || !Array.isArray(data?.requests)) {
    setSyncStatus("Cloud changed on another device. Refresh when the connection is stable.", true);
    return;
  }

  showRequestConflict(requests, data.requests, data.updated_at);
}

async function saveCloudRequests() {
  if (!supabaseClient || !currentUser || !cloudLoaded || !navigator.onLine || !requestLocalDirty) return;
  if (requestSaveInFlight || pendingRequestConflict) return;

  requestSaveInFlight = true;
  const saveRevision = requestChangeRevision;
  const saveUserId = currentUser.id;
  const saveGeneration = sessionGeneration;
  const requestSnapshot = sanitizeRequests(requests);
  let shouldSaveAgain = false;
  setSyncStatus("Saving...");
  const nextUpdatedAt = new Date().toISOString();
  const payload = {
    requests: requestSnapshot,
    updated_at: nextUpdatedAt,
  };

  const query = cloudUpdatedAt
    ? supabaseClient
        .from("jumpseat_data")
        .update(payload)
        .eq("user_id", saveUserId)
        .eq("updated_at", cloudUpdatedAt)
    : supabaseClient
        .from("jumpseat_data")
        .insert({ user_id: saveUserId, ...payload });

  try {
    const { data, error } = await query.select("updated_at").maybeSingle();
    if (currentUser?.id !== saveUserId || sessionGeneration !== saveGeneration) return;

    if (error) {
      if (error.code === "23505") {
        await handleCloudConflict();
        return;
      }
      setSyncStatus(
        isRateLimitError(error.message || "")
          ? "Cloud save delayed · retrying automatically"
          : "Cloud save interrupted · retrying automatically",
        false,
        true
      );
      scheduleRequestRetry();
      return;
    }

    if (!data) {
      await handleCloudConflict();
      return;
    }

    cloudUpdatedAt = data.updated_at || nextUpdatedAt;
    requestLocalBaseUpdatedAt = cloudUpdatedAt;
    requestLocalDirty = requestChangeRevision !== saveRevision;
    requestRetryAttempt = 0;
    saveRequestEnvelope();
    shouldSaveAgain = requestLocalDirty;
    setCloudSuccessStatus();
  } catch {
    if (currentUser?.id === saveUserId && sessionGeneration === saveGeneration) scheduleRequestRetry();
  } finally {
    if (sessionGeneration === saveGeneration) requestSaveInFlight = false;
    updateDomainSyncStatus();
    if (shouldSaveAgain && sessionGeneration === saveGeneration && currentUser?.id === saveUserId) queueCloudSave(100);
  }
}

function closeCalculatorConflict(discard = false) {
  window.OpsDeckDialogs.close(document.querySelector("#calculatorConflictDialog"));
  if (discard) { pendingCalculatorConflict = null; calculatorConflictGeneration += 1; }
  document.querySelector("#reviewCalculatorConflictButton").classList.toggle("hidden", !pendingCalculatorConflict);
}

function renderCalculatorConflict() {
  if (!pendingCalculatorConflict) return;
  const conflict = pendingCalculatorConflict;
  const container = document.querySelector("#calculatorConflictCopies");
  container.replaceChildren();
  for (const [label, state, updatedAt] of [["This device", serializeCalculatorState(), calculatorLocalModifiedAt], ["Cloud", conflict.state, conflict.updatedAt]]) {
    const column = document.createElement("section");
    const heading = document.createElement("h4"); heading.textContent = label;
    const time = document.createElement("p"); time.textContent = referenceTimestamp(updatedAt);
    column.append(heading, time);
    for (const crew of state.crewLimits || []) {
      const row = document.createElement("p");
      const role = crew.category === "cabin" ? "Cabin crew" : "Flight crew";
      const duration = crew.maximumFdp || {};
      const discretion = crew.discretion || {};
      const maximum = duration.hours ? `${duration.hours}:${String(duration.minutes || "0").padStart(2, "0")}` : "not set";
      row.textContent = `${role}${crew.name ? ` · ${crew.name}` : ""}: ${crew.dutyDate || "Date not set"} ${crew.dutyStart ? `${crew.dutyStart}Z` : "Report not set"}, FDP ${maximum}, discretion ${discretion.hours || "0"}:${String(discretion.minutes || "0").padStart(2, "0")}`;
      column.append(row);
    }
    const timing = state.sectorTiming || {};
    const row = document.createElement("p");
    row.textContent = `Final sector ${timing.flightTime?.hours || "0"}:${String(timing.flightTime?.minutes || "0").padStart(2, "0")} · taxi out ${timing.taxiOutMinutes || "0"} min · holding ${timing.holdingMinutes || "0"} min · taxi in ${timing.taxiInMinutes || "0"} min · contingency ${timing.contingencyMinutes || "0"} min`;
    column.append(row); container.append(column);
  }
  document.querySelector("#calculatorConflictStatus").textContent = "";
  document.querySelector("#reviewCalculatorConflictButton").classList.remove("hidden");
  // Resolve the existing Jumpseat dialog first if both domains diverged together.
  if (!pendingRequestConflict) window.OpsDeckDialogs.open(document.querySelector("#calculatorConflictDialog"));
}

async function handleCalculatorCloudConflict(record = null) {
  calculatorCloudLoaded = false;
  window.clearTimeout(calculatorSaveTimer);
  window.clearTimeout(calculatorRetryTimer);
  setSyncStatus("Calculator changed on another device · review copies", true);
  if (!currentUser) return;
  const owner = currentUser.id;
  const generation = sessionGeneration;
  const loadId = ++calculatorConflictGeneration;
  try {
    if (!record) {
      const { data, error } = await supabaseClient.from("opsdeck_calculator_state")
        .select("state, updated_at").eq("user_id", owner).maybeSingle();
      if (error) throw error;
      record = data;
    }
    if (owner !== currentUser?.id || generation !== sessionGeneration || loadId !== calculatorConflictGeneration) return;
    if (!record?.state || !window.OpsDeckData.validCalculator(record.state)) throw new Error("Invalid cloud calculator");
    pendingCalculatorConflict = { owner, generation, state: record.state, updatedAt: record.updated_at || null };
    renderCalculatorConflict();
  } catch (_) {
    if (owner === currentUser?.id && generation === sessionGeneration && loadId === calculatorConflictGeneration) setSyncStatus("Calculator copies could not be compared. Local inputs retained. Reconnect and refresh.", true);
  }
}

function calculatorConflictCurrent(conflict) {
  return Boolean(conflict && conflict === pendingCalculatorConflict && currentUser?.id === conflict.owner && sessionGeneration === conflict.generation && navigator.onLine && !isOfflineReadOnly);
}

async function resolveCalculatorConflict(useCloud) {
  const conflict = pendingCalculatorConflict;
  if (!calculatorConflictCurrent(conflict)) {
    document.querySelector("#calculatorConflictStatus").textContent = "Connect and sign in for cloud sync before choosing. Local inputs are unchanged.";
    return;
  }
  calculatorLoadGeneration += 1;
  const revision = calculatorChangeRevision;
  const buttons = [document.querySelector("#keepCalculatorDeviceButton"), document.querySelector("#useCalculatorCloudButton")];
  buttons.forEach(button => { button.disabled = true; });
  try {
    if (useCloud) {
      const { data, error } = await supabaseClient.from("opsdeck_calculator_state").select("state, updated_at").eq("user_id", conflict.owner).maybeSingle();
      if (!calculatorConflictCurrent(conflict)) return;
      if (error || !data?.state || !window.OpsDeckData.validCalculator(data.state)) throw new Error("Cloud unavailable");
      if (data.updated_at !== conflict.updatedAt || revision !== calculatorChangeRevision) {
        pendingCalculatorConflict = { ...conflict, state: data.state, updatedAt: data.updated_at || null };
        renderCalculatorConflict();
        document.querySelector("#calculatorConflictStatus").textContent = "A copy changed again. Review the refreshed comparison and choose again.";
        return;
      }
      const expired = applyCalculatorState(data.state, data.updated_at);
      calculatorLocalDirty = Boolean(expired);
      calculatorLocalModifiedAt = data.updated_at;
      calculatorChangeRevision += 1;
    } else {
      calculatorLocalDirty = true;
      calculatorChangeRevision += 1;
    }
    calculatorCloudUpdatedAt = conflict.updatedAt;
    calculatorLocalBaseUpdatedAt = conflict.updatedAt;
    calculatorCloudLoaded = true;
    saveCalculatorEnvelope();
    closeCalculatorConflict(true);
    if (calculatorLocalDirty) await saveCloudCalculatorState();
    else setCloudSuccessStatus();
  } catch (_) {
    if (calculatorConflictCurrent(conflict)) document.querySelector("#calculatorConflictStatus").textContent = "Cloud unavailable. Both copies are unchanged. Try again when connected.";
  } finally { buttons.forEach(button => { button.disabled = false; }); }
}

function downloadCalculatorConflictCopies() {
  const conflict = pendingCalculatorConflict;
  if (!conflict || conflict.owner !== deviceStorage.owner || conflict.generation !== sessionGeneration) return;
  downloadJsonFile(`opsdeck-calculator-copies-${backupTimestamp()}.json`, {
    format: "opsdeck-calculator-comparison", exportedAt: new Date().toISOString(),
    deviceCopy: { state: serializeCalculatorState(), updatedAt: calculatorLocalModifiedAt },
    cloudCopy: { state: conflict.state, updatedAt: conflict.updatedAt },
  });
}

async function saveCloudCalculatorState() {
  if (!supabaseClient || !currentUser || !calculatorCloudLoaded || !navigator.onLine) return;
  if (calculatorSaveInFlight || pendingCalculatorConflict) return;

  calculatorSaveInFlight = true;
  const saveRevision = calculatorChangeRevision;
  const saveUserId = currentUser.id;
  const saveGeneration = sessionGeneration;
  let shouldSaveAgain = false;
  setSyncStatus("Saving...");
  const nextUpdatedAt = new Date().toISOString();
  const payload = {
    state: serializeCalculatorState(),
    updated_at: nextUpdatedAt,
  };
  const query = calculatorCloudUpdatedAt
    ? supabaseClient
        .from("opsdeck_calculator_state")
        .update(payload)
        .eq("user_id", saveUserId)
        .eq("updated_at", calculatorCloudUpdatedAt)
    : supabaseClient
        .from("opsdeck_calculator_state")
        .insert({ user_id: saveUserId, ...payload });

  try {
    const { data, error } = await query.select("updated_at").maybeSingle();
    if (currentUser?.id !== saveUserId || sessionGeneration !== saveGeneration) return;

    if (error) {
      if (isRateLimitError(error.message || "")) {
        scheduleCalculatorRetry();
        return;
      }
      if (error.code === "23505") {
        await handleCalculatorCloudConflict();
        return;
      }
      scheduleCalculatorRetry();
      return;
    }

    if (!data) {
      await handleCalculatorCloudConflict();
      return;
    }

    calculatorCloudUpdatedAt = data.updated_at || nextUpdatedAt;
    calculatorLocalBaseUpdatedAt = calculatorCloudUpdatedAt;
    calculatorLocalDirty = calculatorChangeRevision !== saveRevision;
    calculatorRetryAttempt = 0;
    shouldSaveAgain = calculatorLocalDirty;
    saveCalculatorEnvelope();
    setCloudSuccessStatus();
  } catch (error) {
    if (currentUser?.id === saveUserId && sessionGeneration === saveGeneration) scheduleCalculatorRetry();
  } finally {
    if (sessionGeneration === saveGeneration) calculatorSaveInFlight = false;
    updateDomainSyncStatus();
    if (shouldSaveAgain && sessionGeneration === saveGeneration && navigator.onLine && currentUser?.id === saveUserId && calculatorCloudLoaded) {
      window.clearTimeout(calculatorSaveTimer);
      calculatorSaveTimer = window.setTimeout(() => {
        saveCloudCalculatorState();
      }, 100);
    }
  }
}

async function loadCloudCalculatorState(options = {}) {
  if (!supabaseClient || !currentUser || !navigator.onLine) return;

  const owner = currentUser.id;
  const generation = sessionGeneration;
  const loadId = ++calculatorLoadGeneration;
  const revision = calculatorChangeRevision;
  calculatorCloudLoaded = false;
  setSyncStatus("Loading calculator data...");
  const { data, error } = await supabaseClient
    .from("opsdeck_calculator_state")
    .select("state, updated_at")
    .eq("user_id", owner)
    .maybeSingle().then((result) => result, (error) => ({ data: null, error }));

  if (currentUser?.id !== owner || generation !== sessionGeneration || loadId !== calculatorLoadGeneration) return;
  const local = loadCalculatorEnvelope();
  const forceCloud = Boolean(options.forceCloud) && revision === calculatorChangeRevision;

  if (error) {
    calculatorLocalDirty = local.dirty;
    calculatorLocalBaseUpdatedAt = local.baseUpdatedAt;
    setSyncStatus("Calculator cloud unavailable: local inputs retained", false, true);
    return;
  }

  if (data?.state && local.dirty && !forceCloud) {
    if (local.baseUpdatedAt !== data.updated_at) {
      calculatorCloudUpdatedAt = data.updated_at || null;
      await handleCalculatorCloudConflict(data);
      return;
    }

    applyCalculatorState(local.state);
    closeCalculatorConflict(true);
    calculatorCloudLoaded = true;
    calculatorCloudUpdatedAt = data.updated_at || null;
    calculatorLocalBaseUpdatedAt = calculatorCloudUpdatedAt;
    calculatorLocalDirty = true;
    saveCalculatorEnvelope();
    await saveCloudCalculatorState();
    return;
  }

  if (data?.state) {
    closeCalculatorConflict(true);
    const expired = applyCalculatorState(data.state, data.updated_at);
    calculatorCloudLoaded = true;
    calculatorCloudUpdatedAt = data.updated_at || null;
    calculatorLocalBaseUpdatedAt = calculatorCloudUpdatedAt;
    calculatorLocalDirty = expired;
    calculatorLocalModifiedAt = data.updated_at || null;
    saveCalculatorEnvelope();
    if (expired) {
      calculatorChangeRevision += 1;
      await saveCloudCalculatorState();
      return;
    }
    setCloudSuccessStatus();
    return;
  }

  applyCalculatorState(local.state);
  closeCalculatorConflict(true);
  calculatorCloudLoaded = true;
  calculatorCloudUpdatedAt = null;
  calculatorLocalBaseUpdatedAt = null;
  calculatorLocalDirty = true;
  saveCalculatorEnvelope();
  await saveCloudCalculatorState();
}

async function loadCloudRequests(options = {}) {
  if (!supabaseClient || !currentUser) return;

  if (!navigator.onLine) {
    startOfflineMode("Offline: viewing saved data", true);
    return;
  }

  const owner = currentUser.id;
  const generation = sessionGeneration;
  const loadId = ++requestLoadGeneration;
  const revision = requestChangeRevision;
  cloudLoaded = false;
  setSyncStatus("Loading cloud data...");

  const { data, error } = await supabaseClient
    .from("jumpseat_data")
    .select("requests, updated_at")
    .eq("user_id", owner)
    .maybeSingle().then((result) => result, (error) => ({ data: null, error }));

  if (currentUser?.id !== owner || generation !== sessionGeneration || loadId !== requestLoadGeneration) return;
  const local = loadRequestEnvelope();
  const forceCloud = Boolean(options.forceCloud) && revision === requestChangeRevision;

  if (error) {
    requestLocalDirty = local.dirty;
    requestLocalBaseUpdatedAt = local.baseUpdatedAt;
    startOfflineMode(
      navigator.onLine ? "Cloud unavailable: viewing saved data" : "Offline: viewing saved data",
      true
    );
    return;
  }

  if (Array.isArray(data?.requests)) {
    if (local.dirty && !forceCloud) {
      if (local.baseUpdatedAt !== data.updated_at) {
        cloudUpdatedAt = data.updated_at || null;
        await handleCloudConflict();
        render();
        return;
      }

      requests = local.requests;
      cloudLoaded = true;
      cloudUpdatedAt = data.updated_at || null;
      requestLocalBaseUpdatedAt = cloudUpdatedAt;
      requestLocalDirty = true;
      saveRequestEnvelope();
      await saveCloudRequests();
      render();
      return;
    }

    requests = sanitizeRequests(data.requests);
    cloudLoaded = true;
    cloudUpdatedAt = data.updated_at || null;
    requestLocalBaseUpdatedAt = cloudUpdatedAt;
    requestLocalDirty = false;
    requestRetryAttempt = 0;
    saveRequestEnvelope();
    setCloudSuccessStatus();
  } else {
    requests = local.requests;
    cloudLoaded = true;
    cloudUpdatedAt = null;
    requestLocalBaseUpdatedAt = null;
    requestLocalDirty = true;
    saveRequestEnvelope();
    await saveCloudRequests();
  }

  render();
}

function normalizeText(value) {
  return value.trim().replace(/\s+/g, " ");
}

function readJumpseatDraft() {
  try {
    const draft = JSON.parse(deviceStorage.getItem(JUMPSEAT_DRAFT_KEY) || "null");
    if (!draft || draft.schemaVersion !== JUMPSEAT_DRAFT_SCHEMA_VERSION) return null;

    const ownerId = currentUser?.id || null;
    if (draft.ownerId && draft.ownerId !== ownerId) return null;
    if (!draft.ownerId && ownerId && !IS_LOCAL_PREVIEW) return null;
    return draft;
  } catch (_error) {
    return null;
  }
}

function clearJumpseatDraft() {
  try {
    deviceStorage.removeItem(JUMPSEAT_DRAFT_KEY);
  } catch (_error) {
    // The form can still be cleared when browser storage is unavailable.
  }
}

function collectJumpseatDraft() {
  return {
    schemaVersion: JUMPSEAT_DRAFT_SCHEMA_VERSION,
    ownerId: currentUser?.id || null,
    editingId: elements.editingId.value,
    date: elements.requestDate.value,
    flightNumber: elements.flightNumber.value,
    departureTime: elements.departureTime.value,
    availableSeats: elements.availableSeats.value,
    routeFrom: elements.routeFrom.value,
    routeTo: elements.routeTo.value,
    staff: getStaffValues(),
    notes: elements.notes.value,
    savedAt: new Date().toISOString(),
  };
}

function hasMeaningfulJumpseatDraft(draft = collectJumpseatDraft()) {
  return Boolean(
    draft.editingId ||
    String(draft.flightNumber || "").trim() ||
    String(draft.departureTime || "").trim() ||
    String(draft.availableSeats || "").trim() ||
    String(draft.routeFrom || "").trim() ||
    String(draft.routeTo || "").trim() ||
    String(draft.notes || "").trim() ||
    (Array.isArray(draft.staff) && draft.staff.some((entry) => staffName(entry)))
  );
}

function persistJumpseatDraft() {
  const draft = collectJumpseatDraft();
  if (!hasMeaningfulJumpseatDraft(draft)) {
    clearJumpseatDraft();
    return;
  }

  try {
    const saved = deviceStorage.setItem(JUMPSEAT_DRAFT_KEY, JSON.stringify(draft));
    if (!saved) return;
  } catch (_error) {
    // An in-memory draft remains available until the page is closed.
  }
}

function applyJumpseatDraft(draft) {
  if (!draft || !hasMeaningfulJumpseatDraft(draft)) return false;

  const isExistingEdit = Boolean(draft.editingId && requests.some((request) => request.id === draft.editingId));
  elements.editingId.value = isExistingEdit ? draft.editingId : "";
  elements.requestDate.value = isIsoDate(draft.date) ? draft.date : (elements.selectedDate.value || todayIso());
  elements.flightNumber.value = String(draft.flightNumber || "");
  elements.departureTime.value = sanitizeStoredTime(draft.departureTime);
  const availableSeats = Number(draft.availableSeats);
  elements.availableSeats.value = Number.isInteger(availableSeats) && availableSeats >= 0 && availableSeats <= 99
    ? String(availableSeats)
    : "";
  elements.routeFrom.value = String(draft.routeFrom || "");
  elements.routeTo.value = String(draft.routeTo || "");
  renderStaffFields(Array.isArray(draft.staff) && draft.staff.length ? draft.staff : [""]);
  elements.notes.value = String(draft.notes || "");
  applyRequestEntryLimits(draft);
  elements.formTitle.textContent = isExistingEdit ? "Edit request" : "Add request";
  elements.saveButton.textContent = isExistingEdit ? "Update request" : "Save request";
  clearValidation();
  return true;
}

function getStaffInputs() {
  return Array.from(elements.staffFields.querySelectorAll(".staff-input"));
}

function getStaffBaidInputs() {
  return Array.from(elements.staffFields.querySelectorAll(".staff-baid"));
}

function requestValidationEntries() {
  return [
    { field: elements.requestDate, label: "date", message: "Select the date." },
    { field: elements.flightNumber, label: "flight number", message: "Enter the flight number." },
    { field: elements.routeFrom, label: "from", message: "Enter the departure airport." },
    { field: elements.routeTo, label: "to", message: "Enter the destination airport." },
    { field: elements.departureTime, label: "departure time", message: "Select the Zulu departure time." },
    ...getStaffInputs().map((field, index) => ({
      field,
      label: `request ${index + 1} name`,
      message: `Enter request ${index + 1} name.`,
    })),
  ];
}

function requestFieldError(field) {
  const errorId = field.getAttribute("aria-describedby")?.split(/\s+/).find(Boolean);
  return errorId ? document.getElementById(errorId) : null;
}

function clearFieldValidation(field) {
  field.classList.remove("invalid");
  field.setAttribute("aria-invalid", "false");
  const error = requestFieldError(field);
  if (error?.classList.contains("request-field-error")) error.textContent = "";
}

function setFieldValidationError(field, message) {
  field.classList.add("invalid");
  field.setAttribute("aria-invalid", "true");
  const error = requestFieldError(field);
  if (error?.classList.contains("request-field-error")) error.textContent = message;
}

function updateValidationSummary() {
  const missing = requestValidationEntries()
    .filter(({ field }) => field.classList.contains("invalid"))
    .map(({ label }) => label);

  if (missing.length === 0) {
    elements.formError.classList.add("hidden");
    elements.formError.textContent = "";
    return;
  }

  showFormError(`Please complete: ${missing.join(", ")}.`);
}

function clearValidation() {
  requestValidationEntries().forEach(({ field }) => clearFieldValidation(field));
  updateValidationSummary();
}

function showFormError(message) {
  elements.formError.textContent = message;
  elements.formError.classList.remove("hidden");
}

function updateAddRequestButton() {
  const staffInputs = getStaffInputs();
  const hasReachedLimit = staffInputs.length >= MAX_REQUESTS_PER_FLIGHT;
  const hasBlankVisibleRequest = staffInputs.some((input) => !input.value.trim());

  elements.addSeatButton.classList.toggle("hidden", hasReachedLimit);
  elements.addSeatButton.disabled = isOfflineReadOnly || hasReachedLimit || hasBlankVisibleRequest;
  elements.addSeatButton.title = hasBlankVisibleRequest ? "Enter the current request name first" : "";
}

function validateRequestForm() {
  clearValidation();

  const missing = requestValidationEntries().filter(({ field }) => !field.value.trim());
  missing.forEach(({ field, message }) => setFieldValidationError(field, message));
  updateValidationSummary();
  if (missing.length === 0) {
    const invalid = [...elements.requestForm.querySelectorAll("input, textarea")].find(field =>
      (field.maxLength >= 0 && field.value.length > field.maxLength) || !field.checkValidity());
    if (!invalid && window.OpsDeckData.validRequests([getFormData()])) return true;
    elements.formError.textContent = invalid?.type === "number" ? `Enter available jumpseats from 0 to ${window.OpsDeckData.REQUEST_LIMITS.availableSeats}.` : "Check the date, time and field lengths before saving. Existing saved values have not been shortened.";
    elements.formError.classList.remove("hidden");
    (invalid || elements.requestDate).focus();
    return false;
  }

  missing[0].field.focus();
  return false;
}

function getStaffValues() {
  const baidInputs = getStaffBaidInputs();
  return getStaffInputs().map((input, index) => ({
    name: input.value,
    baid: Boolean(baidInputs[index]?.checked),
  }));
}

function moveStaffField(fromIndex, toIndex) {
  const values = getStaffValues();
  if (toIndex < 0 || toIndex >= values.length) return;
  [values[fromIndex], values[toIndex]] = [values[toIndex], values[fromIndex]];
  renderStaffFields(values);
  persistJumpseatDraft();
  getStaffInputs()[toIndex]?.focus();
}

function renderStaffFields(values = [""]) {
  const visibleValues = values.length
    ? values.slice(0, MAX_REQUESTS_PER_FLIGHT).map((value) => normalizeStaffEntry(value) || { name: "", baid: false })
    : [{ name: "", baid: false }];
  elements.staffFields.innerHTML = "";

  visibleValues.forEach((value, index) => {
    const row = document.createElement("div");
    const entry = document.createElement("div");
    const label = document.createElement("label");
    const input = document.createElement("input");
    const error = document.createElement("small");
    const baidLabel = document.createElement("label");
    const baidInput = document.createElement("input");
    const baidText = document.createElement("span");

    row.className = visibleValues.length > 1 || index > 0 ? "staff-row has-controls" : "staff-row";
    entry.className = "staff-entry";
    label.textContent = `Request ${index + 1}`;
    input.className = "staff-input";
    input.name = `staff${index + 1}`;
    input.type = "text";
    input.placeholder = "Name";
    input.autocomplete = "off";
    input.autocapitalize = "words";
    input.setAttribute("aria-describedby", `staffError${index + 1}`);
    input.setAttribute("aria-invalid", "false");
    input.value = value.name;
    input.maxLength = Math.max(window.OpsDeckData.REQUEST_ENTRY_LIMITS.staffName, value.name.length);
    input.required = true;
    input.addEventListener("input", () => {
      clearFieldValidation(input);
      updateValidationSummary();
      updateAddRequestButton();
      persistJumpseatDraft();
    });

    error.className = "field-error request-field-error";
    error.id = `staffError${index + 1}`;

    baidLabel.className = "baid-toggle";
    baidInput.className = "staff-baid";
    baidInput.name = `staffBaid${index + 1}`;
    baidInput.type = "checkbox";
    baidInput.checked = value.baid;
    baidInput.addEventListener("change", persistJumpseatDraft);
    baidText.textContent = "BA ID";

    label.append(input, error);
    baidLabel.append(baidInput, baidText);
    entry.append(label, baidLabel);
    row.append(entry);

    if (visibleValues.length > 1 || index > 0) {
      const controls = document.createElement("div");
      controls.className = "staff-controls";

      if (index > 0) {
        const upButton = document.createElement("button");
        upButton.className = "icon-button";
        upButton.type = "button";
        upButton.title = `Move request ${index + 1} up`;
        upButton.setAttribute("aria-label", `Move request ${index + 1} up`);
        upButton.textContent = "↑";
        upButton.addEventListener("click", () => moveStaffField(index, index - 1));
        controls.append(upButton);
      }

      if (index < visibleValues.length - 1) {
        const downButton = document.createElement("button");
        downButton.className = "icon-button";
        downButton.type = "button";
        downButton.title = `Move request ${index + 1} down`;
        downButton.setAttribute("aria-label", `Move request ${index + 1} down`);
        downButton.textContent = "↓";
        downButton.addEventListener("click", () => moveStaffField(index, index + 1));
        controls.append(downButton);
      }

      if (index > 0) {
        const removeButton = document.createElement("button");
        removeButton.className = "icon-button";
        removeButton.type = "button";
        removeButton.title = `Remove request ${index + 1}`;
        removeButton.setAttribute("aria-label", `Remove request ${index + 1}`);
        removeButton.textContent = "×";
        removeButton.addEventListener("click", () => removeStaffField(index));
        controls.append(removeButton);
      }

      row.append(controls);
    }

    elements.staffFields.append(row);
  });

  updateAddRequestButton();
  updateValidationSummary();
}

function removeStaffField(indexToRemove) {
  const values = getStaffValues().filter((_, index) => index !== indexToRemove);
  renderStaffFields(values.length ? values : [""]);
  persistJumpseatDraft();
}

function getFormData() {
  return {
    id: elements.editingId.value || createId(),
    date: elements.requestDate.value,
    flightNumber: normalizeText(elements.flightNumber.value).toUpperCase(),
    departureTime: elements.departureTime.value,
    availableSeats: elements.availableSeats.value === "" ? null : Number(elements.availableSeats.value),
    routeFrom: normalizeText(elements.routeFrom.value).toUpperCase(),
    routeTo: normalizeText(elements.routeTo.value).toUpperCase(),
    staff: getStaffValues().map(normalizeStaffEntry).filter(Boolean),
    notes: normalizeText(elements.notes.value),
    updatedAt: new Date().toISOString(),
  };
}

function stepAvailableSeats(delta) {
  const currentValue = elements.availableSeats.value === "" ? null : Number(elements.availableSeats.value);
  const currentNumber = Number.isInteger(currentValue) ? currentValue : 0;
  const nextValue = Math.min(window.OpsDeckData.REQUEST_LIMITS.availableSeats, Math.max(0, currentNumber + delta));
  elements.availableSeats.value = String(nextValue);
  elements.availableSeats.dispatchEvent(new Event("input", { bubbles: true }));
}

function focusNextFormControl(currentControl) {
  const controls = Array.from(
    elements.requestForm.querySelectorAll("input:not([type='hidden']), textarea, button")
  ).filter((control) => (
    control.tabIndex !== -1 &&
    !control.disabled &&
    !control.classList.contains("hidden") &&
    control.offsetParent !== null
  ));
  const currentIndex = controls.indexOf(currentControl);
  const nextControl = controls[currentIndex + 1];

  if (nextControl) nextControl.focus();
}

function sameFlight(a, b) {
  return (
    a.date === b.date &&
    a.flightNumber === b.flightNumber
  );
}

function applyRequestEntryLimits(legacy = {}) {
  const limits = window.OpsDeckData.REQUEST_ENTRY_LIMITS;
  for (const key of ["flightNumber", "routeFrom", "routeTo", "notes"]) {
    elements[key].maxLength = Math.max(limits[key], String(legacy[key] || "").length);
  }
  elements.availableSeats.max = String(limits.availableSeats);
}

function clearForm(keepDate = true) {
  const activeDate = elements.selectedDate.value || todayIso();
  elements.requestForm.reset();
  elements.editingId.value = "";
  elements.requestDate.value = keepDate ? activeDate : todayIso();
  elements.departureTime.value = "";
  elements.availableSeats.value = "";
  elements.formTitle.textContent = "Add request";
  elements.saveButton.textContent = "Save request";
  renderStaffFields();
  applyRequestEntryLimits();
  clearValidation();
}

function focusJumpseatForm() {
  const firstIncomplete = requestValidationEntries().find(({ field }) => !field.value.trim())?.field;
  (firstIncomplete || elements.flightNumber).focus();
}

function startAdd() {
  if (isOfflineReadOnly) {
    window.alert("Offline mode is view only. Connect to the internet to add requests.");
    return;
  }

  const restoredDraft = applyJumpseatDraft(readJumpseatDraft());
  if (!restoredDraft) clearForm();
  setActiveTab("add");
  focusJumpseatForm();
}

function setSelectedDate(iso) {
  const safeDate = isIsoDate(iso) ? iso : todayIso();
  elements.selectedDate.value = safeDate;
  elements.requestDate.value = safeDate;
  render();
}

function renderUpcoming() {
  const start = todayIso();
  const end = shiftDate(start, 6);
  const upcoming = requests
    .filter((request) => request.date >= start && request.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date) || requestSortValue(a).localeCompare(requestSortValue(b)) || a.flightNumber.localeCompare(b.flightNumber));

  elements.upcomingList.innerHTML = "";

  if (upcoming.length === 0) {
    const empty = document.createElement("div");
    empty.className = "upcoming-empty";
    empty.textContent = "No requests in the next 7 days.";
    elements.upcomingList.append(empty);
    return;
  }

  upcoming.forEach((request) => {
    const item = document.createElement("button");
    const date = document.createElement("span");
    const flight = document.createElement("span");
    const flightNumber = document.createElement("strong");
    const route = document.createElement("span");
    const count = document.createElement("span");

    item.className = "upcoming-item";
    item.type = "button";
    item.setAttribute(
      "aria-label",
      `Open ${request.flightNumber} on ${formatDate(request.date, { day: "numeric", month: "long" })}`
    );
    date.className = "upcoming-date";
    flight.className = "upcoming-flight";
    count.className = "upcoming-count";

    date.textContent = formatDate(request.date, { weekday: "short", day: "numeric", month: "short" });
    flightNumber.textContent = request.flightNumber;
    route.textContent = `${formatDepartureTime(request.departureTime)} · ${request.routeFrom} to ${request.routeTo}`;
    count.textContent = availabilityText(request);

    flight.append(flightNumber, route);
    item.append(date, flight, count);
    item.addEventListener("click", () => {
      setSelectedDate(request.date);
    });
    elements.upcomingList.append(item);
  });
}

function requestMatchesQuery(request, query) {
  const haystack = [
    request.flightNumber,
    request.departureTime,
    request.routeFrom,
    request.routeTo,
    request.notes,
    ...request.staff.map((entry) => `${staffName(entry)} ${staffHasBaid(entry) ? "BA ID" : ""}`),
  ].join(" ").toLowerCase();
  return haystack.includes(query);
}

function renderGlobalSearch() {
  const query = elements.globalSearch.value.trim().toLowerCase();
  elements.globalResults.innerHTML = "";

  if (!query) return;

  const matches = requests
    .filter((request) => requestMatchesQuery(request, query))
    .sort((a, b) => a.date.localeCompare(b.date) || requestSortValue(a).localeCompare(requestSortValue(b)) || a.flightNumber.localeCompare(b.flightNumber));

  if (matches.length === 0) {
    const empty = document.createElement("div");
    empty.className = "global-empty";
    empty.textContent = "No saved requests match that search.";
    elements.globalResults.append(empty);
    return;
  }

  matches.forEach((request) => {
    const item = document.createElement("button");
    const date = document.createElement("span");
    const match = document.createElement("span");
    const flight = document.createElement("strong");
    const detail = document.createElement("span");
    const count = document.createElement("span");

    item.className = "global-result";
    item.type = "button";
    item.setAttribute(
      "aria-label",
      `Open ${request.flightNumber} on ${formatDate(request.date, { day: "numeric", month: "long", year: "numeric" })}`
    );
    date.className = "global-date";
    match.className = "global-match";
    count.className = "global-count";

    date.textContent = formatDate(request.date, { day: "numeric", month: "short", year: "numeric" });
    flight.textContent = request.flightNumber;
    detail.textContent = `${formatDepartureTime(request.departureTime)} · ${request.routeFrom} to ${request.routeTo} · ${request.staff.map(staffName).join(", ")}`;
    count.textContent = availabilityText(request);

    match.append(flight, detail);
    item.append(date, match, count);
    item.addEventListener("click", () => setSelectedDate(request.date));
    elements.globalResults.append(item);
  });
}

function render() {
  const date = elements.selectedDate.value;
  const dayRequests = requests
    .filter((request) => request.date === date)
    .sort((a, b) => requestSortValue(a).localeCompare(requestSortValue(b)) || a.flightNumber.localeCompare(b.flightNumber));

  elements.weekdayLabel.textContent = formatDate(date, { weekday: "long" });
  elements.dateLabel.textContent = formatDate(date, { day: "numeric", month: "long", year: "numeric" });
  elements.flightCount.textContent = String(dayRequests.length);
  elements.seatCount.textContent = String(dayRequests.reduce((total, request) => total + request.staff.length, 0));
  renderUpcoming();
  renderGlobalSearch();
  elements.requestList.innerHTML = "";

  if (dayRequests.length === 0) {
    const empty = document.createElement("div");
    const copy = document.createElement("p");

    empty.className = "empty-state";
    copy.innerHTML = "<strong>No requests for this day</strong>Add the first jumpseat request for the selected date.";
    empty.append(copy);
    elements.requestList.append(empty);
    return;
  }

  dayRequests.forEach((request) => {
    const card = elements.template.content.firstElementChild.cloneNode(true);
    card.dataset.id = request.id;
    card.querySelector(".flight-line").textContent = `${request.flightNumber} · ${formatDepartureTime(request.departureTime)}`;
    card.querySelector("h3").textContent = `${request.routeFrom} to ${request.routeTo}`;
    const badge = card.querySelector(".seat-badge");
    badge.textContent = availabilityText(request);
    badge.classList.add(`availability-${availabilityStatus(request)}`);

    const nameList = card.querySelector(".name-list");
    request.staff.forEach((staffEntry) => {
      const item = document.createElement("li");
      const name = document.createElement("span");

      name.textContent = staffName(staffEntry);
      item.append(name);

      if (staffHasBaid(staffEntry)) {
        const baidBadge = document.createElement("span");
        baidBadge.className = "baid-badge";
        baidBadge.textContent = "BA ID";
        item.append(baidBadge);
      }

      nameList.append(item);
    });

    const notes = card.querySelector(".notes-text");
    if (request.notes) {
      notes.textContent = request.notes;
    } else {
      notes.remove();
    }

    const editButton = card.querySelector(".edit-button");
    const deleteButton = card.querySelector(".delete-button");

    if (isOfflineReadOnly) {
      editButton.disabled = true;
      deleteButton.disabled = true;
      editButton.title = "Connect to the internet to edit";
      deleteButton.title = "Connect to the internet to delete";
    } else {
      editButton.addEventListener("click", () => startEdit(request.id));
      deleteButton.addEventListener("click", () => deleteRequest(request.id));
    }

    elements.requestList.append(card);
  });
}

function startEdit(id) {
  if (isOfflineReadOnly) {
    window.alert("Offline mode is view only. Connect to the internet to edit requests.");
    return;
  }

  const request = requests.find((item) => item.id === id);
  if (!request) return;

  const draft = readJumpseatDraft();
  if (draft && hasMeaningfulJumpseatDraft(draft)) {
    if (draft.editingId === id) {
      applyJumpseatDraft(draft);
      setActiveTab("add");
      focusJumpseatForm();
      return;
    }

    const replaceDraft = window.confirm("Replace the unfinished Jumpseat request on this device with this saved request?");
    if (!replaceDraft) return;
  }
  clearJumpseatDraft();

  elements.editingId.value = request.id;
  elements.flightNumber.value = request.flightNumber;
  elements.requestDate.value = request.date;
  elements.departureTime.value = request.departureTime || "";
  elements.availableSeats.value = hasAvailableSeats(request) && Number.isInteger(Number(request.availableSeats)) ? String(request.availableSeats) : "";
  elements.routeFrom.value = request.routeFrom;
  elements.routeTo.value = request.routeTo;
  renderStaffFields(request.staff);
  elements.notes.value = request.notes || "";
  applyRequestEntryLimits(request);
  elements.formTitle.textContent = "Edit request";
  elements.saveButton.textContent = "Update request";
  persistJumpseatDraft();
  setActiveTab("add");
  elements.flightNumber.focus();
}

function deleteRequest(id) {
  if (isOfflineReadOnly) {
    window.alert("Offline mode is view only. Connect to the internet to delete requests.");
    return;
  }

  const request = requests.find((item) => item.id === id);
  if (!request) return;

  const confirmed = window.confirm(`Delete ${request.flightNumber} ${request.routeFrom}-${request.routeTo}?`);
  if (!confirmed) return;

  requests = requests.filter((item) => item.id !== id);
  saveRequests();
  if (elements.editingId.value === id) {
    clearJumpseatDraft();
    clearForm();
  }
  render();
}

async function handleSession(session) {
  if (authStorage.blocked || manualSignOutInProgress) return;
  const user = session?.user || null;
  if (!user || !navigator.onLine) {
    setAuthRefreshEnabled(false);
    if (useTrustedOfflineAccess()) return;
    if (!navigator.onLine) { startOfflineMode("Offline: no saved private data", false); return; }
    setSignedInState(null);
    return;
  }
  const isSameLoadedUser = user?.id && user.id === currentUser?.id && cloudLoaded && calculatorCloudLoaded;

  setSignedInState(user);
  setAuthRefreshEnabled(true);
  const generation = sessionGeneration;
  if (user && !isSameLoadedUser) {
    await loadCloudRequests();
    if (generation !== sessionGeneration || currentUser?.id !== user.id) return;
    await loadCloudCalculatorState();
  }
  if (generation !== sessionGeneration || currentUser?.id !== user.id) return;
  if (user && (notocPolicyLoadedUserId !== user.id || notocPolicySource !== "cloud")) {
    await loadNotocPolicy();
  }
  if (user) refreshTelegramStatus();
}

async function signIn() {
  if (!navigator.onLine) {
    if (!useTrustedOfflineAccess()) setAuthStatus("Offline. Connect to sign in and prepare this device. Password sign-in needs an internet connection.", true);
    return;
  }
  const email = elements.authEmail.value.trim();
  const password = elements.authPassword.value;

  if (!email || !password) {
    setAuthStatus("Enter your email and password.", true);
    return;
  }

  setAuthStatus("Signing in...");
  await authCleanup;
  authStorage.allow();
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

  if (error) {
    setAuthStatus(error.message || "Sign in failed.", true);
    return;
  }

  elements.authPassword.value = "";
  await handleSession(data.session);
}

async function sendMagicLink() {
  const email = elements.authEmail.value.trim();

  if (!email) {
    setAuthStatus("Enter your email address first.", true);
    return;
  }

  const cooldownSeconds = getMagicLinkCooldownSeconds();
  if (cooldownSeconds > 0) {
    setMagicLinkRetryCountdown(cooldownSeconds);
    return;
  }

  window.clearInterval(magicLinkRetryTimer);
  elements.magicLinkButton.disabled = true;
  setAuthStatus("Sending magic link...");
  await authCleanup;
  authStorage.allow();
  const { error } = await supabaseClient.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: window.location.href.split("#")[0],
      shouldCreateUser: false,
    },
  });

  if (error) {
    const message = error.message || "";
    const retrySeconds = getRetrySeconds(message) || (isRateLimitError(message) ? MAGIC_LINK_RATE_LIMIT_SECONDS : null);
    if (retrySeconds) {
      rememberMagicLinkSent();
      setMagicLinkRetryCountdown(retrySeconds);
      return;
    }

    elements.magicLinkButton.disabled = false;
    setAuthStatus(message || "Magic link could not be sent.", true);
    return;
  }

  rememberMagicLinkSent();
  elements.magicLinkButton.disabled = false;
  setAuthStatus("Magic link sent. Check your email to sign in.", false, true);
}

async function signOut(message = "Sign in to load and save your OpsDeck data.") {
  if ((requestLocalDirty || calculatorLocalDirty || !deviceStorage.saved) &&
      !window.confirm("This device has changes that are not confirmed saved to the cloud. Sign out and remove its private cached records? Cancel to download a backup in Settings first.")) return;
  manualSignOutInProgress = true;
  sessionGeneration += 1;
  requestLoadGeneration += 1;
  calculatorLoadGeneration += 1;
  requestSaveInFlight = false;
  calculatorSaveInFlight = false;
  window.clearTimeout(saveTimer);
  window.clearTimeout(calculatorSaveTimer);
  setAuthRefreshEnabled(false);
  const owner = deviceStorage.owner;
  offlineDeviceApi?.forget(deviceStorage);
  window.OpsDeckGpsUi?.forget();
  window.OpsDeckLvtoUi?.forget();
  window.OpsDeckColdUi?.forget();
  for (const sheet of briefingSheets) sheet.forget();
  if (owner) deviceStorage.removeItem(notocPolicyStore.cacheKey(owner));
  // Block late token refresh writes as well as clearing the existing local session.
  authCleanup = supabaseClient?.auth.signOut({ scope: "local" }).catch(() => {}) || Promise.resolve();
  const authRemoved = authStorage.block(authStorageKey);
  const recordsRemoved = deviceStorage.forgetOwner();
  requests = [];
  requestLocalDirty = false;
  calculatorLocalDirty = false;
  requestLocalBaseUpdatedAt = null;
  calculatorLocalBaseUpdatedAt = null;
  applyCalculatorState(createDefaultCalculatorState());
  clearForm();
  render();
  setSyncStatus("Signing out...");

  try {
    await Promise.race([authCleanup, new Promise((resolve) => window.setTimeout(resolve, 1500))]);

    cloudLoaded = false;
    cloudUpdatedAt = null;
    calculatorCloudLoaded = false;
    calculatorCloudUpdatedAt = calculatorLocalBaseUpdatedAt;
    setSignedInState(null);
    setAuthStatus(authRemoved && recordsRemoved ? message : "Signed out here, but device storage could not be cleared. Clear this site's website data before sharing the iPad.", !authRemoved || !recordsRemoved);
  } finally {
    manualSignOutInProgress = false;
  }
}

async function refreshCloudData() {
  if (!currentUser) return;
  if (requestLocalDirty || calculatorLocalDirty) {
    const confirmed = window.confirm("Refresh will replace this device's unsaved Jumpseat, FDP and LTOT changes with the cloud copy. Continue?");
    if (!confirmed) return;
  }
  await loadCloudRequests({ forceCloud: true });
  await loadCloudCalculatorState({ forceCloud: true });
  await loadNotocPolicy({ forceCloud: true });
  await window.OpsDeckGpsUi?.load({ force: true });
  await window.OpsDeckLvtoUi?.load({ force: true });
  await window.OpsDeckColdUi?.load({ force: true });
  await Promise.all(briefingSheets.map(sheet => sheet.prepareOffline()));
  await checkOfflineReadiness();
}

function setTelegramStatus(message, isError = false, isSuccess = false, isWarning = false) {
  elements.telegramStatus.textContent = message;
  elements.telegramStatus.classList.toggle("status-error", isError);
  elements.telegramStatus.classList.toggle("status-success", isSuccess);
  elements.telegramStatus.classList.toggle("status-warning", isWarning);
}

function resetTelegramPanel() {
  telegramLinked = false;
  telegramBotConfigured = false;
  telegramLtotSupported = false;
  elements.telegramLinkState.textContent = "Not linked";
  elements.telegramBotState.textContent = "Service unavailable";
  elements.telegramPairingExpiry.textContent = "Not started";
  elements.telegramPairingCode.textContent = "OD------";
  setTelegramStatus("Telegram reminders are not linked yet.");
  setLtotTelegramStatus("");
  updateLtotTelegramButton();
}

function setTelegramBusy(isBusy) {
  if (isBusy) {
    elements.generatePairingButton.disabled = true;
    elements.checkPairingButton.disabled = true;
    elements.sendTelegramTestButton.disabled = true;
    elements.sendSampleReminderButton.disabled = true;
    return;
  }

  const botConfigured = telegramBotConfigured;
  elements.generatePairingButton.disabled = isOfflineReadOnly;
  elements.checkPairingButton.disabled = isOfflineReadOnly || !botConfigured;
  elements.sendTelegramTestButton.disabled = isOfflineReadOnly || !botConfigured || !telegramLinked;
  elements.sendSampleReminderButton.disabled = isOfflineReadOnly || !botConfigured || !telegramLinked;
  updateLtotTelegramButton();
}

async function invokeTelegramAction(action, body = {}) {
  if (!supabaseClient || !currentUser || !hasCloudConfig) {
    throw new Error("Cloud sign-in is required before using Telegram reminders.");
  }

  if (!navigator.onLine) {
    throw new Error("Connect to the internet before using Telegram reminders.");
  }

  const { data, error } = await supabaseClient.auth.getSession();
  if (error || !data.session?.access_token) {
    throw new Error("Your sign-in session could not be checked. Sign out and back in, then try again.");
  }

  const response = await fetch(`${cloudConfig.url}/functions/v1/opsdeck-telegram`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": cloudConfig.anonKey,
      "Authorization": `Bearer ${data.session.access_token}`,
    },
    body: JSON.stringify({ action, ...body }),
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.ok === false) {
    throw new Error(payload?.message || `Telegram request failed (${response.status}).`);
  }

  return payload;
}

function updateTelegramPanel(data) {
  telegramLinked = Boolean(data.linked);
  telegramBotConfigured = Boolean(data.bot_configured);
  telegramLtotSupported = Boolean(data.ltot_summary_supported);
  const linkedLabel = data.linked
    ? `Linked to ${data.chat_label || data.username || "Telegram"}`
    : "Not linked";
  elements.telegramLinkState.textContent = linkedLabel;
  elements.telegramBotState.textContent = data.bot_configured ? "Service ready" : "Service unavailable";

  elements.sendTelegramTestButton.disabled = isOfflineReadOnly || !data.linked || !data.bot_configured;
  elements.sendSampleReminderButton.disabled = isOfflineReadOnly || !data.linked || !data.bot_configured;
  elements.checkPairingButton.disabled = isOfflineReadOnly || !data.bot_configured;
  updateLtotTelegramButton();

  if (!data.bot_configured) {
    setTelegramStatus("Telegram is temporarily unavailable. Try again later.", false, false, true);
    return;
  }

  if (data.linked) {
    setTelegramStatus("Telegram reminders are linked.", false, true);
    return;
  }

  setTelegramStatus("Create a pairing code to link Telegram reminders.");
}

async function refreshTelegramStatus() {
  if (!currentUser || isOfflineReadOnly) return;

  setTelegramStatus("Checking Telegram reminder setup...");
  try {
    const data = await invokeTelegramAction("probe");
    updateTelegramPanel(data);
  } catch (error) {
    setTelegramStatus(error.message || "Telegram setup could not be checked.", true);
  }
}

async function startTelegramPairing() {
  setTelegramBusy(true);
  setTelegramStatus("Creating pairing code...");

  try {
    const data = await invokeTelegramAction("start_pairing");
    telegramLinked = false;
    elements.telegramPairingCode.textContent = data.pairing_code || "OD------";
    elements.telegramPairingExpiry.textContent = data.pairing_minutes
      ? `Expires in ${data.pairing_minutes} min`
      : "Pairing active";
    updateTelegramPanel({ ...data, linked: false });
    setTelegramStatus(data.bot_configured
      ? "Pairing code created. Send it to the Telegram bot, then check pairing."
      : "Pairing code created, but Telegram is temporarily unavailable.",
      false,
      Boolean(data.bot_configured),
      !data.bot_configured);
  } catch (error) {
    setTelegramStatus(error.message || "Pairing code could not be created.", true);
  } finally {
    setTelegramBusy(false);
  }
}

async function checkTelegramPairing() {
  if (telegramLinked) {
    setTelegramStatus("Telegram is already linked.", false, true);
    return;
  }

  setTelegramBusy(true);
  setTelegramStatus("Checking Telegram messages...");

  try {
    const data = await invokeTelegramAction("resolve_chat");
    elements.telegramPairingExpiry.textContent = "Linked";
    updateTelegramPanel({ ...data, bot_configured: true });
    setTelegramStatus("Telegram linked. Send a test message next.", false, true);
  } catch (error) {
    setTelegramStatus(error.message || "Telegram pairing could not be checked.", true);
  } finally {
    setTelegramBusy(false);
  }
}

async function sendTelegramTest() {
  setTelegramBusy(true);
  setTelegramStatus("Sending Telegram test...");

  try {
    await invokeTelegramAction("send_test");
    setTelegramStatus("Telegram test sent.", false, true);
    refreshTelegramStatus();
  } catch (error) {
    setTelegramStatus(error.message || "Telegram test could not be sent.", true);
  } finally {
    setTelegramBusy(false);
  }
}

async function sendSampleReminder() {
  setTelegramBusy(true);
  setTelegramStatus("Sending sample jumpseat reminder...");

  try {
    await invokeTelegramAction("send_sample_reminder");
    setTelegramStatus("Sample reminder sent.", false, true);
    refreshTelegramStatus();
  } catch (error) {
    setTelegramStatus(error.message || "Sample reminder could not be sent.", true);
  } finally {
    setTelegramBusy(false);
  }
}

async function sendLtotTelegramSummary() {
  const summary = buildLtotTelegramSummary();

  if (!summary) {
    setLtotTelegramStatus("Enter final sector timing before sending LTOT.", true);
    updateLtotTelegramButton();
    return;
  }

  elements.sendLtotTelegramButton.disabled = true;
  setLtotTelegramStatus("Sending LTOT to Telegram...");

  try {
    await invokeTelegramAction("send_ltot_summary", { summary });
    setLtotTelegramStatus("LTOT sent to Telegram.", false, true);
    refreshTelegramStatus();
  } catch (error) {
    setLtotTelegramStatus(error.message || "LTOT could not be sent to Telegram.", true);
  } finally {
    updateLtotTelegramButton();
  }
}

async function returnOnline() {
  if (authStorage.blocked) { setSignedInState(null); return; }
  if (!navigator.onLine) { useTrustedOfflineAccess(); return; }

  if (!supabaseClient) {
    setAuthStatus("Cloud saving could not start. Refresh once you are online.", true);
    return;
  }

  const generation = sessionGeneration;
  const { data, error } = await supabaseClient.auth.getSession().catch((sessionError) => ({
    data: null,
    error: sessionError,
  }));
  if (generation !== sessionGeneration || authStorage.blocked || manualSignOutInProgress) return;

  if (error) {
    if (!useTrustedOfflineAccess()) setAuthStatus("Could not check sign-in status.", true);
    return;
  }

  await handleSession(data.session);
  await Promise.all([
    window.OpsDeckGpsUi?.load(),
    window.OpsDeckLvtoUi?.load(),
    window.OpsDeckColdUi?.load(),
  ]);
}

async function initCloud() {
  if (supabaseClient && !IS_LOCAL_PREVIEW && !authSubscription) {
    authSubscription = supabaseClient.auth.onAuthStateChange((event, session) => {
      // Defer SDK calls until its auth callback has released the session lock.
      window.setTimeout(() => {
        if (authStorage.blocked || manualSignOutInProgress) return;
        const ended = event === "SIGNED_OUT" && Boolean(currentUser);
        handleSession(session).then(() => {
          if (ended && !isOfflineReadOnly) setAuthStatus("Session expired. Sign in again.", true);
        }).catch(() => { useTrustedOfflineAccess(); });
      }, 0);
    }).data.subscription;
  }
  if (IS_LOCAL_PREVIEW) {
    if (LOCAL_PREVIEW_VIEW === "cold") window.OpsDeckColdUi?.setContext("local-preview", async () => {
      const response = await fetch("./__cold-checklist-preview.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Local preview data unavailable");
      return response.json();
    });
    if (LOCAL_PREVIEW_VIEW === "gps") window.OpsDeckGpsUi?.setContext("local-preview", async () => {
      const response = await fetch("./__gps-checklist-preview.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Local preview data unavailable");
      return response.json();
    });
    if (LOCAL_PREVIEW_VIEW === "lvto") window.OpsDeckLvtoUi?.setContext("local-preview", async () => {
      const response = await fetch("./__lvto-checklist-preview.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Local preview data unavailable");
      return response.json();
    });
    elements.authPanel.classList.add("hidden");
    setAppVisible(true);
    return;
  }

  if (authStorage.blocked) { setSignedInState(null); return; }

  if (!navigator.onLine) {
    const privateAccess = restoreTrustedOfflineDevice();
    startOfflineMode("Offline: viewing saved data", privateAccess);
    return;
  }

  if (!hasCloudConfig) {
    cloudReady = false;
    elements.authPanel.classList.add("hidden");
    setAppVisible(true);
    return;
  }

  if (!useTrustedOfflineAccess("Checking cloud connection: saved tools available")) {
    elements.authPanel.classList.remove("hidden");
    setAppVisible(false);
  }

  if (!supabaseClient) {
    setAuthStatus("Cloud saving could not start. Check the Supabase script connection.", true);
    return;
  }

  cloudReady = true;
  const { data, error } = await supabaseClient.auth.getSession().catch((sessionError) => ({
    data: null,
    error: sessionError,
  }));

  if (error) {
    if (!useTrustedOfflineAccess()) setAuthStatus("Could not check sign-in status.", true);
    return;
  }

  await handleSession(data.session);

}

elements.requestForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (isOfflineReadOnly) {
    window.alert("Offline mode is view only. Connect to the internet to save changes.");
    return;
  }

  if (!validateRequestForm()) return;

  const formData = getFormData();

  try {
    window.OpsDeckData.buildBackup({ appVersion: APP_VERSION,
      requests: [...requests.filter(request => request.id !== formData.id), formData], calculatorState: {} });
  } catch (error) {
    elements.formError.textContent = error.message;
    elements.formError.classList.remove("hidden");
    return;
  }

  const existingIndex = requests.findIndex((request) => request.id === formData.id);
  const duplicate = requests.find((request) => request.id !== formData.id && sameFlight(request, formData));
  if (duplicate) {
    window.alert("That flight is already saved for this day. Use Edit on the existing card to update the names.");
    return;
  }

  if (existingIndex >= 0) {
    requests[existingIndex] = formData;
  } else {
    requests.push(formData);
  }

  saveRequests();
  setSelectedDate(formData.date);
  clearJumpseatDraft();
  clearForm();
  setActiveTab("home");
});

elements.requestForm.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.target.tagName !== "INPUT") return;

  event.preventDefault();
  focusNextFormControl(event.target);
});

elements.jumpseatToolTab.addEventListener("click", () => setActiveTool("jumpseat"));
elements.ftlToolTab.addEventListener("click", () => setActiveTool("ftl"));
elements.checksToolTab.addEventListener("click", () => setActiveTool("checks"));
elements.openRaCheckButton.addEventListener("click", () => setActiveTool("ra"));
elements.openNotocButton.addEventListener("click", () => setActiveTool("notoc"));
elements.openGpsButton.addEventListener("click", () => setActiveTool("gps"));
elements.openLvtoButton.addEventListener("click", () => setActiveTool("lvto"));
elements.openColdButton.addEventListener("click", () => setActiveTool("cold"));
elements.coldBackToChecks.addEventListener("click", () => {
  setActiveTool("checks");
  window.scrollTo({ top: 0, behavior: "smooth" });
  elements.openColdButton.focus();
});
elements.gpsBackToChecks.addEventListener("click", () => {
  setActiveTool("checks");
  elements.openGpsButton.focus();
});
elements.lvtoBackToChecks.addEventListener("click", () => {
  setActiveTool("checks");
  elements.openLvtoButton.focus();
});
elements.raBackToChecks.addEventListener("click", () => {
  setActiveTool("checks");
  elements.openRaCheckButton.focus();
});
document.addEventListener("opsdeck:notoc-back-to-tools", () => {
  setActiveTool("checks");
  elements.openNotocButton.focus();
});
elements.clearFtlButton.addEventListener("click", clearFtlCalculator);
document.querySelector("#ftlDataAgeDismissButton").addEventListener("click", () => {
  calculatorDataAge = { ...calculatorDataAge, warningDismissed: true };
  queueCalculatorSave();
  elements.ftlToolTab.focus({ preventScroll: true });
});
elements.sendLtotTelegramButton.addEventListener("click", sendLtotTelegramSummary);
elements.ftlMobileResultStrip?.addEventListener("click", () => {
  document.querySelector(".ftl-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
});
elements.fdpWorkflowRoutes.forEach((button) => {
  button.addEventListener("click", () => openFdpWorkflowSection(button.dataset.fdpRouteTarget));
});
elements.bdxInfoButton?.addEventListener("click", openBdxInfo);
elements.bdxInfoCloseButton?.addEventListener("click", closeBdxInfo);
elements.bdxInfoDialog?.addEventListener("click", (event) => {
  if (event.target === elements.bdxInfoDialog) closeBdxInfo();
});
elements.elapsedInfoButton?.addEventListener("click", openElapsedInfo);
elements.elapsedInfoButtonMobile?.addEventListener("click", openElapsedInfo);
elements.elapsedInfoCloseButton?.addEventListener("click", closeElapsedInfo);
elements.elapsedInfoDialog?.addEventListener("click", (event) => {
  if (event.target === elements.elapsedInfoDialog) closeElapsedInfo();
});
elements.openAddRequestButton.addEventListener("click", startAdd);
[elements.requestDate, elements.flightNumber, elements.routeFrom, elements.routeTo, elements.departureTime]
  .forEach((field) => field.addEventListener("input", () => {
    clearFieldValidation(field);
    updateValidationSummary();
  }));
elements.requestForm.addEventListener("input", persistJumpseatDraft);
elements.requestForm.addEventListener("change", persistJumpseatDraft);
elements.selectedDate.addEventListener("change", () => setSelectedDate(elements.selectedDate.value));
elements.requestDate.addEventListener("change", () => {
  if (!elements.editingId.value) elements.selectedDate.value = elements.requestDate.value;
});
elements.previousDay.addEventListener("click", () => setSelectedDate(shiftDate(elements.selectedDate.value, -1)));
elements.nextDay.addEventListener("click", () => setSelectedDate(shiftDate(elements.selectedDate.value, 1)));
elements.todayButton.addEventListener("click", () => setSelectedDate(todayIso()));
elements.globalSearch.addEventListener("input", renderGlobalSearch);
elements.availableSeatsUp.addEventListener("click", () => stepAvailableSeats(1));
elements.availableSeatsDown.addEventListener("click", () => stepAvailableSeats(-1));
elements.backToRequestsButton.addEventListener("click", () => {
  if (hasMeaningfulJumpseatDraft() && !window.confirm("Discard this unfinished Jumpseat request?")) return;
  clearJumpseatDraft();
  clearForm();
  setActiveTab("home");
  elements.openAddRequestButton.focus();
});
elements.addSeatButton.addEventListener("click", () => {
  const values = getStaffValues();
  if (values.length >= MAX_REQUESTS_PER_FLIGHT) return;

  const blankIndex = values.findIndex((value) => !staffName(value));
  if (blankIndex >= 0) {
    const input = getStaffInputs()[blankIndex];
    setFieldValidationError(input, `Enter request ${blankIndex + 1} name before adding another person.`);
    updateValidationSummary();
    input.focus();
    updateAddRequestButton();
    return;
  }

  renderStaffFields([...values, { name: "", baid: false }]);
  persistJumpseatDraft();
  getStaffInputs().at(-1)?.focus();
});

elements.authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  signIn();
});
elements.magicLinkButton.addEventListener("click", sendMagicLink);
elements.refreshCloudButton.addEventListener("click", refreshCloudData);
elements.ftlRefreshCloudButton.addEventListener("click", refreshCloudData);
elements.checksRefreshCloudButton.addEventListener("click", refreshCloudData);
elements.raRefreshCloudButton.addEventListener("click", refreshCloudData);
elements.notocRefreshCloudButton.addEventListener("click", refreshCloudData);
elements.settingsRefreshCloudButton.addEventListener("click", refreshCloudData);
elements.homeSettingsButton.addEventListener("click", openSettings);
elements.ftlSettingsButton.addEventListener("click", openSettings);
elements.checksSettingsButton.addEventListener("click", openSettings);
elements.raSettingsButton.addEventListener("click", openSettings);
elements.notocSettingsButton.addEventListener("click", openSettings);
elements.gpsSettingsButton.addEventListener("click", openSettings);
elements.lvtoSettingsButton.addEventListener("click", openSettings);
elements.coldSettingsButton.addEventListener("click", openSettings);
elements.homeSignOutButton.addEventListener("click", () => signOut());
elements.ftlSignOutButton.addEventListener("click", () => signOut());
elements.checksSignOutButton.addEventListener("click", () => signOut());
elements.raSignOutButton.addEventListener("click", () => signOut());
elements.notocSignOutButton.addEventListener("click", () => signOut());
elements.gpsSignOutButton.addEventListener("click", () => signOut());
elements.lvtoSignOutButton.addEventListener("click", () => signOut());
elements.coldSignOutButton.addEventListener("click", () => signOut());
elements.settingsSignOutButton.addEventListener("click", () => signOut());
elements.generatePairingButton.addEventListener("click", startTelegramPairing);
elements.checkPairingButton.addEventListener("click", checkTelegramPairing);
elements.sendTelegramTestButton.addEventListener("click", sendTelegramTest);
elements.sendSampleReminderButton.addEventListener("click", sendSampleReminder);
elements.useCloudConflictButton.addEventListener("click", useCloudConflictCopy);
elements.keepDeviceConflictButton.addEventListener("click", keepDeviceConflictCopy);
elements.downloadConflictButton.addEventListener("click", downloadRequestConflictCopies);
elements.exportJsonButton.addEventListener("click", exportJsonBackup);
elements.exportCsvButton.addEventListener("click", exportCsvBackup);
elements.restoreBackupButton.addEventListener("click", () => elements.restoreBackupInput.click());
elements.restoreBackupInput.addEventListener("change", restoreJsonBackup);
document.querySelector("#checkOfflineButton").addEventListener("click", () => void prepareOfflineTools());
document.querySelector("#keepCalculatorDeviceButton").addEventListener("click", () => void resolveCalculatorConflict(false));
document.querySelector("#useCalculatorCloudButton").addEventListener("click", () => void resolveCalculatorConflict(true));
document.querySelector("#downloadCalculatorCopiesButton").addEventListener("click", downloadCalculatorConflictCopies);
document.querySelector("#laterCalculatorConflictButton").addEventListener("click", () => closeCalculatorConflict());
document.querySelector("#reviewCalculatorConflictButton").addEventListener("click", renderCalculatorConflict);
document.querySelector("#sourceRevisions").addEventListener("toggle", () => {
  if (document.querySelector("#sourceRevisions").open) void updateSourceVersions();
});
document.querySelector("#downloadDiagnosticsButton").addEventListener("click", downloadDiagnostics);
document.querySelector("#checkAppUpdateButton").addEventListener("click", () => void checkForAppUpdate());
document.querySelector("#resumeCloudSignInButton").addEventListener("click", () => {
  if (!navigator.onLine) {
    document.querySelector("#deviceReadinessStatus").textContent = "Offline. Your saved tools do not need another sign-in. Connect before signing in for cloud sync.";
    return;
  }
  elements.authPanel.classList.remove("hidden");
  elements.authForm.classList.remove("hidden");
  setAuthStatus("Sign in to reconnect cloud sync. Saved tools remain available below.");
  elements.authEmail.focus();
  elements.authPanel.scrollIntoView({ behavior: "smooth", block: "start" });
});
document.querySelector("#applyAppUpdateButton").addEventListener("click", applyAppUpdate);
document.querySelector("#appUpdateReloadButton").addEventListener("click", applyAppUpdate);
window.addEventListener("error", () => {
  if (diagnosticErrors.length < 20) diagnosticErrors.push({ type: "script-error", at: new Date().toISOString() });
});
window.addEventListener("unhandledrejection", () => {
  if (diagnosticErrors.length < 20) diagnosticErrors.push({ type: "unhandled-operation", at: new Date().toISOString() });
});
window.addEventListener("offline", () => {
  const privateAccess = Boolean(currentUser?.id) || restoreTrustedOfflineDevice();
  startOfflineMode("Offline: viewing saved data", privateAccess);
});
window.addEventListener("online", returnOnline);
document.addEventListener("visibilitychange", () => {
  setAuthRefreshEnabled(Boolean(currentUser) && !isOfflineReadOnly);
  if (!document.hidden) expireCalculatorInputs();
});
window.addEventListener("pageshow", () => expireCalculatorInputs());
document.addEventListener("pointerdown", releaseFtlPickerFocus, true);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.bdxInfoDialog?.classList.contains("hidden")) {
    closeBdxInfo();
  } else if (event.key === "Escape" && !elements.elapsedInfoDialog?.classList.contains("hidden")) {
    closeElapsedInfo();
  }
});

initialiseAppearance();
const briefingSheets = [window.OpsDeckPdfReference.RTO, window.OpsDeckPdfReference.EFATO, window.OpsDeckPdfReference.GO_AROUND].map(
  descriptor => window.OpsDeckPdfReference.mount({ storage: deviceStorage, descriptor })
);
document.querySelector("#appVersionStatus").textContent = `Version ${APP_VERSION} on this device`;
setSelectedDate(todayIso());
clearForm();
setupFtlCalculator();
strengthenCredentialPaste(elements.authEmail);
strengthenCredentialPaste(elements.authPassword);
initCloud();
if (LOCAL_PREVIEW_VIEW === "settings") openSettings();
else if (["ftl", "checks", "ra", "notoc", "gps", "lvto", "cold"].includes(LOCAL_PREVIEW_VIEW)) setActiveTool(LOCAL_PREVIEW_VIEW);

if ("serviceWorker" in navigator && !IS_LOCAL_PREVIEW) {
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (updateRequested) window.location.reload(); });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" }).then(watchAppUpdate).catch(() => {});
  });
}
