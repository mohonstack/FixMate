import type { Metadata } from "next"
import { Suspense } from "react"
import SignInContent from "./SignInContent"

export const metadata: Metadata = {
    title: "Sign In",
    description: "Sign in to FixMate to book repairs, manage incoming jobs or review payments.",
}

export default function SignInPage() {
    return (
        <Suspense fallback={<div>Loading sign in...</div>}>
            <SignInContent />
        </Suspense>
    )
}
