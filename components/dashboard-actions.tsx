"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Truck, Wallet, RefreshCw, Code } from "lucide-react"

export function DashboardActions() {
  // Define the actions with proper links
  const actions = [
    {
      title: "View Packages",
      description: "Browse your reusable packages",
      icon: <Package className="h-8 w-8 text-blue-500" />,
      href: "/packages",
    },
    {
      title: "Track Shipments",
      description: "Monitor your active shipments",
      icon: <Truck className="h-8 w-8 text-green-500" />,
      href: "/shipments",
    },
    {
      title: "Manage Wallet",
      description: "Connect and manage your Sui wallet",
      icon: <Wallet className="h-8 w-8 text-purple-500" />,
      href: "/wallet",
    },
    {
      title: "IoT Simulation",
      description: "Simulate IoT sensor data",
      icon: <RefreshCw className="h-8 w-8 text-orange-500" />,
      href: "/iot-simulation",
    },
    {
      title: "Smart Contracts",
      description: "Interact with blockchain contracts",
      icon: <Code className="h-8 w-8 text-indigo-500" />,
      href: "/contracts",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {actions.map((action) => (
        <Card key={action.title} className="h-full transition-all hover:shadow-md">
          <Link href={action.href} className="block h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">{action.title}</CardTitle>
              {action.icon}
            </CardHeader>
            <CardContent>
              <CardDescription>{action.description}</CardDescription>
            </CardContent>
          </Link>
        </Card>
      ))}
    </div>
  )
}
