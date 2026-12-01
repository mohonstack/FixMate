import type { Metadata } from "next"
import { Suspense } from "react"
import SignUpContent from "./SignUpContent"

export const metadata: Metadata = {
    title: "Create an Account",
    description:
        "Join FixMate as a customer to book repairs, or as a technician to list your services and earn.",
}

export default function SignUpPage() {
    return (
        <Suspense fallback={<div>Loading sign up...</div>}>
            <SignUpContent />
        </Suspense>
    )
}
