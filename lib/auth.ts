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
    /**
     * Security hooks:
     * BetterAuth does not validate `additionalFields` values against their
     * declared type at runtime, so a crafted sign-up request could otherwise
     * claim role=admin. Roles are therefore forced here, and the user-facing
     * update endpoint can never change a role (only the admin API does that,
     * writing to the database directly).
     */
    databaseHooks: {
        user: {
            create: {
                before: async (user) => ({
                    data: {
                        ...user,
                        role: user.role === "technician" ? "technician" : "customer",
                        phone: typeof user.phone === "string" ? user.phone : "",
                        area: typeof user.area === "string" ? user.area : "",
                        bio: typeof user.bio === "string" ? user.bio : "",
                    },
                }),
            },
            update: {
                before: async (user) => {
                    const data: Record<string, unknown> = { ...user }
                    // Role changes only happen through the admin endpoint.
                    delete data.role
                    for (const field of ["phone", "area", "bio"]) {
                        if (field in data && typeof data[field] !== "string") delete data[field]
                    }
                    return { data }
                },
            },
        },
    },
    database: mongodbAdapter(db, {
        client,
    }),
})
