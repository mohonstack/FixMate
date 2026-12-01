#!/usr/bin/env node
/**
 * FixMate demo dataset — cleanup + seed in one idempotent pass.
 *
 *   node scripts/seed-demo.mjs            # clean test data, ensure demo data
 *   node scripts/seed-demo.mjs --clean    # ONLY remove test data (no demo)
 *   node scripts/seed-demo.mjs --fresh    # wipe demo data too, then reseed
 *
 * Phase 1 — removes development residue:
 *   tech.test / admin.test / e2e.test.* / seedprobe* accounts, their
 *   services, bookings, credentials, sessions and any orphaned sessions.
 *
 * Phase 2 — seeds a polished demo dataset so the live catalog, dashboards
 *   and payment flow never look empty to a visitor:
 *   - technician@fixmate.dev (FixMate#Tech2026)  — 4 approved services
 *   - customer@fixmate.dev  (FixMate#Cust2026)   — 3 bookings across the
 *     pipeline: requested / in-progress / completed-unpaid (Pay Now demo)
 *
 * Real credentials: only `.env` (MONGODB_URI) is read. Service banner and
 * avatar images are permanent ImgBB URLs generated for this project.
 */
import { readFileSync } from "node:fs"
import { ObjectId, MongoClient } from "mongodb"
import { hashPassword } from "better-auth/crypto"

const args = process.argv.slice(2)
const CLEAN_ONLY = args.includes("--clean")
const FRESH = args.includes("--fresh")

// ---------- env ----------
function readEnvFile(path) {
  try {
    return readFileSync(path, "utf8")
  } catch {
    return ""
  }
}
const envText = readEnvFile("./.env") + "\n" + readEnvFile("./.env.local")
const uri = (envText.match(/^MONGODB_URI=(.*)$/m)?.[1] ?? "").trim().replace(/^["']|["']$/g, "")
if (!uri) {
  console.error("MONGODB_URI not found in .env")
  process.exit(1)
}

// ---------- demo definitions ----------
const DEMO_TECH = {
  email: "technician@fixmate.dev",
  password: "FixMate#Tech2026",
  name: "Tanvir Ahmed",
  phone: "+8801711223344",
  area: "Dhanmondi, Dhaka",
  bio: "Certified appliance and device technician — 8 years fixing phones, laptops, ACs and fridges across Dhaka. Genuine parts, 90-day warranty on every job.",
  image: "https://i.ibb.co/vxHJr7nz/fixmate-avatar-ta.jpg",
}
const DEMO_CUSTOMER = {
  email: "customer@fixmate.dev",
  password: "FixMate#Cust2026",
  name: "Sadia Rahman",
  phone: "+8801822334455",
  area: "Uttara, Dhaka",
  bio: "",
  image: "https://i.ibb.co/TDxqbjRy/fixmate-avatar-sr.jpg",
}

const day = 24 * 60 * 60 * 1000
const DEMO_SERVICES = [
  {
    title: "iPhone Screen Replacement (Original OLED)",
    category: "Smartphone",
    description:
      "Cracked or unresponsive screen? We fit original-quality OLED panels on iPhone 11 through 15 Pro Max, test touch and Face ID before handover, and include a tempered glass protector. Home visit across Dhaka — most jobs done in under 2 hours.",
    image: "https://i.ibb.co/93SKmzbg/fixmate-phone-repair.jpg",
    basePrice: 45,
    estimatedDuration: "1.5–2 hours",
    serviceMode: "Home Visit",
    serviceArea: "Mirpur, Dhanmondi & Uttara, Dhaka",
  },
  {
    title: "Laptop Keyboard & Hinge Repair",
    category: "Laptop & PC",
    description:
      "Sticky, dead or missing keys, broken hinges and loose screens. We source matching keyboards for HP, Dell, Lenovo and Asus, replace worn hinge brackets and run a full key-test before returning your machine.",
    image: "https://i.ibb.co/Z6pKWhrt/fixmate-laptop-repair.jpg",
    basePrice: 35,
    estimatedDuration: "2–3 hours",
    serviceMode: "Shop Drop-off",
    serviceArea: "Dhanmondi studio, Dhaka",
  },
  {
    title: "AC Servicing, Gas Refill & Cooling Check",
    category: "AC",
    description:
      "Deep clean of filters, coils and drainage, pressure testing for leaks, R410a gas refill where needed and a temperature drop check before we leave. Split and window units — book before the first heatwave for same-week slots.",
    image: "https://i.ibb.co/NdsFxw60/fixmate-ac-service.jpg",
    basePrice: 40,
    estimatedDuration: "45–60 minutes",
    serviceMode: "Home Visit",
    serviceArea: "Uttara, Bashundhara & Banani, Dhaka",
  },
  {
    title: "Refrigerator Not Cooling — Diagnostic & Repair",
    category: "Refrigerator",
    description:
      "Not cooling, noisy or leaking? We diagnose compressor, relay, thermostat and gas issues on-site, quote the fix before touching anything, and carry common spare parts for single-door and side-by-side units.",
    image: "https://i.ibb.co/svM89JZq/fixmate-fridge-repair.jpg",
    basePrice: 30,
    estimatedDuration: "1 hour",
    serviceMode: "Home Visit",
    serviceArea: "Mohammadpur, Mirpur & Dhanmondi, Dhaka",
  },
]

/** Three bookings that together show the whole pipeline. */
function demoBookings(serviceByTitle, tech, customer) {
  const now = Date.now()
  const phone = serviceByTitle.get(DEMO_SERVICES[0].title)
  const laptop = serviceByTitle.get(DEMO_SERVICES[1].title)
  const ac = serviceByTitle.get(DEMO_SERVICES[2].title)
  const base = (service, extra) => ({
    serviceId: String(service._id),
    serviceTitle: service.title,
    serviceImage: service.image,
    category: service.category,
    basePrice: service.basePrice,
    technicianName: tech.name,
    technicianEmail: tech.email,
    customerName: customer.name,
    customerEmail: customer.email,
    customerPhone: customer.phone,
    address: "House 12, Road 7, Sector 4, Uttara, Dhaka",
    paymentStatus: "unpaid",
    updatedAt: new Date(now),
    ...extra,
  })
  return [
    base(phone, {
      status: "requested",
      finalAmount: null,
      preferredDate: new Date(now + 2 * day),
      problemDescription:
        "Dropped my iPhone 13 this morning — the glass is spider-cracked and the touch stops responding on the right side. Face ID still works. Would like a home visit this week if possible.",
      createdAt: new Date(now - 2 * 60 * 60 * 1000),
    }),
    base(ac, {
      status: "in-progress",
      finalAmount: null,
      preferredDate: new Date(now + 1 * day),
      problemDescription:
        "The AC runs but barely cools and there's water dripping from the indoor unit onto the floor. It's a 1.5-ton split unit, about 4 years old. Please check the gas and drainage.",
      createdAt: new Date(now - 30 * 60 * 60 * 1000),
    }),
    base(laptop, {
      status: "completed",
      finalAmount: 42,
      preferredDate: new Date(now - 6 * day),
      problemDescription:
        "Several keys stopped working after a coffee spill — E, R and the spacebar are dead. A few keys also came loose. Keyboard replacement is fine if that's what it takes.",
      createdAt: new Date(now - 8 * day),
    }),
  ]
}

// ---------- helpers ----------
const TEST_EMAIL_RE = /^(tech\.test@|admin\.test@|e2e\.test\.|seedprobe|cust\.test@|url@t\.dev$)/
const TEST_SERVICE_TITLES = ["iPhone 13 Screen Replacement (OLED)", "Laptop Keyboard Replacement"]

async function ensureUser(users, accounts, def, role) {
  let user = await users.findOne({ email: def.email })
  if (!user) {
    const now = new Date()
    const doc = {
      _id: new ObjectId(),
      name: def.name,
      email: def.email,
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
      role,
      phone: def.phone,
      area: def.area,
      bio: def.bio,
      image: def.image,
    }
    await users.insertOne(doc)
    user = doc
    console.log(`+ created ${role} ${def.email}`)
  } else {
    await users.updateOne(
      { _id: user._id },
      { $set: { role, name: def.name, phone: def.phone, area: def.area, bio: def.bio, image: def.image, updatedAt: new Date() } },
    )
    console.log(`= ${role} ${def.email} already exists (profile refreshed)`)
  }

  // credential — userId MUST be an ObjectId or BetterAuth sign-in misses it
  const existing = await accounts.findOne({ providerId: "credential", userId: { $in: [user._id, String(user._id)] } })
  if (!existing) {
    const now = new Date()
    await accounts.insertOne({
      _id: new ObjectId(),
      accountId: String(user._id),
      providerId: "credential",
      userId: user._id,
      password: await hashPassword(def.password),
      createdAt: now,
      updatedAt: now,
    })
    console.log(`+ credential account for ${def.email}`)
  }
  return user
}

// ---------- main ----------
const client = new MongoClient(uri)
try {
  await client.connect()
  const db = client.db("fixmate")
  const { users, accounts, sessions, services, bookings } = {
    users: db.collection("user"),
    accounts: db.collection("account"),
    sessions: db.collection("session"),
    services: db.collection("services"),
    bookings: db.collection("bookings"),
  }

  // ---- Phase 1: remove development residue ----
  const junkUsers = await users.find({ email: TEST_EMAIL_RE }).toArray()
  const junkEmails = junkUsers.map((u) => u.email)
  const junkIds = junkUsers.map((u) => u._id)

  if (junkUsers.length) {
    const r1 = await accounts.deleteMany({ userId: { $in: junkIds } })
    const r2 = await sessions.deleteMany({ userId: { $in: junkIds } })
    const r3 = await users.deleteMany({ _id: { $in: junkIds } })
    console.log(`- removed ${r3.deletedCount} test users, ${r1.deletedCount} credentials, ${r2.deletedCount} sessions`)
    console.log(`  (${junkEmails.join(", ")})`)
  }

  const junkServices = await services.find({ technicianEmail: { $in: junkEmails } }).toArray()
  if (junkServices.length) {
    const ids = junkServices.map((s) => s._id)
    const rb = await bookings.deleteMany({ serviceId: { $in: ids.map(String) } })
    const rs = await services.deleteMany({ _id: { $in: ids } })
    console.log(`- removed ${rs.deletedCount} test services and ${rb.deletedCount} bookings on them`)
  }

  // bookings left behind by test customers (no service of theirs)
  const orphanBookings = await bookings.deleteMany({
    $or: [{ customerEmail: TEST_EMAIL_RE }, { technicianEmail: { $in: junkEmails } }],
  })
  if (orphanBookings.deletedCount) console.log(`- removed ${orphanBookings.deletedCount} test bookings`)

  // orphaned sessions whose user no longer exists
  const aliveIds = new Set((await users.find({}, { projection: { _id: 1 } }).toArray()).map((u) => String(u._id)))
  const allSessions = await sessions.find({}, { projection: { userId: 1 } }).toArray()
  const dead = allSessions.filter((s) => !aliveIds.has(String(s.userId))).map((s) => s._id)
  if (dead.length) {
    await sessions.deleteMany({ _id: { $in: dead } })
    console.log(`- removed ${dead.length} orphaned sessions`)
  }

  // payments whose booking no longer exists (stale records from test runs)
  const payments = db.collection("payments")
  const liveBookingIds = new Set(
    (await bookings.find({}, { projection: { _id: 1 } }).toArray()).map((b) => String(b._id)),
  )
  const stalePayments = await payments.find({}, { projection: { bookingId: 1 } }).toArray()
  const staleIds = stalePayments.filter((p) => !liveBookingIds.has(String(p.bookingId))).map((p) => p._id)
  if (staleIds.length) {
    await payments.deleteMany({ _id: { $in: staleIds } })
    console.log(`- removed ${staleIds.length} orphaned payments`)
  }

  if (CLEAN_ONLY) {
    console.log("\nClean-only pass done.")
    process.exit(0)
  }

  // ---- Phase 2: fresh demo dataset ----
  if (FRESH) {
    const dTech = await services.deleteMany({ technicianEmail: DEMO_TECH.email })
    const dBk = await bookings.deleteMany({ technicianEmail: DEMO_TECH.email })
    const dPay = await db.collection("payments").deleteMany({ technicianEmail: DEMO_TECH.email })
    console.log(`- wiped demo data (${dTech.deletedCount} services, ${dBk.deletedCount} bookings, ${dPay.deletedCount} payments)`)
  }

  await ensureUser(users, accounts, DEMO_TECH, "technician")
  await ensureUser(users, accounts, DEMO_CUSTOMER, "customer")

  const existingDemoServices = await services.countDocuments({ technicianEmail: DEMO_TECH.email })
  if (existingDemoServices === 0) {
    const docs = DEMO_SERVICES.map((s, i) => ({
      ...s,
      technicianName: DEMO_TECH.name,
      technicianEmail: DEMO_TECH.email,
      approvalStatus: "approved",
      isAvailable: true,
      createdAt: new Date(Date.now() - (5 + i) * day),
    }))
    const result = await services.insertMany(docs)
    console.log(`+ seeded ${result.insertedCount} approved services`)

    const byTitle = new Map(docs.map((d, i) => [d.title, { ...d, _id: result.insertedIds[i] }]))
    const bk = demoBookings(byTitle, DEMO_TECH, { ...DEMO_CUSTOMER, email: DEMO_CUSTOMER.email })
    const rb = await bookings.insertMany(bk)
    console.log(`+ seeded ${rb.insertedCount} bookings (requested / in-progress / completed-unpaid)`)
  } else {
    console.log(`= demo services already present (${existingDemoServices}) — skipping`)
  }

  const counts = {
    users: await users.countDocuments(),
    services: await services.countDocuments(),
    bookings: await bookings.countDocuments(),
  }
  console.log(`\nDone. DB now has ${counts.users} users, ${counts.services} services, ${counts.bookings} bookings.`)
  console.log("\nDemo logins:")
  console.log(`  admin       admin@fixmate.dev        FixMate#Admin2026`)
  console.log(`  technician  ${DEMO_TECH.email}   ${DEMO_TECH.password}`)
  console.log(`  customer    ${DEMO_CUSTOMER.email}     ${DEMO_CUSTOMER.password}`)
} catch (error) {
  console.error("Seed failed:", error.message)
  process.exitCode = 1
} finally {
  await client.close()
}
