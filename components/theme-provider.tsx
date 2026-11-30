"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      // The site is designed light (white navbar/hero/footer); the auth pages
      // bring their own dark canvas. Without this, `system`/`dark` visitors got
      // a near-black `--background` from globals.css.
      defaultTheme="light"
      // Separate storage key so an older stored "system"/"dark" value in
      // returning visitors' localStorage can't flip the site back to black.
      storageKey="fixmate-theme"
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}

export { ThemeProvider }
