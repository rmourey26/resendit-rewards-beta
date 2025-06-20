"use client"

import type React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

interface NavigationItem {
  name: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
}

interface MainNavigationProps {
  items: NavigationItem[]
  className?: string
}

export function MainNavigation({ items, className }: MainNavigationProps) {
  const pathname = usePathname()

  return (
    <nav className={cn("flex space-x-4", className)}>
      {items.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
              isActive
                ? "bg-tech-green/20 text-tech-mint"
                : "text-tech-mint/70 hover:text-tech-mint hover:bg-tech-green/10",
            )}
          >
            {item.icon && (
              <item.icon className={cn("mr-2 h-4 w-4", isActive ? "text-tech-mint" : "text-tech-mint/70")} />
            )}
            {item.name}
          </Link>
        )
      })}
    </nav>
  )
}
