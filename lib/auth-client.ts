import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

import type { auth } from "@/lib/auth"

export const authClient = createAuthClient({
    // No `baseURL` on purpose: better-auth then uses the current origin
    // (`window.location.origin` in the browser), so the same build works on
    // localhost, Vercel, and any custom domain. Never hardcode localhost here —
    // NEXT_PUBLIC_* values are inlined at build time and would point every
    // deployed client back at your machine.
    // Teaches the client about `user.additionalFields` declared in
    // `lib/auth.ts` (e.g. `role`), so `signUp.email({ role })` type-checks
    // and the session user is typed with those fields.
    plugins: [inferAdditionalFields<(typeof auth)["options"]>()],
})
