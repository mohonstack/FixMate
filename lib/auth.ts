import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.MONGODB_URI as string)
const db = client.db("fixmate")

/**
 * Extra origins BetterAuth may receive requests from (production domain,
 * preview deploys). Comma separated in .env — never hardcoded.
 */
const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
    },
    user: {
        additionalFields: {
            // 'admin' is intentionally NOT part of the sign-up input: admins are
            // seeded directly in the database (scripts/seed-admin.mjs), so nobody
            // can register themselves as an admin.
            role: {
                type: ["customer", "technician"] as const,
                input: true,
                defaultValue: "customer",
                returned: true,
            },
            phone: {
                type: "string",
                input: true,
                defaultValue: "",
                returned: true,
            },
            area: {
                type: "string",
                input: true,
                defaultValue: "",
                returned: true,
            },
            bio: {
                type: "string",
                input: true,
                defaultValue: "",
                returned: true,
            },
        },
    },
    trustedOrigins: [
        ...new Set(
            [...trustedOrigins, process.env.BETTER_AUTH_URL].filter(
                (origin): origin is string => Boolean(origin),
            ),
        ),
    ],
    database: mongodbAdapter(db, {
        client,
    }),
})
