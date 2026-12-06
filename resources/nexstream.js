/// nexstream.js
/// alias ns.js
(function() {
 'use strict';
const NEXSTREAM_VERSION = '0.1.4';
const NEXSTREAM_PROTOCOL_VERSION = 1;
const GQL_ENDPOINT = 'https://gql.twitch.tv/gql';
const USHER_HOST = 'https://usher.ttvnw.net';
const DEFAULT_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';
const DEFAULT_PLAYBACK_TOKEN_HASH =
'ed230aa1e33e07eebb8928504583da78a5173989fadfb1ac94be06a04f3cdbe9';
const ALLOWED_BACKUP_PLAYER_TYPES = Object.freeze([
'embed',
'popout',
'autoplay'
]);
const DEFAULT_FORCE_PLAYER_TYPE = 'popout';
const DEFAULT_FALLBACK_PLAYER_TYPE = 'embed';
const SKIP_FORCE_PLAYER_TYPES = Object.freeze([
'picture-by-picture',
'frontpage'
]);
const AD_SIGNIFIERS = Object.freeze([
'stitched-ad',
'twitch-stitched-ad',
'stitched'
]);
const MIDROLL_SIGNIFIERS = Object.freeze([
'"MIDROLL"',
'"midroll"'
]);
const DUMMY_AVC_MP4_DATA_URI =
'data:video/mp4;base64,AAAAKGZ0eXBtcDQyAAAAAWlzb21tcDQyZGFzaGF2YzFpc282aGxzZgAABEltb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAYagAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAABqHRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAURtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAALuAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAFNvdW5kSGFuZGxlcgAAAADvbWluZgAAABBzbWhkAAAAAAAAAAAAAAAkZGluZgAAABxkcmVmAAAAAAAAAAEAAAAMdXJsIAAAAAEAAACzc3RibAAAAGdzdHNkAAAAAAAAAAEAAABXbXA0YQAAAAAAAAABAAAAAAAAAAAAAgAQAAAAALuAAAAAAAAzZXNkcwAAAAADgICAIgABAASAgIAUQBUAAAAAAAAAAAAAAAWAgIACEZAGgICAAQIAAAAQc3R0cwAAAAAAAAAAAAAAEHN0c2MAAAAAAAAAAAAAABRzdHN6AAAAAAAAAAAAAAAAAAAAEHN0Y28AAAAAAAAAAAAAAeV0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAoAAAAFoAAAAAAGBbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAA9CQAAAAABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABLG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAOxzdGJsAAAAoHN0c2QAAAAAAAAAAQAAAJBhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAoABaABIAAAASAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGP//AAAAOmF2Y0MBTUAe/+EAI2dNQB6WUoFAX/LgLUBAQFAAAD6AAA6mDgAAHoQAA9CW7y4KAQAEaOuPIAAAABBzdHRzAAAAAAAAAAAAAAAQc3RzYwAAAAAAAAAAAAAAFHN0c3oAAAAAAAAAAAAAAAAAAAAQc3RjbwAAAAAAAAAAAAAASG12ZXgAAAAgdHJleAAAAAAAAAABAAAAAQAAAC4AAAAAAoAAAAAAACB0cmV4AAAAAAAAAAIAAAABAACCNQAAAAACQAAA';
const PRESERVED_STORAGE_KEYS = Object.freeze([
'video-quality',
'video-muted',
'volume',
'lowLatencyModeEnabled',
'persistenceEnabled'
]);
const CHANNEL_NAME_REGEX = /^[a-zA-Z0-9_]{1,64}$/;
const VALID_MODES = new Set(['swap', 'strip']);
const VALID_LOG_LEVELS = new Set(['silent', 'error', 'warn', 'info', 'debug']);
function parseUboArg(rawValue, fallback = '') {
if (typeof rawValue !== 'string') {
return fallback;
}
const trimmed = rawValue.trim();
if (!trimmed || /^\{\{\d+\}\}$/.test(trimmed)) {
return fallback;
}
return trimmed;
}
function resolveConfig(rawModeArg, rawLogArg, overrides = {}) {
const arg1 = parseUboArg(rawModeArg, '').toLowerCase();
const arg2 = parseUboArg(rawLogArg, '').toLowerCase();
let mode = 'swap';
let logLevel = 'warn';
if (VALID_MODES.has(arg1)) {
mode = arg1;
} else if (VALID_LOG_LEVELS.has(arg1)) {
logLevel = arg1;
}
if (VALID_LOG_LEVELS.has(arg2)) {
logLevel = arg2;
}
const baseConfig = {
version: NEXSTREAM_VERSION,
mode,
logLevel,
clientId: DEFAULT_CLIENT_ID,
fallbackTokenHash: DEFAULT_PLAYBACK_TOKEN_HASH,
backupPlayerTypes: [...ALLOWED_BACKUP_PLAYER_TYPES],
fallbackPlayerType: DEFAULT_FALLBACK_PLAYER_TYPE,
forcePlayerType: DEFAULT_FORCE_PLAYER_TYPE,
enableAdStripping: true,
reloadPlayerAfterAd: true,
skipPlayerReloadOnHevc: false,
alwaysReloadPlayerOnAd: false,
playerReloadMinimalRequestsMs: 1500,
playerReloadMinimalRequestsIndex: 2,
backupRetryCooldownMs: 6000,
bufferingFixEnabled: true,
bufferingPollMs: 600,
bufferingSameStateThreshold: 3,
bufferingDangerZoneSec: 1,
bufferingReloadInsteadOfPausePlay: false,
bufferingMinRepeatMs: 8000,
bufferingPrerollCheckEnabled: false,
bufferingPrerollCheckOffsetSec: 5,
reloadPlayRetryDelayMs: 250,
anomalyCheckCooldownMs: 12000,
endedRecoveryCooldownMs: 10000,
endedRecoveryMaxConsecutive: 3,
endedConfirmationThreshold: 2,
maxStrippingStallMs: 12000,
adSegmentCacheTtlMs: 120000,
adSegmentCacheMaxEntries: 500,
maxTrackedChannels: 10,
workerIpcTimeoutMs: 12000,
diagnosticsMaxEvents: 300,
simulatedAdsDepth: 0
};
const merged = { ...baseConfig, ...overrides };
if (!VALID_MODES.has(merged.mode)) {
merged.mode = 'swap';
}
if (!VALID_LOG_LEVELS.has(merged.logLevel)) {
merged.logLevel = 'warn';
}
return merged;
}
const GUARD_PROP = '__nexstreamInstance';
function acquireSingletonGuard(globalObj, version = NEXSTREAM_VERSION, protocolVersion = NEXSTREAM_PROTOCOL_VERSION) {
if (!globalObj || typeof globalObj !== 'object') {
return { acquired: false, reason: 'invalid-global' };
}
const existing = globalObj[GUARD_PROP];
if (existing && typeof existing === 'object') {
const existingProtocol = typeof existing.protocolVersion === 'number' ? existing.protocolVersion : 0;
if (existingProtocol >= protocolVersion) {
return {
acquired: false,
reason: 'already-active',
existingVersion: existing.version || 'unknown',
existingProtocolVersion: existingProtocol
};
}
if (typeof existing.destroy === 'function') {
try {
existing.destroy();
} catch {
}
}
}
const token = Symbol('nexstream-singleton');
const record = {
token,
version,
protocolVersion,
startedAt: Date.now(),
destroy: null
};
try {
Object.defineProperty(globalObj, GUARD_PROP, {
value: record,
configurable: true,
enumerable: false,
writable: true
});
} catch {
globalObj[GUARD_PROP] = record;
}
return {
acquired: true,
record,
setDestroy(fn) {
record.destroy = typeof fn === 'function' ? fn : null;
},
release() {
if (globalObj[GUARD_PROP] && globalObj[GUARD_PROP].token === token) {
try {
delete globalObj[GUARD_PROP];
} catch {
globalObj[GUARD_PROP] = undefined;
}
}
}
};
}
function createRuntimeState(initialTokenHash) {
return {
privateHeaders: {
deviceId: null,
clientVersion: null,
clientSession: null,
clientIntegrity: null,
authorization: null
},
discoveredTokenHash: initialTokenHash || null,
activeWorkers: new Set(),
cleanupCallbacks: []
};
}
const LEVEL_WEIGHT = Object.freeze({
silent: 0,
error: 1,
warn: 2,
info: 3,
debug: 4
});
const SENSITIVE_KEY_PATTERN = /^(authorization|client-integrity|cookie|set-cookie|x-device-id|device-id|auth-token|token|sig|signature)$/i;
function redactSensitive(value, depth = 0) {
if (depth > 6) {
return '[TRUNCATED]';
}
if (typeof value === 'string') {
return value
.replace(/(OAuth\s+|Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]')
.replace(/([?&](?:sig|token|auth_token|oauth_token)=)[^&\s]+/gi, '$1[REDACTED]')
.replace(/("(?:Authorization|Client-Integrity|X-Device-Id|Device-ID|Cookie|token|sig|signature)"\s*:\s*")[^"]+(")/gi, '$1[REDACTED]$2');
}
if (value == null || typeof value !== 'object') {
return value;
}
if (value instanceof Error) {
return {
name: value.name,
message: redactSensitive(value.message, depth + 1)
};
}
if (Array.isArray(value)) {
return value.map((item) => redactSensitive(item, depth + 1));
}
const sanitized = {};
for (const key of Object.keys(value)) {
if (SENSITIVE_KEY_PATTERN.test(key)) {
sanitized[key] = value[key] ? '[REDACTED]' : null;
} else {
sanitized[key] = redactSensitive(value[key], depth + 1);
}
}
return sanitized;
}
function createDiagnostics(options = {}) {
let level = LEVEL_WEIGHT[options.logLevel] !== undefined ? options.logLevel : 'warn';
const maxEvents = Number.isFinite(options.maxEvents) && options.maxEvents > 0 ? options.maxEvents : 300;
const onRecord = typeof options.onRecord === 'function' ? options.onRecord : null;
const onIncrement = typeof options.onIncrement === 'function' ? options.onIncrement : null;
const onStatus = typeof options.onStatus === 'function' ? options.onStatus : null;
const sink = typeof options.sink === 'function' ? options.sink : (lvl, msg, data) => {
if (typeof console === 'undefined') {
return;
}
const fn = lvl === 'error' ? console.error : lvl === 'warn' ? console.warn : console.log;
if (typeof fn === 'function') {
if (data !== undefined) {
fn(`[NEXSTREAM] ${msg}`, data);
} else {
fn(`[NEXSTREAM] ${msg}`);
}
}
};
const events = [];
const counters = {
errors: 0,
warnings: 0,
adsDetected: 0,
backupsSucceeded: 0,
backupsFailed: 0,
segmentsStripped: 0,
reloadsTriggered: 0,
anomaliesDetected: 0,
gqlBatchesPreserved: 0
};
const status = {
initializedAt: Date.now(),
ruleActivated: Boolean(options.ruleActivated),
mode: options.mode || 'swap',
workerHooked: false,
fetchHooked: false,
visibilityHooked: false,
recoveryRunning: false,
lastError: null,
lastPlayerState: 'unknown',
lastCodecFamily: 'unknown',
lastBackupPlayerType: null
};
function shouldEmit(targetLevel) {
const w = LEVEL_WEIGHT[targetLevel] ?? LEVEL_WEIGHT.info;
const currentW = LEVEL_WEIGHT[level] ?? LEVEL_WEIGHT.warn;
return w > 0 && w <= currentW;
}
function log(targetLevel, event, details) {
const normalizedLevel = LEVEL_WEIGHT[targetLevel] !== undefined ? targetLevel : 'info';
const safeDetails = details === undefined ? undefined : redactSensitive(details);
const entry = {
ts: new Date().toISOString(),
level: normalizedLevel,
event: String(event),
...(safeDetails !== undefined ? { details: safeDetails } : {})
};
events.push(entry);
if (events.length > maxEvents) {
events.shift();
}
if (normalizedLevel === 'error') {
counters.errors += 1;
status.lastError = entry;
} else if (normalizedLevel === 'warn') {
counters.warnings += 1;
}
if (onRecord) {
onRecord(entry);
}
if (shouldEmit(normalizedLevel)) {
sink(normalizedLevel, `${entry.event}`, safeDetails);
}
return entry;
}
return {
log,
increment(counterName, amount = 1) {
if (Object.prototype.hasOwnProperty.call(counters, counterName)) {
counters[counterName] += amount;
if (onIncrement) {
onIncrement(counterName, amount);
}
}
},
setStatus(patch) {
if (patch && typeof patch === 'object') {
const safePatch = redactSensitive(patch);
Object.assign(status, safePatch);
if (onStatus) {
onStatus(safePatch);
}
}
},
setLevel(newLevel) {
if (LEVEL_WEIGHT[newLevel] !== undefined) {
level = newLevel;
return true;
}
return false;
},
getLevel() {
return level;
},
getEvents() {
return events.slice();
},
getSummary() {
return {
status: { ...status },
counters: { ...counters },
eventCount: events.length,
logLevel: level
};
},
exportReport() {
return JSON.stringify({
generatedAt: new Date().toISOString(),
summary: this.getSummary(),
events: this.getEvents()
}, null, 2);
},
clear() {
events.length = 0;
}
};
}
function extractRequestUrl(input) {
if (typeof input === 'string') {
return input;
}
if (input && typeof input === 'object') {
if (typeof input.url === 'string') {
return input.url;
}
if (typeof input.href === 'string') {
return input.href;
}
}
return '';
}
function readHeaderCaseInsensitive(headers, targetName) {
if (!headers || !targetName) {
return null;
}
const lowerTarget = targetName.toLowerCase();
if (typeof headers.get === 'function') {
const val = headers.get(targetName) || headers.get(lowerTarget);
return typeof val === 'string' ? val : null;
}
if (Array.isArray(headers)) {
for (const pair of headers) {
if (Array.isArray(pair) && typeof pair[0] === 'string' && pair[0].toLowerCase() === lowerTarget) {
return typeof pair[1] === 'string' ? pair[1] : null;
}
}
return null;
}
if (typeof headers === 'object') {
for (const key of Object.keys(headers)) {
if (key.toLowerCase() === lowerTarget && typeof headers[key] === 'string') {
return headers[key];
}
}
}
return null;
}
function isPlaybackAccessTokenOp(op) {
if (!op || typeof op !== 'object') {
return false;
}
if (op.operationName === 'PlaybackAccessToken') {
return true;
}
return Boolean(op.variables && typeof op.variables.playerType === 'string' && typeof op.variables.login === 'string');
}
function isPipTokenOp(op) {
return isPlaybackAccessTokenOp(op) && op.variables && op.variables.playerType === 'picture-by-picture';
}
function isEmptyPipResult() {
return { data: { streamPlaybackAccessToken: null } };
}
function createJsonResponse(payload, status = 200) {
return new Response(JSON.stringify(payload), {
status,
statusText: 'OK',
headers: { 'Content-Type': 'application/json' }
});
}
function installFetchInterceptor({
globalObj,
config,
diagnostics,
privateHeaders,
onHashDiscovered
}) {
const realFetch = globalObj.fetch;
if (typeof realFetch !== 'function') {
diagnostics.log('warn', 'FETCH_UNAVAILABLE');
return { realFetch: null, uninstall() {} };
}
function captureHeaders(headers) {
if (!headers) {
return;
}
const deviceId = readHeaderCaseInsensitive(headers, 'X-Device-Id')
|| readHeaderCaseInsensitive(headers, 'Device-ID');
if (deviceId && deviceId !== privateHeaders.deviceId) {
privateHeaders.deviceId = deviceId;
}
const clientVersion = readHeaderCaseInsensitive(headers, 'Client-Version');
if (clientVersion && clientVersion !== privateHeaders.clientVersion) {
privateHeaders.clientVersion = clientVersion;
}
const clientSession = readHeaderCaseInsensitive(headers, 'Client-Session-Id');
if (clientSession && clientSession !== privateHeaders.clientSession) {
privateHeaders.clientSession = clientSession;
}
const clientIntegrity = readHeaderCaseInsensitive(headers, 'Client-Integrity');
if (clientIntegrity && clientIntegrity !== privateHeaders.clientIntegrity) {
privateHeaders.clientIntegrity = clientIntegrity;
}
const authorization = readHeaderCaseInsensitive(headers, 'Authorization');
if (authorization && authorization !== privateHeaders.authorization) {
privateHeaders.authorization = authorization;
}
}
function inspectAndRewriteOp(op) {
if (!isPlaybackAccessTokenOp(op)) {
return false;
}
const discoveredHash = op.extensions && op.extensions.persistedQuery && op.extensions.persistedQuery.sha256Hash;
if (typeof discoveredHash === 'string' && /^[a-f0-9]{64}$/i.test(discoveredHash)) {
if (typeof onHashDiscovered === 'function') {
onHashDiscovered(discoveredHash);
}
}
const currentType = op.variables && op.variables.playerType;
const isLive = !op.variables || op.variables.isLive !== false;
if (
config.forcePlayerType &&
isLive &&
typeof currentType === 'string' &&
currentType !== config.forcePlayerType &&
!SKIP_FORCE_PLAYER_TYPES.includes(currentType)
) {
op.variables.playerType = config.forcePlayerType;
diagnostics.log('debug', 'GQL_PLAYER_TYPE_REWRITTEN', {
from: currentType,
to: config.forcePlayerType
});
return true;
}
return false;
}
const wrappedFetch = async function(input, init, ...rest) {
const url = extractRequestUrl(input);
if (!url || !url.includes('gql')) {
return realFetch.call(this, input, init, ...rest);
}
try {
if (init && init.headers) {
captureHeaders(init.headers);
} else if (input && typeof input === 'object' && input.headers) {
captureHeaders(input.headers);
}
} catch {
}
const rawBody = init && typeof init.body === 'string' ? init.body : null;
if (!rawBody || !rawBody.includes('PlaybackAccessToken')) {
return realFetch.call(this, input, init, ...rest);
}
let parsedBody;
try {
parsedBody = JSON.parse(rawBody);
} catch {
return realFetch.call(this, input, init, ...rest);
}
if (!Array.isArray(parsedBody)) {
if (isPipTokenOp(parsedBody)) {
diagnostics.log('debug', 'GQL_PIP_BLOCKED_LOCALLY', { batched: false });
return createJsonResponse(isEmptyPipResult(), 200);
}
if (inspectAndRewriteOp(parsedBody)) {
const nextInit = { ...init, body: JSON.stringify(parsedBody) };
return realFetch.call(this, input, nextInit, ...rest);
}
return realFetch.call(this, input, init, ...rest);
}
const pipIndices = new Set();
const keptOps = [];
let bodyModified = false;
for (let i = 0; i < parsedBody.length; i++) {
const op = parsedBody[i];
if (isPipTokenOp(op)) {
pipIndices.add(i);
bodyModified = true;
} else {
if (inspectAndRewriteOp(op)) {
bodyModified = true;
}
keptOps.push(op);
}
}
if (pipIndices.size === parsedBody.length) {
diagnostics.log('debug', 'GQL_PIP_BLOCKED_LOCALLY', {
batched: true,
count: parsedBody.length
});
return createJsonResponse(parsedBody.map(() => isEmptyPipResult()), 200);
}
if (pipIndices.size > 0) {
diagnostics.increment('gqlBatchesPreserved');
diagnostics.log('info', 'GQL_BATCH_PRESERVED_PIP_REMOVED', {
totalOps: parsedBody.length,
removedPipOps: pipIndices.size,
keptOps: keptOps.length
});
const nextInit = { ...init, body: JSON.stringify(keptOps) };
const realResp = await realFetch.call(this, input, nextInit, ...rest);
if (!realResp || !realResp.ok) {
return realResp;
}
try {
const realJson = await realResp.json();
if (!Array.isArray(realJson) || realJson.length !== keptOps.length) {
return createJsonResponse(realJson, realResp.status);
}
const merged = [];
let keptCursor = 0;
for (let i = 0; i < parsedBody.length; i++) {
if (pipIndices.has(i)) {
merged.push(isEmptyPipResult());
} else {
merged.push(realJson[keptCursor++]);
}
}
return createJsonResponse(merged, realResp.status);
} catch {
return realResp;
}
}
if (bodyModified) {
const nextInit = { ...init, body: JSON.stringify(parsedBody) };
return realFetch.call(this, input, nextInit, ...rest);
}
return realFetch.call(this, input, init, ...rest);
};
globalObj.fetch = wrappedFetch;
diagnostics.setStatus({ fetchHooked: true });
return {
realFetch,
uninstall() {
if (globalObj.fetch === wrappedFetch) {
globalObj.fetch = realFetch;
diagnostics.setStatus({ fetchHooked: false });
}
}
};
}
function generateDeviceId() {
const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
let out = '';
for (let i = 0; i < 32; i++) {
out += chars.charAt(Math.floor(Math.random() * chars.length));
}
return out;
}
function createMainWorkerBridge({
realFetch,
privateHeaders,
getTokenHash,
config,
diagnostics
}) {
const allowedTypes = new Set(config.backupPlayerTypes || ALLOWED_BACKUP_PLAYER_TYPES);
async function handleTokenRequest(payload) {
const requestId = payload && typeof payload.id === 'string' ? payload.id : '';
const channelName = payload && typeof payload.channelName === 'string' ? payload.channelName : '';
const playerType = payload && typeof payload.playerType === 'string' ? payload.playerType : '';
if (!requestId || !CHANNEL_NAME_REGEX.test(channelName) || !allowedTypes.has(playerType)) {
diagnostics.log('warn', 'BRIDGE_INVALID_TOKEN_REQUEST', {
channelValid: CHANNEL_NAME_REGEX.test(channelName),
playerType
});
return { id: requestId, ok: false, status: 400, error: 'Invalid token request parameters' };
}
if (!privateHeaders.deviceId) {
privateHeaders.deviceId = generateDeviceId();
}
const tokenHash = (typeof getTokenHash === 'function' ? getTokenHash() : null) || config.fallbackTokenHash;
const body = {
operationName: 'PlaybackAccessToken',
variables: {
isLive: true,
login: channelName,
isVod: false,
vodID: '',
playerType,
platform: playerType === 'autoplay' ? 'android' : 'web'
},
extensions: {
persistedQuery: {
version: 1,
sha256Hash: tokenHash
}
}
};
const headers = {
'Client-ID': config.clientId,
'X-Device-Id': privateHeaders.deviceId,
'Content-Type': 'application/json',
...(privateHeaders.authorization ? { Authorization: privateHeaders.authorization } : {}),
...(privateHeaders.clientIntegrity ? { 'Client-Integrity': privateHeaders.clientIntegrity } : {}),
...(privateHeaders.clientVersion ? { 'Client-Version': privateHeaders.clientVersion } : {}),
...(privateHeaders.clientSession ? { 'Client-Session-Id': privateHeaders.clientSession } : {})
};
try {
const resp = await realFetch(GQL_ENDPOINT, {
method: 'POST',
body: JSON.stringify(body),
headers
});
if (!resp || resp.status !== 200) {
return {
id: requestId,
ok: false,
status: resp ? resp.status : 0,
error: `GQL HTTP ${resp ? resp.status : 'network-error'}`
};
}
const json = await resp.json();
const tokenObj = json && json.data && json.data.streamPlaybackAccessToken;
if (!tokenObj || typeof tokenObj.signature !== 'string' || typeof tokenObj.value !== 'string') {
const gqlErr = Array.isArray(json && json.errors) && json.errors[0] && json.errors[0].message
? json.errors[0].message
: 'Missing streamPlaybackAccessToken';
diagnostics.log('warn', 'BRIDGE_GQL_TOKEN_REJECTED', {
playerType,
reason: gqlErr
});
return { id: requestId, ok: false, status: 200, error: gqlErr };
}
return {
id: requestId,
ok: true,
status: 200,
signature: tokenObj.signature,
value: tokenObj.value
};
} catch (err) {
return {
id: requestId,
ok: false,
status: 0,
error: err && err.message ? err.message : String(err)
};
}
}
return {
handleTokenRequest
};
}
function createWorkerIpcClient(postMessageFn, timeoutMs = 12000) {
const pending = new Map();
let seq = 0;
function requestBackupToken(channelName, playerType) {
const id = `ns_${Date.now().toString(36)}_${++seq}`;
return new Promise((resolve) => {
const timer = setTimeout(() => {
if (pending.has(id)) {
pending.delete(id);
resolve({ id, ok: false, status: 408, error: 'IPC timeout' });
}
}, timeoutMs);
pending.set(id, { resolve, timer });
postMessageFn({
key: 'NS_TOKEN_REQUEST',
value: { id, channelName, playerType }
});
});
}
function handleResponse(responseData) {
if (!responseData || typeof responseData.id !== 'string') {
return false;
}
const entry = pending.get(responseData.id);
if (!entry) {
return false;
}
clearTimeout(entry.timer);
pending.delete(responseData.id);
entry.resolve(responseData);
return true;
}
function dispose() {
for (const [id, entry] of pending.entries()) {
clearTimeout(entry.timer);
entry.resolve({ id, ok: false, status: 499, error: 'Worker disposed' });
}
pending.clear();
}
return {
requestBackupToken,
handleResponse,
dispose,
pendingCount() {
return pending.size;
}
};
}
const WORKER_STRING_CONFLICTS = ['twitch', 'isVariantA'];
const WORKER_STRING_REINSERT = ['isVariantA', 'besuper/', '${patch_url}'];
function getCleanWorker(workerCtor) {
let root = null;
let parent = null;
let proto = workerCtor;
while (proto) {
let workerStr = '';
try {
workerStr = proto.toString();
} catch {
workerStr = '';
}
if (WORKER_STRING_CONFLICTS.some((marker) => workerStr.includes(marker))) {
if (parent !== null) {
Object.setPrototypeOf(parent, Object.getPrototypeOf(proto));
}
} else {
if (root === null) {
root = proto;
}
parent = proto;
}
proto = Object.getPrototypeOf(proto);
}
return root || workerCtor;
}
function getWorkersForReinsert(workerCtor) {
const result = [];
let proto = workerCtor;
while (proto) {
let workerStr = '';
try {
workerStr = proto.toString();
} catch {
workerStr = '';
}
if (WORKER_STRING_REINSERT.some((marker) => workerStr.includes(marker))) {
result.push(proto);
}
proto = Object.getPrototypeOf(proto);
}
return result;
}
function reinsertWorkers(workerCtor, reinsertList) {
let parent = workerCtor;
for (let i = 0; i < reinsertList.length; i++) {
Object.setPrototypeOf(reinsertList[i], parent);
parent = reinsertList[i];
}
return parent;
}
function isValidWorkerAssignment(candidate) {
if (typeof candidate !== 'function') {
return false;
}
let workerStr = '';
try {
workerStr = candidate.toString();
} catch {
return true;
}
return !WORKER_STRING_CONFLICTS.some((m) => workerStr.includes(m))
|| WORKER_STRING_REINSERT.some((m) => workerStr.includes(m));
}
function isTwitchWorkerUrl(blobUrl) {
if (typeof blobUrl !== 'string') {
return false;
}
try {
return new URL(blobUrl).origin.endsWith('.twitch.tv');
} catch {
return false;
}
}
function installWorkerHook({
globalObj,
config,
diagnostics,
activeWorkers,
workerBridge,
onWorkerEvent,
buildWorkerBlobCode
}) {
const OriginalWorker = globalObj.Worker;
if (typeof OriginalWorker !== 'function') {
diagnostics.log('warn', 'WORKER_API_UNAVAILABLE');
return {
broadcast() {},
uninstall() {}
};
}
const originalDescriptor = Object.getOwnPropertyDescriptor(globalObj, 'Worker');
const reinsertList = getWorkersForReinsert(OriginalWorker);
const BaseWorker = getCleanWorker(OriginalWorker);
const WrappedWorker = class NexstreamWorker extends BaseWorker {
constructor(scriptUrl, options) {
if (!isTwitchWorkerUrl(scriptUrl)) {
super(scriptUrl, options);
return;
}
const safeInitConfig = {
twitchBlobUrl: scriptUrl,
config: {
version: config.version,
mode: config.mode,
logLevel: config.logLevel,
backupPlayerTypes: config.backupPlayerTypes,
fallbackPlayerType: config.fallbackPlayerType,
forcePlayerType: config.forcePlayerType,
enableAdStripping: config.enableAdStripping,
reloadPlayerAfterAd: config.reloadPlayerAfterAd,
skipPlayerReloadOnHevc: config.skipPlayerReloadOnHevc,
alwaysReloadPlayerOnAd: config.alwaysReloadPlayerOnAd,
playerReloadMinimalRequestsMs: config.playerReloadMinimalRequestsMs,
playerReloadMinimalRequestsIndex: config.playerReloadMinimalRequestsIndex,
backupRetryCooldownMs: config.backupRetryCooldownMs,
adSegmentCacheTtlMs: config.adSegmentCacheTtlMs,
adSegmentCacheMaxEntries: config.adSegmentCacheMaxEntries,
maxTrackedChannels: config.maxTrackedChannels,
workerIpcTimeoutMs: config.workerIpcTimeoutMs,
simulatedAdsDepth: config.simulatedAdsDepth
}
};
const workerCode = buildWorkerBlobCode(safeInitConfig);
const blobUrl = URL.createObjectURL(new Blob([workerCode], { type: 'text/javascript' }));
super(blobUrl, options);
setTimeout(() => {
try {
URL.revokeObjectURL(blobUrl);
} catch {
}
}, 5000);
activeWorkers.add(this);
diagnostics.log('info', 'TWITCH_WORKER_WRAPPED', {
activeWorkerCount: activeWorkers.size
});
const originalTerminate = this.terminate ? this.terminate.bind(this) : null;
if (originalTerminate) {
this.terminate = () => {
activeWorkers.delete(this);
return originalTerminate();
};
}
this.addEventListener('error', () => {
activeWorkers.delete(this);
});
this.addEventListener('message', async (event) => {
const msg = event && event.data;
if (!msg || typeof msg.key !== 'string') {
return;
}
if (msg.key === 'NS_TOKEN_REQUEST') {
const responseData = await workerBridge.handleTokenRequest(msg.value);
try {
this.postMessage({
key: 'NS_TOKEN_RESPONSE',
value: responseData
});
} catch {
activeWorkers.delete(this);
}
return;
}
if (msg.key === 'NS_WORKER_DIAG' && msg.value) {
diagnostics.log(msg.value.level || 'info', `WORKER_${msg.value.event}`, msg.value.details);
return;
}
if (msg.key === 'NS_WORKER_METRIC' && msg.value) {
diagnostics.increment(msg.value.counter, msg.value.amount);
return;
}
if (msg.key === 'NS_WORKER_STATUS' && msg.value) {
diagnostics.setStatus(msg.value);
return;
}
if (typeof onWorkerEvent === 'function') {
onWorkerEvent(msg, this);
}
});
}
};
let currentWorkerCtor = reinsertWorkers(WrappedWorker, reinsertList);
try {
Object.defineProperty(globalObj, 'Worker', {
configurable: true,
get() {
return currentWorkerCtor;
},
set(value) {
if (isValidWorkerAssignment(value)) {
currentWorkerCtor = value;
} else {
diagnostics.log('warn', 'WORKER_OVERWRITE_BLOCKED');
}
}
});
diagnostics.setStatus({ workerHooked: true });
} catch (err) {
diagnostics.log('error', 'WORKER_HOOK_DEFINE_FAILED', {
error: err && err.message ? err.message : String(err)
});
}
return {
broadcast(key, value) {
for (const worker of activeWorkers) {
try {
worker.postMessage({ key, value });
} catch {
activeWorkers.delete(worker);
}
}
},
uninstall() {
if (originalDescriptor) {
try {
Object.defineProperty(globalObj, 'Worker', originalDescriptor);
} catch {
}
} else {
globalObj.Worker = OriginalWorker;
}
diagnostics.setStatus({ workerHooked: false });
}
};
}
function findReactNode(root, constraint, depth = 0) {
if (!root || depth > 500) {
return null;
}
if (root.stateNode && constraint(root.stateNode)) {
return root.stateNode;
}
let child = root.child;
while (child) {
const result = findReactNode(child, constraint, depth + 1);
if (result) {
return result;
}
child = child.sibling;
}
return null;
}
function findReactRootNode(doc) {
if (!doc || typeof doc.querySelector !== 'function') {
return null;
}
const rootNode = doc.querySelector('#root');
if (!rootNode) {
return null;
}
if (
rootNode._reactRootContainer &&
rootNode._reactRootContainer._internalRoot &&
rootNode._reactRootContainer._internalRoot.current
) {
return rootNode._reactRootContainer._internalRoot.current;
}
const containerKey = Object.keys(rootNode).find((key) => key.startsWith('__reactContainer'));
if (containerKey && rootNode[containerKey]) {
return rootNode[containerKey];
}
return null;
}
function findPlayerAndState(doc) {
const reactRootNode = findReactRootNode(doc);
if (!reactRootNode) {
return null;
}
const holder = findReactNode(
reactRootNode,
(node) => Boolean(node && node.setPlayerActive && node.props && node.props.mediaPlayerInstance)
);
let player = holder && holder.props ? holder.props.mediaPlayerInstance : null;
if (player && player.playerInstance) {
player = player.playerInstance;
}
const playerState = findReactNode(
reactRootNode,
(node) => Boolean(node && node.setSrc && node.setInitialPlaybackSettings)
);
return {
player: player || null,
state: playerState || null
};
}
function getBufferedEnd(videoEl) {
try {
if (videoEl && videoEl.buffered && videoEl.buffered.length > 0) {
return videoEl.buffered.end(videoEl.buffered.length - 1);
}
} catch {
}
return 0;
}
function detectOfflineOverlayVisible(doc) {
if (!doc || typeof doc.querySelector !== 'function') {
return false;
}
const selectors = [
'.video-player [data-a-target="player-overlay-offline"]',
'.video-player .channel-status-info',
'.video-player [data-test-selector="stream-offline-indicator"]',
'.video-player .offline-embeds--overlay'
];
for (const sel of selectors) {
const el = doc.querySelector(sel);
if (el) {
const style = typeof globalThis.getComputedStyle === 'function'
? globalThis.getComputedStyle(el)
: el.style;
if (!style || (style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0')) {
return true;
}
}
}
return false;
}
function getVideoSnapshot(doc) {
if (!doc || typeof doc.getElementsByTagName !== 'function') {
return {
count: 0,
paused: true,
ended: false,
readyState: 0,
currentTime: 0,
videoWidth: 0,
videoHeight: 0,
bufferedEnd: 0,
muted: false,
offlineOverlayVisible: false
};
}
const videos = doc.getElementsByTagName('video');
const count = videos ? videos.length : 0;
const primary = count > 0 ? videos[0] : null;
const offlineOverlayVisible = detectOfflineOverlayVisible(doc);
if (!primary) {
return {
count: 0,
paused: true,
ended: false,
readyState: 0,
currentTime: 0,
videoWidth: 0,
videoHeight: 0,
bufferedEnd: 0,
muted: false,
offlineOverlayVisible
};
}
return {
count,
paused: Boolean(primary.paused),
ended: Boolean(primary.ended),
readyState: Number(primary.readyState || 0),
currentTime: Number(primary.currentTime || 0),
videoWidth: Number(primary.videoWidth || 0),
videoHeight: Number(primary.videoHeight || 0),
bufferedEnd: getBufferedEnd(primary),
muted: Boolean(primary.muted),
offlineOverlayVisible
};
}
function createPlayerRecovery({
globalObj,
doc,
config,
diagnostics,
onTriggeredReload,
onNonLiveDetected,
localStorageState
}) {
const bufferState = {
channelName: null,
hasStreamStarted: false,
position: 0,
bufferedPosition: 0,
bufferDuration: 0,
numSame: 0,
lastFixTime: 0,
lastReloadTime: 0,
lastAnomalyTime: 0,
prevVideoTime: 0,
anomalyCount: 0,
isLive: true,
strippingStartedAt: 0,
strippingLastProgressTime: 0,
strippingLastPosition: 0,
lastEndedRecoveryTime: 0,
consecutiveEndedRecoveries: 0,
endedTickCount: 0
};
let isActivelyStrippingAds = false;
let pollTimer = null;
let pendingPlayTimer = null;
let running = false;
let cachedPlayerRef = null;
function isPlayerPaused(player, videoSnap) {
if (player) {
if (typeof player.isPaused === 'function' && player.isPaused()) {
return true;
}
if (player.core && player.core.paused) {
return true;
}
}
return Boolean(videoSnap && videoSnap.count > 0 && videoSnap.paused);
}
function pauseResumePlayer() {
const ref = findPlayerAndState(doc);
if (!ref || !ref.player) {
diagnostics.log('debug', 'PAUSE_RESUME_SKIPPED_NO_PLAYER');
return false;
}
const videoSnap = getVideoSnapshot(doc);
if (isPlayerPaused(ref.player, videoSnap)) {
return false;
}
bufferState.lastFixTime = Date.now();
bufferState.numSame = 0;
if (typeof ref.player.pause === 'function' && typeof ref.player.play === 'function') {
ref.player.pause();
ref.player.play();
diagnostics.log('info', 'PLAYER_PAUSE_RESUME_EXECUTED');
return true;
}
return false;
}
function saveFirefoxPreferences(player) {
if (!localStorageState || !localStorageState.hookFailed || !globalObj.localStorage) {
return null;
}
const ls = globalObj.localStorage;
const snapshot = {
quality: null,
muted: null,
volume: null
};
try {
snapshot.quality = ls.getItem('video-quality');
snapshot.muted = ls.getItem('video-muted');
snapshot.volume = ls.getItem('volume');
if (player && player.core && player.core.state) {
ls.setItem('video-muted', JSON.stringify({ default: player.core.state.muted }));
ls.setItem('volume', String(player.core.state.volume));
if (player.core.state.quality && player.core.state.quality.group) {
ls.setItem('video-quality', JSON.stringify({ default: player.core.state.quality.group }));
}
}
} catch {
}
return snapshot;
}
function reloadPlayer(reason = 'unspecified', options = {}) {
const { forceWhenEnded = false, countMetric = false } = options;
const now = Date.now();
if (now - bufferState.lastReloadTime < 1500) {
diagnostics.log('debug', 'RELOAD_DEBOUNCED', { reason });
return false;
}
const ref = findPlayerAndState(doc);
if (!ref || !ref.player || !ref.state) {
diagnostics.log('warn', 'RELOAD_SKIPPED_MISSING_REACT_PLAYER', { reason });
return false;
}
const videoSnap = getVideoSnapshot(doc);
const playerStateName = typeof ref.player.getState === 'function' ? ref.player.getState() : 'unknown';
const allowEndedReload = Boolean(forceWhenEnded && (playerStateName === 'Ended' || videoSnap.readyState === 0));
if (!allowEndedReload && isPlayerPaused(ref.player, videoSnap)) {
return false;
}
const oldPlayer = ref.player;
const playerState = ref.state;
bufferState.lastFixTime = now;
bufferState.lastReloadTime = now;
bufferState.numSame = 0;
isActivelyStrippingAds = false;
bufferState.strippingStartedAt = 0;
bufferState.strippingLastProgressTime = 0;
bufferState.endedTickCount = 0;
saveFirefoxPreferences(oldPlayer);
diagnostics.log('info', 'PLAYER_SAFE_RELOAD_STARTED', {
reason,
videoCountBefore: videoSnap.count
});
playerState.setSrc({
isNewMediaPlayerInstance: true,
refreshAccessToken: true
});
if (countMetric) {
diagnostics.increment('reloadsTriggered');
}
if (typeof onTriggeredReload === 'function') {
onTriggeredReload();
}
if (pendingPlayTimer) {
clearTimeout(pendingPlayTimer);
}
pendingPlayTimer = setTimeout(() => {
pendingPlayTimer = null;
const latestRef = findPlayerAndState(doc);
const postSnap = getVideoSnapshot(doc);
if (postSnap.count > 1) {
diagnostics.log('warn', 'DUPLICATE_VIDEO_ELEMENTS_AFTER_RELOAD', {
count: postSnap.count,
reason
});
}
const targetPlayer = latestRef && latestRef.player ? latestRef.player : null;
if (targetPlayer && targetPlayer !== oldPlayer && typeof targetPlayer.play === 'function') {
const paused = typeof targetPlayer.isPaused === 'function' ? targetPlayer.isPaused() : postSnap.paused;
if (paused) {
Promise.resolve(targetPlayer.play()).catch(() => {});
}
} else if (postSnap.count === 1 && postSnap.paused && !postSnap.ended) {
const videos = doc && typeof doc.getElementsByTagName === 'function'
? doc.getElementsByTagName('video')
: null;
if (videos && videos[0] && typeof videos[0].play === 'function') {
Promise.resolve(videos[0].play()).catch(() => {});
}
}
}, config.reloadPlayRetryDelayMs || 250);
return true;
}
function checkAudioWithoutVideoAnomaly(videoSnap, isLive, now) {
if (!isLive || videoSnap.count === 0) {
bufferState.anomalyCount = 0;
bufferState.prevVideoTime = 0;
return;
}
const audioAdvancing = !videoSnap.paused && !videoSnap.ended && videoSnap.currentTime > bufferState.prevVideoTime;
const videoMissingOrBlocked = (videoSnap.readyState >= 2 && videoSnap.videoWidth === 0)
|| videoSnap.offlineOverlayVisible;
const blockedByStripping = isActivelyStrippingAds && !videoSnap.offlineOverlayVisible;
if (audioAdvancing && videoMissingOrBlocked && !blockedByStripping) {
bufferState.anomalyCount += 1;
if (
bufferState.anomalyCount >= 2 &&
now - bufferState.lastAnomalyTime >= (config.anomalyCheckCooldownMs || 12000)
) {
bufferState.lastAnomalyTime = now;
bufferState.anomalyCount = 0;
diagnostics.increment('anomaliesDetected');
diagnostics.log('error', 'AUDIO_ACTIVE_VIDEO_MISSING', {
videoCount: videoSnap.count,
currentTime: videoSnap.currentTime,
readyState: videoSnap.readyState,
videoWidth: videoSnap.videoWidth,
videoHeight: videoSnap.videoHeight,
offlineOverlayVisible: videoSnap.offlineOverlayVisible
});
reloadPlayer('audio-active-video-missing', { countMetric: true });
}
} else {
bufferState.anomalyCount = 0;
}
bufferState.prevVideoTime = videoSnap.currentTime;
}
function tickOnce() {
const now = Date.now();
if (!cachedPlayerRef || !cachedPlayerRef.player || !cachedPlayerRef.player.core || !cachedPlayerRef.state) {
cachedPlayerRef = findPlayerAndState(doc);
}
const videoSnap = getVideoSnapshot(doc);
const player = cachedPlayerRef ? cachedPlayerRef.player : null;
const state = cachedPlayerRef ? cachedPlayerRef.state : null;
const isLive = Boolean(state && state.props && state.props.content && state.props.content.type === 'live');
if (bufferState.isLive && !isLive && typeof onNonLiveDetected === 'function') {
onNonLiveDetected();
}
bufferState.isLive = isLive;
if (player && state && player.core && isLive) {
const playerStateName = typeof player.getState === 'function' ? player.getState() : 'unknown';
diagnostics.setStatus({ lastPlayerState: playerStateName });
if (playerStateName === 'Playing' && videoSnap.readyState >= 3) {
bufferState.consecutiveEndedRecoveries = 0;
}
if (playerStateName === 'Ended') {
bufferState.endedTickCount += 1;
const confirmThreshold = config.endedConfirmationThreshold || 2;
const maxEnded = config.endedRecoveryMaxConsecutive || 3;
const cooldownMs = config.endedRecoveryCooldownMs || 10000;
if (
bufferState.endedTickCount >= confirmThreshold &&
bufferState.consecutiveEndedRecoveries < maxEnded &&
now - bufferState.lastEndedRecoveryTime >= cooldownMs
) {
bufferState.lastEndedRecoveryTime = now;
bufferState.consecutiveEndedRecoveries += 1;
bufferState.endedTickCount = 0;
const attempt = bufferState.consecutiveEndedRecoveries;
diagnostics.log('warn', 'LIVE_PLAYER_ENDED_RECOVERY', {
attempt,
endedTicks: confirmThreshold,
wasStripping: isActivelyStrippingAds,
readyState: videoSnap.readyState,
offlineOverlayVisible: videoSnap.offlineOverlayVisible
});
reloadPlayer('live-player-ended', { forceWhenEnded: true, countMetric: true });
}
return {
isLive,
videoSnap,
numSame: bufferState.numSame
};
}
bufferState.endedTickCount = 0;
const paused = isPlayerPaused(player, videoSnap);
const ended = Boolean(
(typeof player.getHTMLVideoElement === 'function' && player.getHTMLVideoElement()?.ended) ||
videoSnap.ended
);
if (isActivelyStrippingAds) {
const stripPos = player.core.state && player.core.state.position !== undefined
? player.core.state.position
: videoSnap.currentTime;
if (bufferState.strippingStartedAt === 0) {
bufferState.strippingStartedAt = now;
bufferState.strippingLastProgressTime = now;
}
if (stripPos !== bufferState.strippingLastPosition) {
bufferState.strippingLastPosition = stripPos;
bufferState.strippingLastProgressTime = now;
} else if (
(!paused || videoSnap.offlineOverlayVisible) &&
now - bufferState.strippingLastProgressTime >= (config.maxStrippingStallMs || 12000) &&
bufferState.lastFixTime <= now - config.bufferingMinRepeatMs
) {
diagnostics.log('warn', 'STRIPPING_STALL_TIMEOUT_RECOVERY', {
stalledMs: now - bufferState.strippingLastProgressTime,
offlineOverlayVisible: videoSnap.offlineOverlayVisible,
playerState: playerStateName
});
reloadPlayer('stripping-stall-timeout', { forceWhenEnded: true, countMetric: true });
}
}
if (
!paused &&
!ended &&
bufferState.lastFixTime <= now - config.bufferingMinRepeatMs &&
!isActivelyStrippingAds
) {
const m3u8Url = player.core.state ? player.core.state.path : null;
if (typeof m3u8Url === 'string' && m3u8Url) {
try {
const fileName = new URL(m3u8Url).pathname.split('/').pop();
if (fileName && fileName.endsWith('.m3u8')) {
const channelName = fileName.slice(0, -5);
if (bufferState.channelName !== channelName) {
bufferState.channelName = channelName;
bufferState.hasStreamStarted = false;
bufferState.numSame = 0;
}
}
} catch {
}
}
if (playerStateName === 'Playing' || (!videoSnap.paused && videoSnap.readyState >= 3)) {
bufferState.hasStreamStarted = true;
}
const position = player.core.state && player.core.state.position !== undefined
? player.core.state.position
: videoSnap.currentTime;
const bufferedPosition = player.core.state && player.core.state.bufferedPosition !== undefined
? player.core.state.bufferedPosition
: videoSnap.bufferedEnd;
const bufferDuration = typeof player.getBufferDuration === 'function'
? player.getBufferDuration()
: Math.max(0, bufferedPosition - position);
if (position !== undefined && bufferedPosition !== undefined) {
const stalled =
bufferState.hasStreamStarted &&
(!config.bufferingPrerollCheckEnabled || position > config.bufferingPrerollCheckOffsetSec) &&
(bufferState.position === position || bufferDuration < config.bufferingDangerZoneSec) &&
bufferState.bufferedPosition === bufferedPosition &&
bufferState.bufferDuration >= bufferDuration &&
(position !== 0 || bufferedPosition !== 0 || bufferDuration !== 0);
if (stalled) {
bufferState.numSame += 1;
if (bufferState.numSame >= config.bufferingSameStateThreshold) {
diagnostics.log('warn', 'BUFFER_STALL_RECOVERY', {
position,
bufferedPosition,
bufferDuration
});
bufferState.lastFixTime = now;
bufferState.numSame = 0;
if (config.bufferingReloadInsteadOfPausePlay) {
reloadPlayer('buffer-stall', { countMetric: true });
} else {
pauseResumePlayer();
}
}
} else {
bufferState.numSame = 0;
}
bufferState.position = position;
bufferState.bufferedPosition = bufferedPosition;
bufferState.bufferDuration = bufferDuration;
} else {
bufferState.numSame = 0;
}
}
checkAudioWithoutVideoAnomaly(videoSnap, isLive, now);
} else if (isLive) {
checkAudioWithoutVideoAnomaly(videoSnap, isLive, now);
}
return {
isLive,
videoSnap,
numSame: bufferState.numSame
};
}
function scheduleNext() {
if (!running) {
return;
}
pollTimer = setTimeout(() => {
try {
tickOnce();
} catch (err) {
cachedPlayerRef = null;
diagnostics.log('error', 'RECOVERY_MONITOR_ERROR', {
error: err && err.message ? err.message : String(err)
});
}
scheduleNext();
}, config.bufferingPollMs || 600);
}
return {
start() {
if (running || !config.bufferingFixEnabled) {
return;
}
running = true;
diagnostics.setStatus({ recoveryRunning: true });
scheduleNext();
},
stop() {
running = false;
if (pollTimer) {
clearTimeout(pollTimer);
pollTimer = null;
}
if (pendingPlayTimer) {
clearTimeout(pendingPlayTimer);
pendingPlayTimer = null;
}
diagnostics.setStatus({ recoveryRunning: false });
},
tickOnce,
pauseResumePlayer,
reloadPlayer,
setStrippingState(stripping) {
const next = Boolean(stripping);
if (next && !isActivelyStrippingAds) {
const now = Date.now();
bufferState.strippingStartedAt = now;
bufferState.strippingLastProgressTime = now;
} else if (!next) {
bufferState.strippingStartedAt = 0;
bufferState.strippingLastProgressTime = 0;
}
isActivelyStrippingAds = next;
},
markTabFocused() {
if (!bufferState.hasStreamStarted) {
bufferState.hasStreamStarted = true;
}
}
};
}
function installVisibilityGuard({ doc, win, diagnostics, onTabFocused }) {
if (!doc || typeof doc.addEventListener !== 'function') {
return { uninstall() {} };
}
const docProto = typeof Document !== 'undefined' && Document.prototype ? Document.prototype : null;
const origVisibilityDesc = Object.getOwnPropertyDescriptor(doc, 'visibilityState')
|| (docProto ? Object.getOwnPropertyDescriptor(docProto, 'visibilityState') : null);
const origHiddenDesc = Object.getOwnPropertyDescriptor(doc, 'hidden')
|| (docProto ? Object.getOwnPropertyDescriptor(docProto, 'hidden') : null);
let wasVideoPlaying = true;
const isChromium = Boolean(win && typeof win.chrome !== 'undefined');
function readActualHidden() {
try {
if (origHiddenDesc && typeof origHiddenDesc.get === 'function') {
return Boolean(origHiddenDesc.get.call(doc));
}
} catch {
}
return false;
}
try {
Object.defineProperty(doc, 'visibilityState', {
configurable: true,
get() {
return 'visible';
}
});
} catch {
}
try {
Object.defineProperty(doc, 'hidden', {
configurable: true,
get() {
return false;
}
});
} catch {
}
const onVisibilityChange = (event) => {
try {
const videos = typeof doc.getElementsByTagName === 'function'
? doc.getElementsByTagName('video')
: null;
if (videos && videos.length > 0) {
const video = videos[0];
if (readActualHidden()) {
wasVideoPlaying = !video.paused && !video.ended;
} else {
if (typeof onTabFocused === 'function') {
onTabFocused();
}
if (isChromium && wasVideoPlaying && !video.ended && video.paused && video.muted) {
Promise.resolve(video.play()).catch(() => {});
}
}
}
} catch {
}
if (event) {
if (typeof event.preventDefault === 'function') event.preventDefault();
if (typeof event.stopPropagation === 'function') event.stopPropagation();
if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
}
};
const events = ['visibilitychange', 'webkitvisibilitychange', 'mozvisibilitychange'];
for (const evtName of events) {
doc.addEventListener(evtName, onVisibilityChange, true);
}
diagnostics.setStatus({ visibilityHooked: true });
return {
uninstall() {
for (const evtName of events) {
doc.removeEventListener(evtName, onVisibilityChange, true);
}
try {
if (origVisibilityDesc) {
Object.defineProperty(doc, 'visibilityState', origVisibilityDesc);
} else {
delete doc.visibilityState;
}
} catch {
}
try {
if (origHiddenDesc) {
Object.defineProperty(doc, 'hidden', origHiddenDesc);
} else {
delete doc.hidden;
}
} catch {
}
diagnostics.setStatus({ visibilityHooked: false });
}
};
}
function createStatusOverlay(doc) {
let overlayEl = null;
let textEl = null;
function ensureMounted() {
if (!doc || typeof doc.querySelector !== 'function' || typeof doc.createElement !== 'function') {
return false;
}
const playerRoot = doc.querySelector('.video-player');
if (!playerRoot) {
return false;
}
if (!overlayEl || !overlayEl.isConnected) {
overlayEl = playerRoot.querySelector('.nexstream-overlay');
if (!overlayEl) {
overlayEl = doc.createElement('div');
overlayEl.className = 'nexstream-overlay';
const notice = doc.createElement('div');
notice.className = 'nexstream-notice';
notice.style.color = '#e8eaed';
notice.style.backgroundColor = 'rgba(12, 12, 14, 0.84)';
notice.style.border = '1px solid rgba(255, 255, 255, 0.14)';
notice.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
notice.style.position = 'absolute';
notice.style.top = '8px';
notice.style.left = '8px';
notice.style.padding = '4px 8px';
notice.style.borderRadius = '4px';
notice.style.fontSize = '12px';
notice.style.zIndex = '9999';
notice.style.pointerEvents = 'none';
textEl = doc.createElement('span');
notice.appendChild(textEl);
overlayEl.appendChild(notice);
overlayEl.style.display = 'none';
playerRoot.appendChild(overlayEl);
} else {
textEl = overlayEl.querySelector('span');
}
}
return Boolean(overlayEl && textEl);
}
return {
update(data) {
if (!data || !data.hasAds) {
if (overlayEl) {
overlayEl.style.display = 'none';
}
return;
}
if (!ensureMounted()) {
return;
}
const midrollLabel = data.isMidroll ? ' midroll' : '';
const stripLabel = data.isStrippingAdSegments ? ' (stripping)' : '';
textEl.textContent = `NEXSTREAM: blocking${midrollLabel} ads${stripLabel}`;
overlayEl.style.display = 'block';
},
destroy() {
if (overlayEl && typeof overlayEl.remove === 'function') {
overlayEl.remove();
}
overlayEl = null;
textEl = null;
}
};
}
function installLocalStorageCache(globalObj, diagnostics) {
const state = {
hookFailed: false,
uninstall() {}
};
try {
const storage = globalObj.localStorage;
if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
state.hookFailed = true;
return state;
}
const cached = new Map();
for (const key of PRESERVED_STORAGE_KEYS) {
cached.set(key, storage.getItem(key));
}
const realSetItem = storage.setItem;
const realGetItem = storage.getItem;
storage.setItem = function(key, value) {
if (cached.has(key)) {
cached.set(key, value);
}
return realSetItem.apply(this, arguments);
};
storage.getItem = function(key) {
if (cached.has(key)) {
return cached.get(key);
}
return realGetItem.apply(this, arguments);
};
if (!storage.getItem.toString().includes('cached')) {
state.hookFailed = true;
}
state.uninstall = () => {
try {
storage.setItem = realSetItem;
storage.getItem = realGetItem;
} catch {
}
};
} catch (err) {
state.hookFailed = true;
diagnostics.log('debug', 'LOCALSTORAGE_HOOK_UNAVAILABLE', {
error: err && err.message ? err.message : String(err)
});
}
return state;
}
function initNexstream({
rawMode = '',
rawLogLevel = '',
globalObj = globalThis,
doc = typeof document !== 'undefined' ? document : null,
buildWorkerBlobCode,
ruleActivated = true,
configOverrides = {}
} = {}) {
if (doc && doc.location && typeof doc.location.hostname === 'string' && doc.location.hostname) {
if (!/(^|\.)twitch\.tv$/.test(doc.location.hostname)) {
return { started: false, reason: 'non-twitch-hostname' };
}
}
const guard = acquireSingletonGuard(globalObj, NEXSTREAM_VERSION, NEXSTREAM_PROTOCOL_VERSION);
if (!guard.acquired) {
return { started: false, reason: guard.reason, existingVersion: guard.existingVersion };
}
const config = resolveConfig(rawMode, rawLogLevel, configOverrides);
const diagnostics = createDiagnostics({
logLevel: config.logLevel,
maxEvents: config.diagnosticsMaxEvents,
ruleActivated,
mode: config.mode
});
const runtime = createRuntimeState(config.fallbackTokenHash);
diagnostics.log('info', 'NEXSTREAM_INITIALIZED', {
version: NEXSTREAM_VERSION,
mode: config.mode,
logLevel: config.logLevel
});
const overlay = createStatusOverlay(doc);
const storageState = installLocalStorageCache(globalObj, diagnostics);
let workerHookHandle = null;
const recovery = createPlayerRecovery({
globalObj,
doc,
config,
diagnostics,
localStorageState: storageState,
onTriggeredReload() {
if (workerHookHandle) {
workerHookHandle.broadcast('TriggeredPlayerReload', true);
}
},
onNonLiveDetected() {
overlay.update({ hasAds: false });
}
});
const fetchHandle = installFetchInterceptor({
globalObj,
config,
diagnostics,
privateHeaders: runtime.privateHeaders,
onHashDiscovered(newHash) {
if (runtime.discoveredTokenHash !== newHash) {
runtime.discoveredTokenHash = newHash;
diagnostics.log('info', 'GQL_TOKEN_HASH_DISCOVERED', {
hashPrefix: newHash.slice(0, 8)
});
}
}
});
const workerBridge = createMainWorkerBridge({
realFetch: fetchHandle.realFetch || globalObj.fetch,
privateHeaders: runtime.privateHeaders,
getTokenHash: () => runtime.discoveredTokenHash,
config,
diagnostics
});
if (typeof buildWorkerBlobCode === 'function') {
workerHookHandle = installWorkerHook({
globalObj,
config,
diagnostics,
activeWorkers: runtime.activeWorkers,
workerBridge,
buildWorkerBlobCode,
onWorkerEvent(msg) {
if (msg.key === 'UpdateAdBlockBanner') {
recovery.setStrippingState(msg.isStrippingAdSegments);
overlay.update(msg);
} else if (msg.key === 'PauseResumePlayer') {
recovery.pauseResumePlayer();
} else if (msg.key === 'ReloadPlayer') {
recovery.reloadPlayer(msg.reason || 'worker-request');
}
}
});
}
let visibilityHandle = { uninstall() {} };
const attachDomHooks = () => {
visibilityHandle = installVisibilityGuard({
doc,
win: globalObj,
diagnostics,
onTabFocused: () => recovery.markTabFocused()
});
};
if (doc) {
if (
doc.readyState === 'complete' ||
doc.readyState === 'loaded' ||
doc.readyState === 'interactive'
) {
attachDomHooks();
} else if (typeof globalObj.addEventListener === 'function') {
const onDomReady = () => {
globalObj.removeEventListener('DOMContentLoaded', onDomReady);
attachDomHooks();
};
globalObj.addEventListener('DOMContentLoaded', onDomReady);
runtime.cleanupCallbacks.push(() => {
globalObj.removeEventListener('DOMContentLoaded', onDomReady);
});
}
}
recovery.start();
function destroy() {
recovery.stop();
visibilityHandle.uninstall();
if (workerHookHandle) {
workerHookHandle.uninstall();
}
fetchHandle.uninstall();
storageState.uninstall();
overlay.destroy();
for (const cb of runtime.cleanupCallbacks) {
try {
cb();
} catch {
}
}
guard.release();
}
guard.setDestroy(destroy);
const diagApi = Object.freeze({
version: NEXSTREAM_VERSION,
getSummary: () => diagnostics.getSummary(),
getEvents: () => diagnostics.getEvents(),
exportReport: () => diagnostics.exportReport(),
setLogLevel: (lvl) => diagnostics.setLevel(lvl),
clearLogs: () => diagnostics.clear(),
simulateAds: (depth) => {
if (workerHookHandle) {
workerHookHandle.broadcast('SimulateAds', depth);
}
},
toggleStripAll: () => {
if (workerHookHandle) {
workerHookHandle.broadcast('AllSegmentsAreAdSegments', true);
}
},
destroy
});
try {
Object.defineProperty(globalObj, '__nexstreamDiag', {
value: diagApi,
configurable: true,
enumerable: false,
writable: false
});
} catch {
globalObj.__nexstreamDiag = diagApi;
}
return {
started: true,
config,
diagnostics,
recovery,
diagApi,
destroy
};
}
 function __nexstreamWorkerBundle(workerScope, initPayload) {
  'use strict';
const NEXSTREAM_VERSION = '0.1.4';
const NEXSTREAM_PROTOCOL_VERSION = 1;
const GQL_ENDPOINT = 'https://gql.twitch.tv/gql';
const USHER_HOST = 'https://usher.ttvnw.net';
const DEFAULT_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';
const DEFAULT_PLAYBACK_TOKEN_HASH =
'ed230aa1e33e07eebb8928504583da78a5173989fadfb1ac94be06a04f3cdbe9';
const ALLOWED_BACKUP_PLAYER_TYPES = Object.freeze([
'embed',
'popout',
'autoplay'
]);
const DEFAULT_FORCE_PLAYER_TYPE = 'popout';
const DEFAULT_FALLBACK_PLAYER_TYPE = 'embed';
const SKIP_FORCE_PLAYER_TYPES = Object.freeze([
'picture-by-picture',
'frontpage'
]);
const AD_SIGNIFIERS = Object.freeze([
'stitched-ad',
'twitch-stitched-ad',
'stitched'
]);
const MIDROLL_SIGNIFIERS = Object.freeze([
'"MIDROLL"',
'"midroll"'
]);
const DUMMY_AVC_MP4_DATA_URI =
'data:video/mp4;base64,AAAAKGZ0eXBtcDQyAAAAAWlzb21tcDQyZGFzaGF2YzFpc282aGxzZgAABEltb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAYagAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAABqHRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAURtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAALuAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAFNvdW5kSGFuZGxlcgAAAADvbWluZgAAABBzbWhkAAAAAAAAAAAAAAAkZGluZgAAABxkcmVmAAAAAAAAAAEAAAAMdXJsIAAAAAEAAACzc3RibAAAAGdzdHNkAAAAAAAAAAEAAABXbXA0YQAAAAAAAAABAAAAAAAAAAAAAgAQAAAAALuAAAAAAAAzZXNkcwAAAAADgICAIgABAASAgIAUQBUAAAAAAAAAAAAAAAWAgIACEZAGgICAAQIAAAAQc3R0cwAAAAAAAAAAAAAAEHN0c2MAAAAAAAAAAAAAABRzdHN6AAAAAAAAAAAAAAAAAAAAEHN0Y28AAAAAAAAAAAAAAeV0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAoAAAAFoAAAAAAGBbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAA9CQAAAAABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABLG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAOxzdGJsAAAAoHN0c2QAAAAAAAAAAQAAAJBhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAoABaABIAAAASAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGP//AAAAOmF2Y0MBTUAe/+EAI2dNQB6WUoFAX/LgLUBAQFAAAD6AAA6mDgAAHoQAA9CW7y4KAQAEaOuPIAAAABBzdHRzAAAAAAAAAAAAAAAQc3RzYwAAAAAAAAAAAAAAFHN0c3oAAAAAAAAAAAAAAAAAAAAQc3RjbwAAAAAAAAAAAAAASG12ZXgAAAAgdHJleAAAAAAAAAABAAAAAQAAAC4AAAAAAoAAAAAAACB0cmV4AAAAAAAAAAIAAAABAACCNQAAAAACQAAA';
const PRESERVED_STORAGE_KEYS = Object.freeze([
'video-quality',
'video-muted',
'volume',
'lowLatencyModeEnabled',
'persistenceEnabled'
]);
const CHANNEL_NAME_REGEX = /^[a-zA-Z0-9_]{1,64}$/;
const LEVEL_WEIGHT = Object.freeze({
silent: 0,
error: 1,
warn: 2,
info: 3,
debug: 4
});
const SENSITIVE_KEY_PATTERN = /^(authorization|client-integrity|cookie|set-cookie|x-device-id|device-id|auth-token|token|sig|signature)$/i;
function redactSensitive(value, depth = 0) {
if (depth > 6) {
return '[TRUNCATED]';
}
if (typeof value === 'string') {
return value
.replace(/(OAuth\s+|Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]')
.replace(/([?&](?:sig|token|auth_token|oauth_token)=)[^&\s]+/gi, '$1[REDACTED]')
.replace(/("(?:Authorization|Client-Integrity|X-Device-Id|Device-ID|Cookie|token|sig|signature)"\s*:\s*")[^"]+(")/gi, '$1[REDACTED]$2');
}
if (value == null || typeof value !== 'object') {
return value;
}
if (value instanceof Error) {
return {
name: value.name,
message: redactSensitive(value.message, depth + 1)
};
}
if (Array.isArray(value)) {
return value.map((item) => redactSensitive(item, depth + 1));
}
const sanitized = {};
for (const key of Object.keys(value)) {
if (SENSITIVE_KEY_PATTERN.test(key)) {
sanitized[key] = value[key] ? '[REDACTED]' : null;
} else {
sanitized[key] = redactSensitive(value[key], depth + 1);
}
}
return sanitized;
}
function createDiagnostics(options = {}) {
let level = LEVEL_WEIGHT[options.logLevel] !== undefined ? options.logLevel : 'warn';
const maxEvents = Number.isFinite(options.maxEvents) && options.maxEvents > 0 ? options.maxEvents : 300;
const onRecord = typeof options.onRecord === 'function' ? options.onRecord : null;
const onIncrement = typeof options.onIncrement === 'function' ? options.onIncrement : null;
const onStatus = typeof options.onStatus === 'function' ? options.onStatus : null;
const sink = typeof options.sink === 'function' ? options.sink : (lvl, msg, data) => {
if (typeof console === 'undefined') {
return;
}
const fn = lvl === 'error' ? console.error : lvl === 'warn' ? console.warn : console.log;
if (typeof fn === 'function') {
if (data !== undefined) {
fn(`[NEXSTREAM] ${msg}`, data);
} else {
fn(`[NEXSTREAM] ${msg}`);
}
}
};
const events = [];
const counters = {
errors: 0,
warnings: 0,
adsDetected: 0,
backupsSucceeded: 0,
backupsFailed: 0,
segmentsStripped: 0,
reloadsTriggered: 0,
anomaliesDetected: 0,
gqlBatchesPreserved: 0
};
const status = {
initializedAt: Date.now(),
ruleActivated: Boolean(options.ruleActivated),
mode: options.mode || 'swap',
workerHooked: false,
fetchHooked: false,
visibilityHooked: false,
recoveryRunning: false,
lastError: null,
lastPlayerState: 'unknown',
lastCodecFamily: 'unknown',
lastBackupPlayerType: null
};
function shouldEmit(targetLevel) {
const w = LEVEL_WEIGHT[targetLevel] ?? LEVEL_WEIGHT.info;
const currentW = LEVEL_WEIGHT[level] ?? LEVEL_WEIGHT.warn;
return w > 0 && w <= currentW;
}
function log(targetLevel, event, details) {
const normalizedLevel = LEVEL_WEIGHT[targetLevel] !== undefined ? targetLevel : 'info';
const safeDetails = details === undefined ? undefined : redactSensitive(details);
const entry = {
ts: new Date().toISOString(),
level: normalizedLevel,
event: String(event),
...(safeDetails !== undefined ? { details: safeDetails } : {})
};
events.push(entry);
if (events.length > maxEvents) {
events.shift();
}
if (normalizedLevel === 'error') {
counters.errors += 1;
status.lastError = entry;
} else if (normalizedLevel === 'warn') {
counters.warnings += 1;
}
if (onRecord) {
onRecord(entry);
}
if (shouldEmit(normalizedLevel)) {
sink(normalizedLevel, `${entry.event}`, safeDetails);
}
return entry;
}
return {
log,
increment(counterName, amount = 1) {
if (Object.prototype.hasOwnProperty.call(counters, counterName)) {
counters[counterName] += amount;
if (onIncrement) {
onIncrement(counterName, amount);
}
}
},
setStatus(patch) {
if (patch && typeof patch === 'object') {
const safePatch = redactSensitive(patch);
Object.assign(status, safePatch);
if (onStatus) {
onStatus(safePatch);
}
}
},
setLevel(newLevel) {
if (LEVEL_WEIGHT[newLevel] !== undefined) {
level = newLevel;
return true;
}
return false;
},
getLevel() {
return level;
},
getEvents() {
return events.slice();
},
getSummary() {
return {
status: { ...status },
counters: { ...counters },
eventCount: events.length,
logLevel: level
};
},
exportReport() {
return JSON.stringify({
generatedAt: new Date().toISOString(),
summary: this.getSummary(),
events: this.getEvents()
}, null, 2);
},
clear() {
events.length = 0;
}
};
}
function parseAttributes(line) {
if (typeof line !== 'string' || !line) {
return {};
}
const colonIdx = line.indexOf(':');
const attrPart = line.startsWith('#') && colonIdx !== -1 ? line.slice(colonIdx + 1) : line;
const result = {};
const regex = /([A-Z0-9_-]+)=("([^"]*)"|[^,]*)/gi;
let match;
while ((match = regex.exec(attrPart)) !== null) {
const key = match[1];
const rawVal = match[2];
if (match[3] !== undefined) {
result[key] = match[3];
} else {
const num = Number(rawVal);
result[key] = rawVal !== '' && !Number.isNaN(num) ? num : rawVal;
}
}
return result;
}
function classifyCodecFamily(codecsStr, mediaVideoAttr) {
if (mediaVideoAttr === 'audio_only') {
return 'audio-only';
}
if (typeof codecsStr !== 'string' || !codecsStr.trim()) {
return 'unknown';
}
const lower = codecsStr.toLowerCase();
if (lower.includes('hev') || lower.includes('hvc')) {
return 'hevc';
}
if (lower.includes('av01') || /\bav0\b/.test(lower) || lower.startsWith('av0')) {
return 'av1';
}
if (lower.includes('avc')) {
return 'avc';
}
if ((lower.includes('mp4a') || lower.includes('opus')) && !lower.includes('vp')) {
return 'audio-only';
}
return 'unknown';
}
function getServerTimeFromM3u8(encodingsM3u8, isV2Api = false) {
if (typeof encodingsM3u8 !== 'string' || !encodingsM3u8) {
return null;
}
if (isV2Api) {
const matches = encodingsM3u8.match(/#EXT-X-SESSION-DATA:DATA-ID="SERVER-TIME",VALUE="([^"]+)"/);
return matches && matches.length > 1 ? matches[1] : null;
}
const matches = encodingsM3u8.match(/SERVER-TIME="([0-9.]+)"/);
return matches && matches.length > 1 ? matches[1] : null;
}
function replaceServerTimeInM3u8(encodingsM3u8, newServerTime, isV2Api = false) {
if (typeof encodingsM3u8 !== 'string' || !newServerTime) {
return encodingsM3u8;
}
if (isV2Api) {
return encodingsM3u8.replace(
/(#EXT-X-SESSION-DATA:DATA-ID="SERVER-TIME",VALUE=")[^"]+(")/,
`$1${newServerTime}$2`
);
}
return encodingsM3u8.replace(/(SERVER-TIME=")[0-9.]+"/, `$1${newServerTime}"`);
}
function parseResolutionPixels(resolution) {
if (typeof resolution !== 'string' || !resolution.includes('x')) {
return null;
}
const [w, h] = resolution.split('x').map(Number);
if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
return null;
}
return { width: w, height: h, area: w * h };
}
function parseMasterPlaylist(masterText, isV2Api = false) {
const safeText = typeof masterText === 'string' ? masterText : '';
const lines = safeText.replaceAll('\r', '').split('\n');
const variants = [];
const audioOnlyUrls = [];
let hasHevc = false;
let hasAv1 = false;
for (let i = 0; i < lines.length - 1; i++) {
const line = lines[i];
const nextLine = lines[i + 1] ? lines[i + 1].trim() : '';
if (!line.startsWith('#EXT-X-STREAM-INF') || !nextLine.includes('.m3u8')) {
continue;
}
const attrs = parseAttributes(line);
const resolution = typeof attrs.RESOLUTION === 'string' ? attrs.RESOLUTION : null;
const codecs = typeof attrs.CODECS === 'string' ? attrs.CODECS : '';
const frameRate = attrs['FRAME-RATE'] !== undefined ? Number(attrs['FRAME-RATE']) : null;
const videoAttr = typeof attrs.VIDEO === 'string' ? attrs.VIDEO : null;
const codecFamily = classifyCodecFamily(codecs, videoAttr);
if (codecFamily === 'hevc') {
hasHevc = true;
} else if (codecFamily === 'av1') {
hasAv1 = true;
}
const variant = {
lineIndex: i,
urlLineIndex: i + 1,
resolution,
frameRate: Number.isFinite(frameRate) ? frameRate : null,
codecs,
codecFamily,
videoAttr,
isAudioOnly: codecFamily === 'audio-only' || videoAttr === 'audio_only' || !resolution,
url: nextLine
};
variants.push(variant);
if (variant.isAudioOnly) {
audioOnlyUrls.push(nextLine);
}
}
return {
isV2Api,
serverTime: getServerTimeFromM3u8(safeText, isV2Api),
variants,
audioOnlyUrls,
hasHevc,
hasAv1,
lines
};
}
function buildCodecSafeMasterM3u8(masterText, variants) {
if (typeof masterText !== 'string' || !Array.isArray(variants) || variants.length === 0) {
return null;
}
const avcVariants = variants.filter((v) => !v.isAudioOnly && v.codecFamily === 'avc' && v.resolution);
if (avcVariants.length === 0) {
return null;
}
const needsRemap = variants.some((v) => v.codecFamily === 'hevc' || v.codecFamily === 'av1');
if (!needsRemap) {
return null;
}
const lines = masterText.replaceAll('\r', '').split('\n');
let modified = false;
for (const v of variants) {
if (v.codecFamily !== 'hevc' && v.codecFamily !== 'av1') {
continue;
}
const targetRes = parseResolutionPixels(v.resolution);
if (!targetRes) {
continue;
}
let bestAvc = avcVariants[0];
let bestDiff = Infinity;
for (const cand of avcVariants) {
const candRes = parseResolutionPixels(cand.resolution);
if (!candRes) {
continue;
}
const areaDiff = Math.abs(candRes.area - targetRes.area);
const fpsPenalty = v.frameRate && cand.frameRate && v.frameRate !== cand.frameRate ? 1 : 0;
const score = areaDiff * 10 + fpsPenalty;
if (score < bestDiff) {
bestDiff = score;
bestAvc = cand;
}
}
if (lines[v.lineIndex] && lines[v.urlLineIndex] !== undefined) {
lines[v.lineIndex] = lines[v.lineIndex].replace(/CODECS="[^"]+"/, `CODECS="${bestAvc.codecs}"`);
lines[v.urlLineIndex] = bestAvc.url + ' '.repeat(v.urlLineIndex);
modified = true;
}
}
return modified ? lines.join('\n') : null;
}
function getStreamUrlForResolution(encodingsM3u8, targetInfo, options = {}) {
if (typeof encodingsM3u8 !== 'string' || !encodingsM3u8) {
return null;
}
const parsed = parseMasterPlaylist(encodingsM3u8, Boolean(options.isV2Api));
const videoVariants = parsed.variants.filter((v) => !v.isAudioOnly && v.resolution);
const pool = options.preferAvc
? (videoVariants.filter((v) => v.codecFamily === 'avc').length > 0
? videoVariants.filter((v) => v.codecFamily === 'avc')
: videoVariants)
: videoVariants;
if (pool.length === 0) {
return parsed.variants.length > 0 ? parsed.variants[0].url : null;
}
const targetRes = targetInfo && targetInfo.resolution ? parseResolutionPixels(targetInfo.resolution) : null;
if (!targetRes) {
return pool[0].url;
}
let matchedResUrl = null;
let matchedFrameRate = false;
let closestUrl = null;
let closestDiff = Infinity;
for (const v of pool) {
if (v.resolution === targetInfo.resolution) {
const fpsMatch = targetInfo.frameRate != null && v.frameRate === targetInfo.frameRate;
if (!matchedResUrl || (!matchedFrameRate && fpsMatch)) {
matchedResUrl = v.url;
matchedFrameRate = fpsMatch;
if (matchedFrameRate) {
return matchedResUrl;
}
}
}
const vPixels = parseResolutionPixels(v.resolution);
if (vPixels) {
const diff = Math.abs(vPixels.area - targetRes.area);
if (diff < closestDiff) {
closestDiff = diff;
closestUrl = v.url;
}
}
}
return matchedResUrl || closestUrl || pool[0].url;
}
function findNextSegmentUri(lines, extinfIndex) {
for (let j = extinfIndex + 1; j < lines.length; j++) {
const candidate = lines[j].trim();
if (!candidate) {
continue;
}
if (candidate.startsWith('#')) {
if (candidate.startsWith('#EXTINF') || candidate.startsWith('#EXT-X-ENDLIST')) {
return null;
}
continue;
}
return candidate;
}
return null;
}
function detectAdState(mediaPlaylistText, config = {}) {
if (typeof mediaPlaylistText !== 'string' || !mediaPlaylistText) {
return {
hasAds: false,
isMidroll: false,
isPreroll: false,
adSegmentUrls: [],
liveSegmentUrls: [],
lastSegmentIsLive: false,
matchedReason: null
};
}
const lines = mediaPlaylistText.replaceAll('\r', '').split('\n');
const signifiers = Array.isArray(config.adSignifiers) && config.adSignifiers.length > 0
? config.adSignifiers
: AD_SIGNIFIERS;
const midrollSignifiers = Array.isArray(config.midrollSignifiers) && config.midrollSignifiers.length > 0
? config.midrollSignifiers
: MIDROLL_SIGNIFIERS;
let matchedReason = null;
let isMidroll = false;
let lastSegmentIsLive = false;
const adSegmentUrls = [];
const liveSegmentUrls = [];
for (let i = 0; i < lines.length; i++) {
const line = lines[i];
if (!matchedReason) {
for (const sig of signifiers) {
if (line.includes(sig)) {
matchedReason = sig;
break;
}
}
}
if (!isMidroll) {
for (const midSig of midrollSignifiers) {
if (line.includes(midSig)) {
isMidroll = true;
break;
}
}
}
if (line.startsWith('#EXTINF')) {
const segUrl = findNextSegmentUri(lines, i);
if (segUrl) {
const isLiveSeg = line.includes(',live');
lastSegmentIsLive = isLiveSeg;
if (isLiveSeg) {
liveSegmentUrls.push(segUrl);
} else {
adSegmentUrls.push(segUrl);
}
}
}
}
const simulated = Number(config.simulatedAdsDepth || 0) > 0;
const hasAds = Boolean(matchedReason) || simulated;
return {
hasAds,
isMidroll: hasAds && isMidroll,
isPreroll: hasAds && !isMidroll,
adSegmentUrls,
liveSegmentUrls,
lastSegmentIsLive,
matchedReason: matchedReason || (simulated ? 'simulated' : null)
};
}
function createAdSegmentCache(options = {}) {
const ttlMs = Number.isFinite(options.ttlMs) && options.ttlMs > 0 ? options.ttlMs : 120000;
const maxEntries = Number.isFinite(options.maxEntries) && options.maxEntries > 0 ? options.maxEntries : 500;
const map = new Map();
function prune(now = Date.now()) {
for (const [key, entry] of map.entries()) {
if (now - entry.addedAt > ttlMs) {
map.delete(key);
}
}
while (map.size > maxEntries) {
const oldestKey = map.keys().next().value;
if (oldestKey === undefined) {
break;
}
map.delete(oldestKey);
}
}
return {
set(url, meta = {}, now = Date.now()) {
if (typeof url !== 'string' || !url) {
return;
}
if (map.has(url)) {
map.delete(url);
}
map.set(url, {
addedAt: now,
canUseAvcDummy: meta.canUseAvcDummy !== false,
codecFamily: meta.codecFamily || 'unknown'
});
prune(now);
},
get(url, now = Date.now()) {
const entry = map.get(url);
if (!entry) {
return null;
}
if (now - entry.addedAt > ttlMs) {
map.delete(url);
return null;
}
return entry;
},
has(url, now = Date.now()) {
return this.get(url, now) !== null;
},
prune,
clear() {
map.clear();
},
size() {
return map.size;
}
};
}
function stripAdSegments(textStr, options = {}) {
if (typeof textStr !== 'string' || !textStr) {
return {
playlist: textStr,
hasStrippedAdSegments: false,
newlyStrippedCount: 0,
codecMismatch: false
};
}
const {
stripAllSegments = false,
allSegmentsAreAdSegments = false,
adSegmentCache = null,
codecFamily = 'unknown',
now = Date.now()
} = options;
const canUseAvcDummy = codecFamily === 'avc' || codecFamily === 'unknown';
const codecMismatch = !canUseAvcDummy && (stripAllSegments || codecFamily === 'hevc' || codecFamily === 'av1');
const lines = textStr.replaceAll('\r', '').split('\n');
const replacementAdUrl = 'https://twitch.tv';
let matchedAdSegmentCount = 0;
let newlyStrippedCount = 0;
for (let i = 0; i < lines.length; i++) {
let line = lines[i];
const sanitized = line
.replaceAll(/(X-TV-TWITCH-AD-URL=")(?:[^"]*)(")/g, `$1${replacementAdUrl}$2`)
.replaceAll(/(X-TV-TWITCH-AD-CLICK-TRACKING-URL=")(?:[^"]*)(")/g, `$1${replacementAdUrl}$2`);
if (sanitized !== line) {
lines[i] = sanitized;
line = sanitized;
}
if (line.startsWith('#EXTINF')) {
const isLiveSeg = line.includes(',live');
if (!isLiveSeg || stripAllSegments || allSegmentsAreAdSegments) {
const segmentUrl = findNextSegmentUri(lines, i);
if (segmentUrl) {
matchedAdSegmentCount += 1;
if (adSegmentCache) {
if (!adSegmentCache.has(segmentUrl, now)) {
newlyStrippedCount += 1;
}
adSegmentCache.set(segmentUrl, { canUseAvcDummy, codecFamily }, now);
} else {
newlyStrippedCount += 1;
}
}
}
}
}
const hasStrippedAdSegments = matchedAdSegmentCount > 0;
if (hasStrippedAdSegments) {
for (let i = 0; i < lines.length; i++) {
if (lines[i].startsWith('#EXT-X-TWITCH-PREFETCH:')) {
lines[i] = '';
}
}
}
if (adSegmentCache) {
adSegmentCache.prune(now);
}
return {
playlist: lines.join('\n'),
hasStrippedAdSegments,
newlyStrippedCount,
codecMismatch
};
}
function extractChannelNameFromUsherUrl(urlStr) {
try {
const pathname = new URL(urlStr).pathname;
const match = pathname.match(/([^/]+)(?=\.\w+$)/);
return match ? match[1] : null;
} catch {
return null;
}
}
function getFirstVariantUrl(masterText) {
if (typeof masterText !== 'string') {
return null;
}
const match = masterText.match(/^https?:\/\/[^\s]+\.m3u8[^\s]*$/m);
return match ? match[0].trim() : null;
}
function isM3u8Url(urlStr) {
if (urlStr.endsWith('.m3u8') || urlStr.endsWith('m3u8')) {
return true;
}
try {
return new URL(urlStr).pathname.endsWith('.m3u8');
} catch {
return false;
}
}
function hasEndlistTag(m3u8Text) {
return typeof m3u8Text === 'string' && /^#EXT-X-ENDLIST\b/m.test(m3u8Text);
}
function generateSessionId() {
const hex = '0123456789abcdef';
let out = '';
for (let i = 0; i < 32; i++) {
out += hex.charAt(Math.floor(Math.random() * hex.length));
}
return out;
}
function summarizePlaylistStructure(m3u8Text) {
if (typeof m3u8Text !== 'string' || !m3u8Text) {
return {
extinfCount: 0,
liveExtinfCount: 0,
nonLiveExtinfCount: 0,
partCount: 0,
dateRangeCount: 0,
hasMap: false,
hasEndlist: false
};
}
const lines = m3u8Text.replaceAll('\r', '').split('\n');
let extinfCount = 0;
let liveExtinfCount = 0;
let nonLiveExtinfCount = 0;
let partCount = 0;
let dateRangeCount = 0;
let hasMap = false;
let hasEndlist = false;
for (const line of lines) {
if (line.startsWith('#EXTINF')) {
extinfCount += 1;
if (line.includes(',live')) {
liveExtinfCount += 1;
} else {
nonLiveExtinfCount += 1;
}
} else if (line.startsWith('#EXT-X-PART:')) {
partCount += 1;
} else if (line.startsWith('#EXT-X-DATERANGE:')) {
dateRangeCount += 1;
} else if (line.startsWith('#EXT-X-MAP:')) {
hasMap = true;
} else if (/^#EXT-X-ENDLIST\b/.test(line)) {
hasEndlist = true;
}
}
return {
extinfCount,
liveExtinfCount,
nonLiveExtinfCount,
partCount,
dateRangeCount,
hasMap,
hasEndlist
};
}
function createStreamSwapper({
config,
diagnostics,
fetchFn,
requestBackupToken,
notifyMain
}) {
const streamInfos = new Map();
const streamInfosByUrl = new Map();
const inFlightMedia = new Map();
const adSegmentCache = createAdSegmentCache({
ttlMs: config.adSegmentCacheTtlMs,
maxEntries: config.adSegmentCacheMaxEntries
});
let allSegmentsAreAdSegments = false;
let hasTriggeredPlayerReload = false;
function pruneChannelsIfNeeded() {
const maxChannels = config.maxTrackedChannels || 10;
while (streamInfos.size > maxChannels) {
const oldestKey = streamInfos.keys().next().value;
const oldInfo = streamInfos.get(oldestKey);
streamInfos.delete(oldestKey);
if (oldInfo) {
for (const variantUrl of oldInfo.urls.keys()) {
streamInfosByUrl.delete(variantUrl);
}
}
}
}
function registerStreamInfo(channelName, masterUrl, encodingsM3u8, isV2Api) {
const parsed = parseMasterPlaylist(encodingsM3u8, isV2Api);
const modifiedM3u8 = config.alwaysReloadPlayerOnAd || !config.skipPlayerReloadOnHevc
? buildCodecSafeMasterM3u8(encodingsM3u8, parsed.variants)
: null;
const urls = new Map();
const streamInfo = {
channelName,
isV2Api,
isShowingAd: false,
isMidroll: false,
isStrippingAdSegments: false,
numStrippedAdSegments: 0,
lastPlayerReload: 0,
encodingsM3u8,
modifiedM3u8,
isUsingModifiedM3u8: false,
usherParams: (() => {
try {
return new URL(masterUrl).search;
} catch {
return '';
}
})(),
requestedAds: new Set(),
urls,
audioOnlyUrls: new Set(parsed.audioOnlyUrls),
backupEncodingsCache: new Map(),
activeBackupPlayerType: null,
lastFailureSummaryKey: null,
lastBackupExhaustedAt: 0,
hasHevc: parsed.hasHevc,
hasAv1: parsed.hasAv1
};
for (const variant of parsed.variants) {
urls.set(variant.url, variant);
streamInfosByUrl.set(variant.url, streamInfo);
}
streamInfos.set(channelName, streamInfo);
pruneChannelsIfNeeded();
if (parsed.hasHevc || parsed.hasAv1) {
diagnostics.setStatus({
lastCodecFamily: parsed.hasAv1 ? 'av1' : 'hevc'
});
} else if (parsed.variants.length > 0) {
diagnostics.setStatus({
lastCodecFamily: parsed.variants[0].codecFamily
});
}
return streamInfo;
}
async function handleMasterPlaylist(rawUrl, options) {
let url = rawUrl;
const isV2Api = url.includes('/api/v2/');
const channelName = extractChannelNameFromUsherUrl(url);
if (config.forcePlayerType) {
try {
const tempUrl = new URL(url);
tempUrl.searchParams.delete('parent_domains');
url = tempUrl.toString();
} catch {
}
}
const response = await fetchFn(url, options);
if (!response || response.status !== 200 || !channelName) {
return response;
}
const encodingsM3u8 = await response.text();
const serverTime = getServerTimeFromM3u8(encodingsM3u8, isV2Api);
let streamInfo = streamInfos.get(channelName) || null;
if (streamInfo && streamInfo.encodingsM3u8) {
const probeUrl = getFirstVariantUrl(streamInfo.encodingsM3u8);
if (!probeUrl) {
streamInfo = null;
} else {
try {
const probeResp = await fetchFn(probeUrl);
if (!probeResp || probeResp.status !== 200) {
streamInfo = null;
}
} catch {
streamInfo = null;
}
}
}
let isInitialRegistration = false;
if (!streamInfo || !streamInfo.encodingsM3u8) {
isInitialRegistration = true;
streamInfo = registerStreamInfo(channelName, url, encodingsM3u8, isV2Api);
diagnostics.log('info', 'MASTER_PLAYLIST_REGISTERED', {
channelName,
isV2Api,
variantCount: streamInfo.urls.size,
audioOnlyCount: streamInfo.audioOnlyUrls.size,
hasHevc: streamInfo.hasHevc,
hasAv1: streamInfo.hasAv1
});
}
if (!isInitialRegistration) {
streamInfo.lastPlayerReload = Date.now();
}
const activeMaster = streamInfo.isUsingModifiedM3u8 && streamInfo.modifiedM3u8
? streamInfo.modifiedM3u8
: streamInfo.encodingsM3u8;
const patchedMaster = replaceServerTimeInM3u8(activeMaster, serverTime, isV2Api);
return new Response(patchedMaster, {
status: 200,
statusText: response.statusText || 'OK',
headers: response.headers
});
}
async function fetchBackupMediaPlaylist(streamInfo, currentVariant, playerType, playerTypeIndex = 0, isMinimal = false) {
const realPlayerType = playerType.replace('-CACHED', '');
const isFullyCached = playerType !== realPlayerType;
let lastM3u8 = null;
let lastHasEndlist = false;
const meta = {
playerType: realPlayerType,
tokenOk: false,
tokenStatus: null,
masterStatus: null,
mediaStatus: null,
hasAds: false,
hasEndlist: false
};
for (let attempt = 0; attempt < 2; attempt++) {
let isFresh = false;
let encodingsM3u8 = streamInfo.backupEncodingsCache.get(playerType) || null;
if (!encodingsM3u8) {
isFresh = true;
try {
const tokenResult = await requestBackupToken(streamInfo.channelName, realPlayerType);
meta.tokenStatus = tokenResult ? tokenResult.status : 'no-response';
meta.tokenOk = Boolean(tokenResult && tokenResult.ok && tokenResult.signature && tokenResult.value);
if (meta.tokenOk) {
const apiPath = streamInfo.isV2Api ? '/api/v2/channel/hls/' : '/api/channel/hls/';
const usherBase = `${USHER_HOST}${apiPath}${streamInfo.channelName}.m3u8${streamInfo.usherParams}`;
const urlInfo = new URL(usherBase);
urlInfo.searchParams.delete('parent_domains');
urlInfo.searchParams.delete('player_type');
urlInfo.searchParams.delete('acmb');
urlInfo.searchParams.set('play_session_id', generateSessionId());
urlInfo.searchParams.set('platform', realPlayerType === 'autoplay' ? 'android' : 'web');
urlInfo.searchParams.set('sig', tokenResult.signature);
urlInfo.searchParams.set('token', tokenResult.value);
const masterResp = await fetchFn(urlInfo.href);
meta.masterStatus = masterResp ? masterResp.status : 'no-response';
if (masterResp && masterResp.status === 200) {
encodingsM3u8 = await masterResp.text();
streamInfo.backupEncodingsCache.set(playerType, encodingsM3u8);
}
} else {
diagnostics.log('debug', 'BACKUP_TOKEN_UNAVAILABLE', {
channelName: streamInfo.channelName,
playerType: realPlayerType,
status: meta.tokenStatus
});
}
} catch (err) {
diagnostics.log('warn', 'BACKUP_MASTER_FETCH_ERROR', {
playerType: realPlayerType,
error: err && err.message ? err.message : String(err)
});
}
} else {
meta.tokenOk = true;
meta.tokenStatus = 'cached';
meta.masterStatus = 200;
}
if (encodingsM3u8) {
try {
const streamM3u8Url = getStreamUrlForResolution(encodingsM3u8, currentVariant, {
isV2Api: streamInfo.isV2Api,
preferAvc: currentVariant.codecFamily === 'avc'
});
if (streamM3u8Url) {
const mediaResp = await fetchFn(streamM3u8Url);
meta.mediaStatus = mediaResp ? mediaResp.status : 'no-response';
if (mediaResp && mediaResp.status === 200) {
const m3u8Text = await mediaResp.text();
if (m3u8Text) {
lastM3u8 = m3u8Text;
const backupAdCheck = detectAdState(m3u8Text, config);
const endlist = hasEndlistTag(m3u8Text);
lastHasEndlist = endlist;
meta.hasAds = backupAdCheck.hasAds;
meta.hasEndlist = endlist;
const depth = Number(config.simulatedAdsDepth || 0);
const simulatedPass = depth === 0 || playerTypeIndex >= depth - 1;
const isClean = !backupAdCheck.hasAds && !endlist && simulatedPass;
if (isClean) {
return {
m3u8Text,
clean: true,
hasEndlist: false,
isFresh,
isFullyCached,
meta
};
}
}
}
}
} catch (err) {
diagnostics.log('warn', 'BACKUP_MEDIA_FETCH_ERROR', {
playerType: realPlayerType,
error: err && err.message ? err.message : String(err)
});
}
}
streamInfo.backupEncodingsCache.delete(playerType);
if (isFresh) {
break;
}
}
return {
m3u8Text: lastM3u8,
clean: false,
hasEndlist: lastHasEndlist,
isFresh: true,
isFullyCached,
meta
};
}
async function processMediaPlaylistInternal(url, textStr) {
const streamInfo = streamInfosByUrl.get(url);
if (!streamInfo) {
return textStr;
}
if (hasTriggeredPlayerReload) {
hasTriggeredPlayerReload = false;
streamInfo.lastPlayerReload = Date.now();
}
const adCheck = detectAdState(textStr, config);
const currentVariant = streamInfo.urls.get(url);
if (adCheck.hasAds) {
streamInfo.isMidroll = adCheck.isMidroll;
if (!streamInfo.isShowingAd) {
streamInfo.isShowingAd = true;
diagnostics.increment('adsDetected');
diagnostics.log('info', 'AD_BREAK_DETECTED', {
channelName: streamInfo.channelName,
isMidroll: streamInfo.isMidroll,
reason: adCheck.matchedReason,
codecFamily: currentVariant ? currentVariant.codecFamily : 'unknown',
playlistShape: summarizePlaylistStructure(textStr)
});
notifyMain({
key: 'UpdateAdBlockBanner',
isMidroll: streamInfo.isMidroll,
hasAds: true,
isStrippingAdSegments: false,
numStrippedAdSegments: 0
});
}
if (!streamInfo.isMidroll && adCheck.adSegmentUrls.length > 0) {
for (const segUrl of adCheck.adSegmentUrls) {
if (!streamInfo.requestedAds.has(segUrl)) {
streamInfo.requestedAds.add(segUrl);
if (streamInfo.requestedAds.size > 200) {
const first = streamInfo.requestedAds.values().next().value;
streamInfo.requestedAds.delete(first);
}
Promise.resolve(fetchFn(segUrl))
.then((resp) => (resp && typeof resp.blob === 'function' ? resp.blob() : null))
.catch(() => {});
break;
}
}
}
if (!currentVariant) {
diagnostics.log('warn', 'MISSING_VARIANT_INFO', {
channelName: streamInfo.channelName
});
return textStr;
}
if (currentVariant.isAudioOnly || streamInfo.audioOnlyUrls.has(url)) {
diagnostics.log('warn', 'AD_IN_AUDIO_ONLY_VARIANT', {
channelName: streamInfo.channelName
});
}
let workingText = textStr;
const needsCodecDowngrade = currentVariant.codecFamily === 'hevc' || currentVariant.codecFamily === 'av1';
if (config.mode === 'swap') {
if (
((needsCodecDowngrade && !config.skipPlayerReloadOnHevc) || config.alwaysReloadPlayerOnAd) &&
streamInfo.modifiedM3u8 &&
!streamInfo.isUsingModifiedM3u8
) {
streamInfo.isUsingModifiedM3u8 = true;
streamInfo.lastPlayerReload = Date.now();
diagnostics.increment('reloadsTriggered');
notifyMain({ key: 'ReloadPlayer', reason: 'codec-downgrade' });
}
let backupPlayerType = null;
let backupM3u8 = null;
const attempts = [];
let startIndex = 0;
let isMinimal = false;
if (streamInfo.lastPlayerReload > Date.now() - config.playerReloadMinimalRequestsMs) {
startIndex = Math.min(config.playerReloadMinimalRequestsIndex, config.backupPlayerTypes.length - 1);
isMinimal = true;
}
const cooldownMs = Number.isFinite(config.backupRetryCooldownMs) ? config.backupRetryCooldownMs : 6000;
const inCooldown = cooldownMs > 0 &&
streamInfo.lastBackupExhaustedAt > 0 &&
(Date.now() - streamInfo.lastBackupExhaustedAt < cooldownMs);
if (!inCooldown) {
const isBackupSelectable = (fetched, idx) => {
const depth = Number(config.simulatedAdsDepth || 0);
const simulatedPass = depth === 0 || idx >= depth - 1;
return Boolean(fetched && fetched.m3u8Text && fetched.clean && !fetched.hasEndlist && simulatedPass);
};
const activePt = streamInfo.activeBackupPlayerType;
const probedActiveType = (!isMinimal && activePt && streamInfo.backupEncodingsCache.has(activePt))
? activePt
: null;
if (probedActiveType) {
const activeIdx = config.backupPlayerTypes.indexOf(probedActiveType);
const idxForDepth = activeIdx >= 0 ? activeIdx : 0;
const activeFetched = await fetchBackupMediaPlaylist(streamInfo, currentVariant, probedActiveType, idxForDepth, false);
attempts.push(activeFetched.meta);
if (isBackupSelectable(activeFetched, idxForDepth)) {
backupPlayerType = probedActiveType;
backupM3u8 = activeFetched.m3u8Text;
}
}
if (!backupM3u8) {
const candidates = [];
for (let idx = startIndex; idx < config.backupPlayerTypes.length; idx++) {
const playerType = config.backupPlayerTypes[idx];
if (playerType !== probedActiveType) {
candidates.push({ playerType, idx });
}
}
const settled = await Promise.all(
candidates.map(async (c) => ({
...c,
fetched: await fetchBackupMediaPlaylist(streamInfo, currentVariant, c.playerType, c.idx, isMinimal)
}))
);
for (const item of settled) {
attempts.push(item.fetched.meta);
if (!backupM3u8 && isBackupSelectable(item.fetched, item.idx)) {
backupPlayerType = item.playerType;
backupM3u8 = item.fetched.m3u8Text;
}
}
}
if (backupM3u8) {
streamInfo.lastBackupExhaustedAt = 0;
streamInfo.lastFailureSummaryKey = null;
diagnostics.increment('backupsSucceeded');
workingText = backupM3u8;
if (streamInfo.activeBackupPlayerType !== backupPlayerType) {
streamInfo.activeBackupPlayerType = backupPlayerType;
diagnostics.setStatus({ lastBackupPlayerType: backupPlayerType });
diagnostics.log('info', 'BACKUP_STREAM_SELECTED', {
channelName: streamInfo.channelName,
playerType: backupPlayerType,
isMidroll: streamInfo.isMidroll,
clean: true
});
}
} else {
streamInfo.activeBackupPlayerType = null;
streamInfo.lastBackupExhaustedAt = Date.now();
diagnostics.increment('backupsFailed');
const failureKey = attempts
.map((a) => `${a.playerType}:${a.tokenStatus}:${a.masterStatus}:${a.mediaStatus}:${a.hasAds}:${a.hasEndlist}`)
.join('|');
if (streamInfo.lastFailureSummaryKey !== failureKey) {
streamInfo.lastFailureSummaryKey = failureKey;
diagnostics.log('info', 'BACKUP_ATTEMPTS_EXHAUSTED', {
channelName: streamInfo.channelName,
isMidroll: streamInfo.isMidroll,
isV2Api: streamInfo.isV2Api,
attempts,
playlistShape: summarizePlaylistStructure(textStr)
});
}
}
}
}
const stripCodecMismatch = needsCodecDowngrade && Boolean(streamInfo.modifiedM3u8);
const stillHasAds = detectAdState(workingText, config).hasAds;
if ((config.enableAdStripping && stillHasAds) || stripCodecMismatch) {
const stripRes = stripAdSegments(workingText, {
stripAllSegments: stripCodecMismatch,
allSegmentsAreAdSegments,
adSegmentCache,
codecFamily: currentVariant.codecFamily
});
workingText = stripRes.playlist;
streamInfo.isStrippingAdSegments = stripRes.hasStrippedAdSegments;
streamInfo.numStrippedAdSegments += stripRes.newlyStrippedCount;
if (stripRes.newlyStrippedCount > 0) {
diagnostics.increment('segmentsStripped', stripRes.newlyStrippedCount);
}
if (stripRes.codecMismatch) {
diagnostics.log('warn', 'STRIP_CODEC_MISMATCH_SKIPPED_DUMMY', {
channelName: streamInfo.channelName,
codecFamily: currentVariant.codecFamily
});
}
} else {
streamInfo.isStrippingAdSegments = false;
streamInfo.numStrippedAdSegments = 0;
}
notifyMain({
key: 'UpdateAdBlockBanner',
isMidroll: streamInfo.isMidroll,
hasAds: streamInfo.isShowingAd,
isStrippingAdSegments: streamInfo.isStrippingAdSegments,
numStrippedAdSegments: streamInfo.numStrippedAdSegments
});
return workingText;
}
if (streamInfo.isShowingAd) {
diagnostics.log('info', 'AD_BREAK_FINISHED', {
channelName: streamInfo.channelName
});
streamInfo.isShowingAd = false;
streamInfo.isStrippingAdSegments = false;
streamInfo.numStrippedAdSegments = 0;
streamInfo.activeBackupPlayerType = null;
streamInfo.lastFailureSummaryKey = null;
streamInfo.lastBackupExhaustedAt = 0;
if (streamInfo.isUsingModifiedM3u8 || config.reloadPlayerAfterAd) {
streamInfo.isUsingModifiedM3u8 = false;
streamInfo.lastPlayerReload = Date.now();
diagnostics.increment('reloadsTriggered');
notifyMain({ key: 'ReloadPlayer', reason: 'post-ad' });
} else {
notifyMain({ key: 'PauseResumePlayer', reason: 'post-ad' });
}
}
notifyMain({
key: 'UpdateAdBlockBanner',
isMidroll: false,
hasAds: false,
isStrippingAdSegments: false,
numStrippedAdSegments: 0
});
return textStr;
}
function processMediaPlaylist(url, textStr) {
const previous = inFlightMedia.get(url) || Promise.resolve();
const current = previous
.catch(() => {})
.then(() => processMediaPlaylistInternal(url, textStr));
inFlightMedia.set(url, current);
current.finally(() => {
if (inFlightMedia.get(url) === current) {
inFlightMedia.delete(url);
}
});
return current;
}
async function handleFetch(url, options) {
const trimmedUrl = typeof url === 'string' ? url.trimEnd() : '';
if (!trimmedUrl) {
return fetchFn(url, options);
}
const cachedSeg = adSegmentCache.get(trimmedUrl);
if (cachedSeg) {
if (cachedSeg.canUseAvcDummy) {
return fetchFn(DUMMY_AVC_MP4_DATA_URI, options);
}
return fetchFn(trimmedUrl, options);
}
if (trimmedUrl.includes('/channel/hls/') && !trimmedUrl.includes('picture-by-picture')) {
return handleMasterPlaylist(trimmedUrl, options);
}
if (isM3u8Url(trimmedUrl)) {
const resp = await fetchFn(trimmedUrl, options);
if (!resp || resp.status !== 200) {
return resp;
}
const body = await resp.text();
const processed = await processMediaPlaylist(trimmedUrl, body);
return new Response(processed, {
status: resp.status,
statusText: resp.statusText,
headers: resp.headers
});
}
return fetchFn(url, options);
}
return {
handleFetch,
processMediaPlaylist,
markPlayerReloadTriggered() {
hasTriggeredPlayerReload = true;
},
setSimulatedAdsDepth(depth) {
config.simulatedAdsDepth = Number.isFinite(Number(depth)) ? Number(depth) : 0;
},
toggleAllSegmentsAreAdSegments() {
allSegmentsAreAdSegments = !allSegmentsAreAdSegments;
return allSegmentsAreAdSegments;
},
getStreamInfo(channelName) {
return streamInfos.get(channelName) || null;
},
getStats() {
return {
trackedChannels: streamInfos.size,
trackedVariantUrls: streamInfosByUrl.size,
adSegmentCacheSize: adSegmentCache.size()
};
}
};
}
function generateDeviceId() {
const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
let out = '';
for (let i = 0; i < 32; i++) {
out += chars.charAt(Math.floor(Math.random() * chars.length));
}
return out;
}
function createMainWorkerBridge({
realFetch,
privateHeaders,
getTokenHash,
config,
diagnostics
}) {
const allowedTypes = new Set(config.backupPlayerTypes || ALLOWED_BACKUP_PLAYER_TYPES);
async function handleTokenRequest(payload) {
const requestId = payload && typeof payload.id === 'string' ? payload.id : '';
const channelName = payload && typeof payload.channelName === 'string' ? payload.channelName : '';
const playerType = payload && typeof payload.playerType === 'string' ? payload.playerType : '';
if (!requestId || !CHANNEL_NAME_REGEX.test(channelName) || !allowedTypes.has(playerType)) {
diagnostics.log('warn', 'BRIDGE_INVALID_TOKEN_REQUEST', {
channelValid: CHANNEL_NAME_REGEX.test(channelName),
playerType
});
return { id: requestId, ok: false, status: 400, error: 'Invalid token request parameters' };
}
if (!privateHeaders.deviceId) {
privateHeaders.deviceId = generateDeviceId();
}
const tokenHash = (typeof getTokenHash === 'function' ? getTokenHash() : null) || config.fallbackTokenHash;
const body = {
operationName: 'PlaybackAccessToken',
variables: {
isLive: true,
login: channelName,
isVod: false,
vodID: '',
playerType,
platform: playerType === 'autoplay' ? 'android' : 'web'
},
extensions: {
persistedQuery: {
version: 1,
sha256Hash: tokenHash
}
}
};
const headers = {
'Client-ID': config.clientId,
'X-Device-Id': privateHeaders.deviceId,
'Content-Type': 'application/json',
...(privateHeaders.authorization ? { Authorization: privateHeaders.authorization } : {}),
...(privateHeaders.clientIntegrity ? { 'Client-Integrity': privateHeaders.clientIntegrity } : {}),
...(privateHeaders.clientVersion ? { 'Client-Version': privateHeaders.clientVersion } : {}),
...(privateHeaders.clientSession ? { 'Client-Session-Id': privateHeaders.clientSession } : {})
};
try {
const resp = await realFetch(GQL_ENDPOINT, {
method: 'POST',
body: JSON.stringify(body),
headers
});
if (!resp || resp.status !== 200) {
return {
id: requestId,
ok: false,
status: resp ? resp.status : 0,
error: `GQL HTTP ${resp ? resp.status : 'network-error'}`
};
}
const json = await resp.json();
const tokenObj = json && json.data && json.data.streamPlaybackAccessToken;
if (!tokenObj || typeof tokenObj.signature !== 'string' || typeof tokenObj.value !== 'string') {
const gqlErr = Array.isArray(json && json.errors) && json.errors[0] && json.errors[0].message
? json.errors[0].message
: 'Missing streamPlaybackAccessToken';
diagnostics.log('warn', 'BRIDGE_GQL_TOKEN_REJECTED', {
playerType,
reason: gqlErr
});
return { id: requestId, ok: false, status: 200, error: gqlErr };
}
return {
id: requestId,
ok: true,
status: 200,
signature: tokenObj.signature,
value: tokenObj.value
};
} catch (err) {
return {
id: requestId,
ok: false,
status: 0,
error: err && err.message ? err.message : String(err)
};
}
}
return {
handleTokenRequest
};
}
function createWorkerIpcClient(postMessageFn, timeoutMs = 12000) {
const pending = new Map();
let seq = 0;
function requestBackupToken(channelName, playerType) {
const id = `ns_${Date.now().toString(36)}_${++seq}`;
return new Promise((resolve) => {
const timer = setTimeout(() => {
if (pending.has(id)) {
pending.delete(id);
resolve({ id, ok: false, status: 408, error: 'IPC timeout' });
}
}, timeoutMs);
pending.set(id, { resolve, timer });
postMessageFn({
key: 'NS_TOKEN_REQUEST',
value: { id, channelName, playerType }
});
});
}
function handleResponse(responseData) {
if (!responseData || typeof responseData.id !== 'string') {
return false;
}
const entry = pending.get(responseData.id);
if (!entry) {
return false;
}
clearTimeout(entry.timer);
pending.delete(responseData.id);
entry.resolve(responseData);
return true;
}
function dispose() {
for (const [id, entry] of pending.entries()) {
clearTimeout(entry.timer);
entry.resolve({ id, ok: false, status: 499, error: 'Worker disposed' });
}
pending.clear();
}
return {
requestBackupToken,
handleResponse,
dispose,
pendingCount() {
return pending.size;
}
};
}
function extractRequestUrl(input) {
if (typeof input === 'string') {
return input;
}
if (input && typeof input === 'object') {
if (typeof input.url === 'string') {
return input.url;
}
if (typeof input.href === 'string') {
return input.href;
}
}
return '';
}
function loadOriginalWorkerScript(workerScope, twitchBlobUrl, workerDiagnostics) {
if (typeof workerScope.XMLHttpRequest === 'function') {
const req = new workerScope.XMLHttpRequest();
req.open('GET', twitchBlobUrl, false);
if (typeof req.overrideMimeType === 'function') {
req.overrideMimeType('text/javascript');
}
req.send();
const scriptText = req.responseText;
(0, eval)(scriptText);
workerDiagnostics.log('info', 'ORIGINAL_WORKER_LOADED', { loader: 'xhr-direct' });
return;
}
if (typeof workerScope.importScripts === 'function') {
workerScope.importScripts(twitchBlobUrl);
workerDiagnostics.log('info', 'ORIGINAL_WORKER_LOADED', { loader: 'importScripts-fallback' });
}
}
function bootstrapNexstreamWorker(workerScope, initPayload) {
const config = (initPayload && initPayload.config) || {};
const twitchBlobUrl = initPayload && initPayload.twitchBlobUrl;
const realFetch = workerScope.fetch.bind(workerScope);
const safePost = (msg) => {
try {
workerScope.postMessage(msg);
} catch {
}
};
const workerDiagnostics = createDiagnostics({
logLevel: config.logLevel || 'warn',
sink() {},
onRecord(entry) {
safePost({
key: 'NS_WORKER_DIAG',
value: { level: entry.level, event: entry.event, details: entry.details }
});
},
onIncrement(counter, amount) {
safePost({
key: 'NS_WORKER_METRIC',
value: { counter, amount }
});
},
onStatus(patch) {
safePost({
key: 'NS_WORKER_STATUS',
value: patch
});
}
});
const ipcClient = createWorkerIpcClient(
(msg) => workerScope.postMessage(msg),
config.workerIpcTimeoutMs || 12000
);
const swapper = createStreamSwapper({
config,
diagnostics: workerDiagnostics,
fetchFn: realFetch,
requestBackupToken: (channelName, playerType) =>
ipcClient.requestBackupToken(channelName, playerType),
notifyMain: safePost
});
workerScope.addEventListener('message', (event) => {
const data = event && event.data;
if (!data || typeof data.key !== 'string') {
return;
}
if (data.key === 'NS_TOKEN_RESPONSE') {
ipcClient.handleResponse(data.value);
} else if (data.key === 'TriggeredPlayerReload') {
swapper.markPlayerReloadTriggered();
} else if (data.key === 'SimulateAds') {
swapper.setSimulatedAdsDepth(data.value);
} else if (data.key === 'AllSegmentsAreAdSegments') {
swapper.toggleAllSegmentsAreAdSegments();
}
});
workerScope.fetch = function(input, options) {
const url = extractRequestUrl(input);
if (!url) {
return realFetch(input, options);
}
return swapper.handleFetch(url, options);
};
workerDiagnostics.log('info', 'WORKER_FETCH_HOOKED', {
mode: config.mode || 'swap'
});
if (twitchBlobUrl) {
loadOriginalWorkerScript(workerScope, twitchBlobUrl, workerDiagnostics);
}
return {
swapper,
ipcClient,
workerDiagnostics
};
}
  bootstrapNexstreamWorker(workerScope, initPayload);
 }
 if (typeof window !== "undefined" && typeof document !== "undefined") {
  initNexstream({
   rawMode: '{{1}}',
   rawLogLevel: '{{2}}',
   globalObj: window,
   doc: document,
   ruleActivated: true,
   buildWorkerBlobCode: function(safeInitConfig) {
    return '(' + __nexstreamWorkerBundle.toString() + ')(self, ' + JSON.stringify(safeInitConfig) + ');';
   }
  });
 }
})();
