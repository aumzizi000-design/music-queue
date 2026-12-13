"use strict";

const { createHash, timingSafeEqual } = require("node:crypto");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getDatabase } = require("firebase-admin/database");
const { HttpsError, onCall } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

const ADMIN_UID = "shared-password-admin";
const ADMIN_PASSWORD = defineSecret("ADMIN_PASSWORD");
const RATE_WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

initializeApp({
  databaseURL: "https://index-a9742-default-rtdb.asia-southeast1.firebasedatabase.app"
});

function passwordDigest(value) {
  return createHash("sha256").update(value, "utf8").digest();
}

function getAttemptRef(ip) {
  const key = createHash("sha256").update(ip, "utf8").digest("hex");
  return getDatabase().ref(`_adminLoginAttempts/${key}`);
}

async function checkRateLimit(ref, now) {
  const result = await ref.transaction((current) => {
    if (!current || !Number.isFinite(current.windowStartedAt)
      || now - current.windowStartedAt >= RATE_WINDOW_MS) {
      return { windowStartedAt: now, failures: 0, lockedUntil: 0 };
    }
    if (Number.isFinite(current.lockedUntil) && current.lockedUntil > now) return;
    return current;
  });
  if (!result.committed) {
    throw new HttpsError("resource-exhausted", "Too many failed sign-in attempts.");
  }
}

async function recordFailure(ref, now) {
  await ref.transaction((current) => {
    const state = current && Number.isFinite(current.windowStartedAt)
      && now - current.windowStartedAt < RATE_WINDOW_MS
      ? current
      : { windowStartedAt: now, failures: 0, lockedUntil: 0 };
    const failures = (Number.isFinite(state.failures) ? state.failures : 0) + 1;
    return {
      windowStartedAt: state.windowStartedAt,
      failures,
      lockedUntil: failures >= MAX_FAILURES ? now + LOCKOUT_MS : 0
    };
  });
}

exports.loginAdmin = onCall({
  cors: ["https://aumzizi000-design.github.io"],
  maxInstances: 3,
  secrets: [ADMIN_PASSWORD]
}, async (request) => {
  const ip = request.rawRequest.ip || "unknown";
  const attemptRef = getAttemptRef(ip);
  const now = Date.now();
  await checkRateLimit(attemptRef, now);

  const password = request.data && request.data.password;
  const configuredPassword = ADMIN_PASSWORD.value();
  if (configuredPassword.length < 24) {
    throw new HttpsError("failed-precondition", "Admin password is not configured securely.");
  }

  if (typeof password !== "string" || password.length > 256
    || !timingSafeEqual(passwordDigest(password), passwordDigest(configuredPassword))) {
    await recordFailure(attemptRef, now);
    throw new HttpsError("unauthenticated", "Invalid admin password.");
  }

  const adminRecord = await getDatabase().ref(`admins/${ADMIN_UID}`).get();
  if (adminRecord.val() !== true) {
    throw new HttpsError("failed-precondition", "Admin access is not configured.");
  }

  const token = await getAuth().createCustomToken(ADMIN_UID);
  await attemptRef.remove();
  return { token };
});
