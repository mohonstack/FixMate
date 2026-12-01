#!/usr/bin/env node
/**
 * Seed or promote a FixMate admin account.
 *
 * BetterAuth deliberately refuses to register admins from the sign-up form
 * (lib/auth.ts forces role to customer/technician), so the only way an admin
 * account comes to exist is this script — or an operator running it once.
 *
 * Usage:
 *   node scripts/seed-admin.mjs --email admin@fixmate.dev --password 'S3cret!'
 *   node scripts/seed-admin.mjs                       # interactive password
 *   node scripts/seed-admin.mjs --email a@b.c --promote-only
 *
 * What it does (idempotent):
 *   - user missing  -> creates it with role=admin + a credential account
 *   - user exists   -> promotes role to admin (unless --promote-only is off)
 *   - no credential -> adds one with the given password
 *   - has credential -> leaves the password alone unless --password given
 *
 * Reads MONGODB_URI from .env (same database the app uses: `fixmate`).
 */
import { readFileSync } from "node:fs"
import { createInterface } from "node:readline/promises"
import { ObjectId, MongoClient } from "mongodb"
import { hashPassword } from "better-auth/crypto"

// ---------- args ----------
const args = process.argv.slice(2)
function argValue(flag) {
  const index = args.indexOf(flag)
  return index >= 0 ? args[index + 1] : undefined
}

const email = (argValue("--email") ?? process.env.ADMIN_EMAIL ?? "admin@fixmate.dev")
  .trim()
  .toLowerCase()
const name = (argValue("--name") ?? process.env.ADMIN_NAME ?? "FixMate Admin").trim()
const promoteOnly = args.includes("--promote-only")
let password = argValue("--password") ?? process.env.ADMIN_PASSWORD

// ---------- env ----------
function readEnvFile(path) {
  try {
    return readFileSync(path, "utf8")
  } catch {
    return ""
  }
}
const envText = readEnvFile("./.env") + "\n" + readEnvFile("./.env.local")
function envValue(key) {
  const match = envText.match(new RegExp(`^${key}=(.*)$`, "m"))
  return match ? match[1].trim().replace(/^["']|["']$/g, "") : ""
}

const uri = envValue("MONGODB_URI")
if (!uri) {
  console.error("MONGODB_URI not found in .env — set it first.")
  process.exit(1)
}

// ---------- password ----------
if (!promoteOnly && !password) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  password = await rl.question(`Password for ${email} (min 8 chars): `)
  const confirm = await rl.question("Repeat password: ")
  rl.close()
  if (password !== confirm) {
    console.error("Passwords do not match.")
    process.exit(1)
  }
}
if (!promoteOnly && password && password.length < 8) {
  console.error("Password must be at least 8 characters (BetterAuth minimum).")
  process.exit(1)
}

// ---------- seed ----------
const client = new MongoClient(uri)
try {
  await client.connect()
  const db = client.db("fixmate")
  const users = db.collection("user")
  const accounts = db.collection("account")

  let user = await users.findOne({ email })
  let created = false

  if (!user) {
    if (promoteOnly) {
      console.error(`No account for ${email} — run without --promote-only to create it.`)
      process.exit(1)
    }
    const now = new Date()
    const doc = {
      _id: new ObjectId(),
      name,
      email,
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
      role: "admin",
    }
    await users.insertOne(doc)
    user = doc
    created = true
    console.log(`+ created user ${email} (${name})`)
  } else if ((user.role ?? "customer") !== "admin") {
    await users.updateOne(
      { _id: user._id },
      { $set: { role: "admin", updatedAt: new Date() } },
    )
    console.log(`~ promoted ${email}: ${user.role ?? "customer"} -> admin`)
  } else {
    console.log(`= ${email} is already an admin`)
  }

  // credential account (BetterAuth password sign-in)
  // NOTE: BetterAuth's Mongo adapter stores account.userId as an ObjectId —
  // a string userId makes the sign-in lookup miss (INVALID_EMAIL_OR_PASSWORD).
  const userId = String(user._id)
  let account = await accounts.findOne({
    providerId: "credential",
    userId: { $in: [user._id, userId] },
  })

  if (!account) {
    if (promoteOnly) {
      console.warn(
        "! no credential account exists yet — this admin cannot sign in until you run " +
          "the script once with --password",
      )
    } else {
      const now = new Date()
      await accounts.insertOne({
        _id: new ObjectId(),
        accountId: userId, // string hex, as BetterAuth writes it
        providerId: "credential",
        userId: user._id, // ObjectId — required for sign-in lookups
        password: await hashPassword(password),
        createdAt: now,
        updatedAt: now,
      })
      console.log(`+ credential account created for ${email}`)
    }
  } else if (!promoteOnly && password) {
    await accounts.updateOne(
      { _id: account._id },
      {
        $set: {
          password: await hashPassword(password),
          userId: user._id, // repair legacy string userIds
          updatedAt: new Date(),
        },
      },
    )
    console.log(`~ password updated for ${email}`)
  } else {
    console.log(`= credential account already exists (password unchanged)`)
  }

  const count = await users.countDocuments({ role: "admin" })
  console.log(`\nAdmins on the platform: ${count}`)
  console.log(`Sign in at /sign-in as ${email}`)
  if (created || password) console.log(`Password: ${promoteOnly ? "(unchanged)" : password}`)
} catch (error) {
  console.error("Seed failed:", error.message)
  process.exitCode = 1
} finally {
  await client.close()
}
