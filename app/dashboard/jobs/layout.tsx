import { SectionGuard } from "@/components/dashboard/section-guard"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SectionGuard roles={['technician']}>
      {children}
    </SectionGuard>
  )
}
