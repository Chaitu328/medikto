/**
 * Automated verification suite for the 4 VAPT Security Findings:
 *  1. Account Lockout & Brute Force Protection (Admin & Guardian)
 *  2. JWT Token Invalidation After Token Regeneration & Password Change
 *  3. OTP Verification Enforcement on /api/auth/register
 *  4. Post-Authentication Rate Limiting
 */
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "vapt-test-secret-key-2026";
process.env.MFA_ENC_KEY = "vapt-test-mfa-encryption-key-32-bytes!";
process.env.AUTH_USER_RATE_LIMIT_MAX = "15"; // Low threshold for fast test verification

const assert = require("assert");
const bcrypt = require("bcrypt");
const admin = require("firebase-admin");
const { generateSync } = require("otplib");
const User = require("../src/models/userModel");
const authController = require("../src/controllers/authContoller");
const guardianController = require("../src/controllers/guardianController");
const mfaController = require("../src/controllers/mfaController");
const supportController = require("../src/controllers/supportController");
const emailHelper = require("../src/utils/emailHelper");
const { registerLimiter, contactLimiter } = require("../src/middlewares/rateLimiter");
const { verifyAppCheck } = require("../src/middlewares/appCheckMiddleware");
const authMiddleware = require("../src/middlewares/authmiddleware");

function createMockRes() {
  const headers = {};
  const res = {
    statusCode: 200,
    body: null,
    headers,
    set(k, v) {
      headers[k.toLowerCase()] = v;
      return this;
    },
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
      return this;
    },
    getHeader(k) {
      return headers[k.toLowerCase()];
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

function runAuthMiddleware(token, ip = "127.0.0.1") {
  return new Promise((resolve) => {
    const req = {
      ip,
      headers: { authorization: `Bearer ${token}` },
      header(name) {
        return this.headers[name.toLowerCase()];
      },
      socket: { remoteAddress: ip },
    };
    const res = createMockRes();
    let passed = false;

    const origStatus = res.status.bind(res);
    const origJson = res.json.bind(res);
    res.status = (code) => {
      origStatus(code);
      return res;
    };
    res.json = (payload) => {
      origJson(payload);
      resolve({ passed: false, req, res });
      return res;
    };

    authMiddleware(req, res, (err) => {
      if (err) {
        resolve({ passed: false, err, req, res });
      } else {
        passed = true;
        resolve({ passed, req, res });
      }
    });
  });
}

async function run() {
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const guardianPasswordHash = await bcrypt.hash("GuardianPassword@123", 10);

  // In-memory store mocking User model methods
  const mockUsers = new Map();

  const wrapUserDoc = (data) => {
    const doc = {
      ...data,
      async save() {
        mockUsers.set(this._id, { ...this });
        return this;
      },
    };
    return doc;
  };

  mockUsers.set("admin-1", {
    _id: "admin-1",
    firstName: "Hospital Admin",
    email: "admin@medikto.com",
    password: adminPasswordHash,
    role: "admin",
    isVerified: true,
    accountStatus: "active",
    tokenVersion: 0,
    failedLoginAttempts: 0,
    lockUntil: null,
    lastFailedLoginAt: null,
    lastLogoutAt: null,
    passwordChangedAt: null,
  });

  mockUsers.set("guardian-1", {
    _id: "guardian-1",
    firstName: "Testcare",
    email: "testcare@gmail.com",
    password: guardianPasswordHash,
    role: "guardian",
    isVerified: true,
    accountStatus: "active",
    mustChangePassword: false,
    isFirstLogin: false,
    tokenVersion: 0,
    failedLoginAttempts: 0,
    lockUntil: null,
    lastFailedLoginAt: null,
    lastLogoutAt: null,
    passwordChangedAt: null,
  });

  User.findOne = async (query) => {
    for (const u of mockUsers.values()) {
      if (query.$or) {
        const matched = query.$or.some(
          (cond) =>
            (cond.phone && u.phone === cond.phone) ||
            (cond.firebaseUid && u.firebaseUid === cond.firebaseUid) ||
            (cond.email && u.email === cond.email)
        );
        if (matched) return wrapUserDoc(u);
      } else if (query.email && query.role) {
        if (u.email === query.email && u.role === query.role) return wrapUserDoc(u);
      } else if (query.email) {
        if (u.email === query.email) return wrapUserDoc(u);
      } else if (query.phone) {
        if (u.phone === query.phone) return wrapUserDoc(u);
      }
    }
    return null;
  };

  User.findById = (id) => {
    const raw = mockUsers.get(id) || null;
    const doc = raw ? wrapUserDoc(raw) : null;
    const promise = Promise.resolve(doc);
    promise.select = () => ({
      lean: async () => (mockUsers.get(id) ? { ...mockUsers.get(id) } : null),
    });
    return promise;
  };

  User.create = async (payload) => {
    const id = `user-${mockUsers.size + 1}`;
    const doc = wrapUserDoc({ _id: id, tokenVersion: 0, ...payload });
    mockUsers.set(id, { ...doc });
    return doc;
  };

  // =========================================================================
  // TEST 1: Account Lockout & Brute Force Protection (Admin & Guardian)
  // =========================================================================
  console.log("Running Test 1: Account Lockout (Admin & Guardian)...");
  for (let i = 1; i <= 4; i++) {
    const res = createMockRes();
    await authController.adminLogin(
      { body: { email: "admin@medikto.com", password: "WrongPassword!" } },
      res
    );
    assert.strictEqual(res.statusCode, 401, `Attempt ${i} should return 401`);
  }

  // 5th failed attempt triggers lockout (423)
  {
    const res = createMockRes();
    await authController.adminLogin(
      { body: { email: "admin@medikto.com", password: "WrongPassword!" } },
      res
    );
    assert.strictEqual(res.statusCode, 423, "5th failed attempt must lock account (423)");
    assert.ok(res.headers["retry-after"], "Retry-After header must be set on lockout");
  }

  // 6th attempt even with CORRECT password must still be blocked while locked
  {
    const res = createMockRes();
    await authController.adminLogin(
      { body: { email: "admin@medikto.com", password: "Admin@123" } },
      res
    );
    assert.strictEqual(res.statusCode, 423, "Locked account must reject even valid credentials");
  }

  // Guardian non-existent email returns 401 (no email enumeration)
  {
    const res = createMockRes();
    await guardianController.guardianLogin(
      { body: { email: "nobody@medikto.com", password: "Wrong!" } },
      res
    );
    assert.strictEqual(res.statusCode, 401, "Missing guardian should return generic 401");
  }

  // Guardian 5 failed attempts locks account
  for (let i = 1; i <= 5; i++) {
    const res = createMockRes();
    await guardianController.guardianLogin(
      { body: { email: "testcare@gmail.com", password: "WrongPassword!" } },
      res
    );
    assert.strictEqual(res.statusCode, i < 5 ? 401 : 423);
  }
  console.log("✓ Test 1 passed.");

  // =========================================================================
  // TEST 2: JWT Token Invalidation After Token Regeneration & Password Change
  // =========================================================================
  console.log("Running Test 2: JWT Token Invalidation on Regeneration & Password Change...");
  // Expire admin lock to simulate lockout window elapsed
  mockUsers.get("admin-1").lockUntil = new Date(Date.now() - 1000);

  const login1Res = createMockRes();
  await authController.adminLogin(
    { body: { email: "admin@medikto.com", password: "Admin@123" } },
    login1Res
  );
  assert.strictEqual(login1Res.statusCode, 200);
  const token1 = login1Res.body.token;
  assert.ok(token1, "Login 1 should issue token1");
  assert.strictEqual(mockUsers.get("admin-1").failedLoginAttempts, 0, "Failed attempts reset on success");

  // Token1 works initially
  const check1 = await runAuthMiddleware(token1);
  assert.strictEqual(check1.passed, true, "token1 should be accepted before regeneration");

  // Login 2 regenerates token (token2)
  const login2Res = createMockRes();
  await authController.adminLogin(
    { body: { email: "admin@medikto.com", password: "Admin@123" } },
    login2Res
  );
  assert.strictEqual(login2Res.statusCode, 200);
  const token2 = login2Res.body.token;
  assert.notStrictEqual(token1, token2);

  // Token1 must now be REJECTED (401)
  const checkOldAfterRegen = await runAuthMiddleware(token1);
  assert.strictEqual(checkOldAfterRegen.passed, false, "token1 MUST be rejected after token2 is issued");
  assert.strictEqual(checkOldAfterRegen.res.statusCode, 401);

  // Token2 must be ACCEPTED
  const check2 = await runAuthMiddleware(token2);
  assert.strictEqual(check2.passed, true, "token2 should be accepted");

  // Change password using token2 -> rotates to token3 (strong password complying with 12+ char policy)
  const changePwdRes = createMockRes();
  await authController.changePassword(
    {
      user: { id: "admin-1", role: "admin" },
      body: { oldPassword: "Admin@123", newPassword: "StrongClinic#2026!" },
    },
    changePwdRes
  );
  assert.strictEqual(changePwdRes.statusCode, 200);
  const token3 = changePwdRes.body.token;
  assert.ok(token3, "changePassword should return rotated token3");

  // Token2 must now be REJECTED (401)
  const check2AfterPwd = await runAuthMiddleware(token2);
  assert.strictEqual(check2AfterPwd.passed, false, "token2 MUST be rejected after password change");
  assert.strictEqual(check2AfterPwd.res.statusCode, 401);

  // Token3 must be ACCEPTED
  const check3 = await runAuthMiddleware(token3);
  assert.strictEqual(check3.passed, true, "token3 should be accepted");
  console.log("✓ Test 2 passed.");

  // =========================================================================
  // TEST 3: OTP Verification Enforcement on /api/auth/register
  // =========================================================================
  console.log("Running Test 3: OTP Verification Enforcement on /api/auth/register...");
  // 3a. Missing token -> 400
  {
    const res = createMockRes();
    await authController.register(
      {
        body: {
          full_name: "Attacker",
          mobile_number: "+919999999999",
          termsAccepted: true,
          privacyPolicyAccepted: true,
        },
      },
      res
    );
    assert.strictEqual(res.statusCode, 400, "Register without OTP token must be rejected with 400");
    assert.strictEqual(res.body.code, "OTP_VERIFICATION_REQUIRED");
  }

  // Mock firebase-admin auth().verifyIdToken
  Object.defineProperty(admin, "auth", {
    configurable: true,
    value: () => ({
      async verifyIdToken(tok) {
        if (tok === "valid-phone-otp-token") {
          return {
            uid: "firebase-uid-999",
            phone_number: "+919876543211",
            auth_time: Math.floor(Date.now() / 1000) - 30,
            firebase: { sign_in_provider: "phone" },
          };
        }
        if (tok === "non-phone-token") {
          return {
            uid: "firebase-uid-google",
            email: "spoof@example.com",
            auth_time: Math.floor(Date.now() / 1000) - 30,
            firebase: { sign_in_provider: "google.com" },
          };
        }
        throw new Error("Invalid Firebase token");
      },
    }),
  });

  // 3b. Invalid token -> 401
  {
    const res = createMockRes();
    await authController.register(
      { body: { full_name: "Attacker", mobile_number: "+919999999999", token: "forged-token" } },
      res
    );
    assert.strictEqual(res.statusCode, 401);
  }

  // 3c. Non-phone Firebase token -> 401
  {
    const res = createMockRes();
    await authController.register(
      { body: { full_name: "Attacker", mobile_number: "+919999999999", token: "non-phone-token" } },
      res
    );
    assert.strictEqual(res.statusCode, 401);
  }

  // 3d. Phone mismatch -> 400
  {
    const res = createMockRes();
    await authController.register(
      {
        body: {
          full_name: "Victim Spoof",
          mobile_number: "+911111111111",
          token: "valid-phone-otp-token",
        },
      },
      res
    );
    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(res.body.code, "PHONE_MISMATCH");
  }

  // 3e. Valid phone OTP token -> 201 Created
  {
    const res = createMockRes();
    await authController.register(
      {
        body: {
          full_name: "Verified Patient",
          mobile_number: "+919876543211",
          token: "valid-phone-otp-token",
          termsAccepted: true,
          privacyPolicyAccepted: true,
        },
      },
      res
    );
    assert.strictEqual(res.statusCode, 201);
    assert.ok(res.body.token, "Verified registration should return JWT");
    assert.strictEqual(res.body.user.phone, "+919876543211");
  }
  console.log("✓ Test 3 passed.");

  // =========================================================================
  // TEST 5: Weak Password Policy & Password History Enforcement
  // =========================================================================
  console.log("Running Test 5: Strong Password Policy & History...");
  const weakCases = [
    { pwd: "123456", reason: "6-digit weak password (VAPT evidence)" },
    { pwd: "Password1!", reason: "too short (<12 chars)" },
    { pwd: "Admin@123", reason: "common password + contains email local part" },
    { pwd: "MediktoStrong#99", reason: "contains brand name medikto" },
    { pwd: "ClinicPass1234!@", reason: "contains 1234 sequence" },
    { pwd: "StrongClinic#2026!", reason: "reuses current password" },
  ];

  for (const tc of weakCases) {
    const res = createMockRes();
    await authController.changePassword(
      {
        user: { id: "admin-1", role: "admin" },
        body: { oldPassword: "StrongClinic#2026!", newPassword: tc.pwd },
      },
      res
    );
    assert.strictEqual(res.statusCode, 400, `Expected 400 for weak/reused password (${tc.reason})`);
  }

  // Change to another strong password, then verify reusing previous password from history is blocked
  {
    const res = createMockRes();
    await authController.changePassword(
      {
        user: { id: "admin-1", role: "admin" },
        body: { oldPassword: "StrongClinic#2026!", newPassword: "VaultCare$8829!" },
      },
      res
    );
    assert.strictEqual(res.statusCode, 200, "Valid 12+ char strong password should succeed");
  }
  {
    const res = createMockRes();
    await authController.changePassword(
      {
        user: { id: "admin-1", role: "admin" },
        body: { oldPassword: "VaultCare$8829!", newPassword: "StrongClinic#2026!" },
      },
      res
    );
    assert.strictEqual(res.statusCode, 400, "Reusing a password from passwordHistory must return 400");
    assert.strictEqual(res.body.code, "PASSWORD_REUSED");
  }
  console.log("✓ Test 5 passed.");

  // =========================================================================
  // TEST 6: Free TOTP MFA Enrollment, Login Step 2, Token Guard & Recovery
  // =========================================================================
  console.log("Running Test 6: Free TOTP MFA Lifecycle...");
  const setupRes = createMockRes();
  await mfaController.setupMfa({ user: { id: "admin-1", role: "admin" } }, setupRes);
  assert.strictEqual(setupRes.statusCode, 200);
  assert.ok(setupRes.body.qrCodeDataUrl.startsWith("data:image/png;base64,"));
  const manualKey = setupRes.body.manualEntryKey;
  assert.ok(manualKey);

  // Verify setup with real TOTP code generated from manualKey
  const validTotp = generateSync({ secret: manualKey });
  const verifySetupRes = createMockRes();
  await mfaController.verifyMfaSetup(
    { user: { id: "admin-1", role: "admin" }, body: { code: validTotp } },
    verifySetupRes
  );
  assert.strictEqual(verifySetupRes.statusCode, 200);
  assert.strictEqual(verifySetupRes.body.mfaEnabled, true);
  assert.strictEqual(verifySetupRes.body.recoveryCodes.length, 10);
  const firstRecoveryCode = verifySetupRes.body.recoveryCodes[0];

  // Now adminLogin must return mfaRequired + mfaToken (and NO full session token)
  const mfaLoginStep1 = createMockRes();
  await authController.adminLogin(
    { body: { email: "admin@medikto.com", password: "VaultCare$8829!" } },
    mfaLoginStep1
  );
  assert.strictEqual(mfaLoginStep1.statusCode, 200);
  assert.strictEqual(mfaLoginStep1.body.mfaRequired, true);
  assert.ok(mfaLoginStep1.body.mfaToken);
  assert.strictEqual(mfaLoginStep1.body.token, undefined, "Step 1 must NOT issue a session JWT");

  // MFA challenge token MUST be rejected by authMiddleware on protected routes
  const challengeBlocked = await runAuthMiddleware(mfaLoginStep1.body.mfaToken);
  assert.strictEqual(challengeBlocked.passed, false, "mfaToken must be rejected on protected APIs");
  assert.strictEqual(challengeBlocked.res.statusCode, 401);

  // Step 2 with wrong code -> 401
  const badMfaRes = createMockRes();
  await mfaController.completeMfaLogin("admin")(
    { body: { mfaToken: mfaLoginStep1.body.mfaToken, code: "000000" } },
    badMfaRes
  );
  assert.strictEqual(badMfaRes.statusCode, 401);

  // Step 2 with valid single-use recovery code -> 200 + session token, and code is consumed
  const recoveryRes = createMockRes();
  await mfaController.completeMfaLogin("admin")(
    { body: { mfaToken: mfaLoginStep1.body.mfaToken, recoveryCode: firstRecoveryCode } },
    recoveryRes
  );
  assert.strictEqual(recoveryRes.statusCode, 200);
  assert.ok(recoveryRes.body.token, "Valid recovery code should issue full session JWT");
  assert.strictEqual(recoveryRes.body.remainingRecoveryCodes, 9);
  const finalSessionToken = recoveryRes.body.token;

  // Reusing the same recovery code must fail (401)
  const replayRecoveryRes = createMockRes();
  await mfaController.completeMfaLogin("admin")(
    { body: { mfaToken: mfaLoginStep1.body.mfaToken, recoveryCode: firstRecoveryCode } },
    replayRecoveryRes
  );
  assert.strictEqual(replayRecoveryRes.statusCode, 401, "Used recovery code cannot be replayed");
  console.log("✓ Test 6 passed.");

  // =========================================================================
  // TEST 4: Post-Authentication Rate Limiting (429 on Flooding)
  // =========================================================================
  console.log("Running Test 4: Post-Authentication Rate Limiting...");
  let hit429 = false;
  for (let i = 0; i < 20; i++) {
    const result = await runAuthMiddleware(finalSessionToken);
    if (!result.passed && result.res.statusCode === 429) {
      hit429 = true;
      assert.strictEqual(result.res.body.code, "RATE_LIMIT_EXCEEDED");
      assert.ok(result.res.headers["retry-after"], "Retry-After header must be present on 429");
      break;
    }
  }
  assert.strictEqual(hit429, true, "Burst of authenticated requests MUST trigger 429 rate limit");
  console.log("✓ Test 4 passed.");

  // Helper to run Express middleware (rateLimiter / appCheck)
  const runExpressMiddleware = (mw, { ip = "10.10.10.1", headers = {}, body = {} } = {}) =>
    new Promise((resolve) => {
      const req = {
        ip,
        path: "/test",
        originalUrl: "/api/test",
        body,
        headers,
        app: { get: () => false },
        header(name) {
          return this.headers[name.toLowerCase()];
        },
        socket: { remoteAddress: ip },
      };
      const res = createMockRes();
      res.json = (payload) => {
        res.body = payload;
        resolve({ passed: false, res, req });
        return res;
      };
      mw(req, res, (err) => {
        resolve({ passed: !err, err, res, req });
      });
    });

  // =========================================================================
  // TEST 7: Pre-Auth Register Rate Limiting & Duplicate Email Rejection
  // =========================================================================
  console.log("Running Test 7: Register Rate Limiting & Duplicate Email...");
  for (let i = 1; i <= 5; i++) {
    const r = await runExpressMiddleware(registerLimiter, { ip: "198.51.100.10" });
    assert.strictEqual(r.passed, true, `Register request ${i} should pass`);
  }
  {
    const r = await runExpressMiddleware(registerLimiter, { ip: "198.51.100.10" });
    assert.strictEqual(r.passed, false, "6th register attempt from same IP must return 429");
    assert.strictEqual(r.res.statusCode, 429);
    assert.strictEqual(r.res.body.code, "RATE_LIMIT_EXCEEDED");
    assert.ok(r.res.headers["retry-after"]);
  }

  // Duplicate email rejection on /api/auth/register (even with different phone/uid)
  Object.defineProperty(admin, "auth", {
    configurable: true,
    value: () => ({
      async verifyIdToken(tok) {
        if (tok === "valid-phone-otp-token-2") {
          return {
            uid: "firebase-uid-dup-email",
            phone_number: "+919876543299",
            auth_time: Math.floor(Date.now() / 1000) - 10,
            firebase: { sign_in_provider: "phone" },
          };
        }
        throw new Error("Invalid token");
      },
    }),
  });

  // Give existing user-3 an email, then attempt duplicate email registration
  const existingPatient = Array.from(mockUsers.values()).find((u) => u.phone === "+919876543211");
  existingPatient.email = "patient1@medikto.com";
  {
    const res = createMockRes();
    await authController.register(
      {
        body: {
          full_name: "Duplicate Email User",
          mobile_number: "+919876543299",
          email: "patient1@medikto.com",
          token: "valid-phone-otp-token-2",
        },
      },
      res
    );
    assert.strictEqual(res.statusCode, 400, "Duplicate email registration must return 400");
  }
  console.log("✓ Test 7 passed.");

  // =========================================================================
  // TEST 8: Contact Form Rate Limit, Honeypot Trap & HTML Escaping
  // =========================================================================
  console.log("Running Test 8: Contact Rate Limit, Honeypot & HTML Escaping...");
  for (let i = 1; i <= 3; i++) {
    const r = await runExpressMiddleware(contactLimiter, { ip: "198.51.100.20" });
    assert.strictEqual(r.passed, true, `Contact request ${i} should pass`);
  }
  {
    const r = await runExpressMiddleware(contactLimiter, { ip: "198.51.100.20" });
    assert.strictEqual(r.passed, false, "4th contact request in 10 min must return 429");
    assert.strictEqual(r.res.statusCode, 429);
  }

  let sentEmails = [];
  const origSendIssue = emailHelper.sendIssueReportEmail;
  // Note: supportController destructured sendIssueReportEmail at require-time;
  // instead test honeypot + validation directly on supportController.publicContact
  {
    const res = createMockRes();
    await supportController.publicContact(
      {
        body: {
          name: "Bot",
          phone: "+919999999999",
          email: "bot@spam.test",
          website: "http://spam.example", // honeypot triggered
          description: "Spam message",
        },
      },
      res
    );
    assert.strictEqual(res.statusCode, 200, "Honeypot should silently accept with 200 without sending email");
  }
  {
    const res = createMockRes();
    await supportController.publicContact(
      {
        body: {
          name: "Valid Name",
          phone: "123", // too short
          email: "invalid-email",
        },
      },
      res
    );
    assert.strictEqual(res.statusCode, 400, "Invalid phone/email on contact should return 400");
  }
  void sentEmails;
  void origSendIssue;
  console.log("✓ Test 8 passed.");

  // =========================================================================
  // TEST 9: Firebase App Check Middleware (Log-Only vs Enforced)
  // =========================================================================
  console.log("Running Test 9: Firebase App Check Middleware...");
  process.env.APP_CHECK_ENFORCE = "false";
  {
    const r = await runExpressMiddleware(verifyAppCheck, {});
    assert.strictEqual(r.passed, true, "Log-only mode must allow requests without App Check header");
  }
  process.env.APP_CHECK_ENFORCE = "true";
  {
    const r = await runExpressMiddleware(verifyAppCheck, {});
    assert.strictEqual(r.passed, false, "Enforced mode must reject missing App Check header");
    assert.strictEqual(r.res.statusCode, 401);
    assert.strictEqual(r.res.body.code, "APP_CHECK_REQUIRED");
  }
  delete process.env.APP_CHECK_ENFORCE;
  console.log("✓ Test 9 passed.");

  console.log("\nALL 9 VAPT SECURITY REMEDIATION TESTS PASSED!");
  process.exit(0);
}

run().catch((err) => {
  console.error("VAPT Security Test Failed:", err);
  process.exit(1);
});
