"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Workflow, Plus } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"

export function AppSidebar() {
  const pathname = usePathname()

  const menuItems = [
    { title: "Home", href: "/", icon: Home },
    { title: "Workflows", href: "/workflow", icon: Workflow },
    { title: "Add Workflow", href: "/workflow/create", icon: Plus },
  ]

  return (
    <Sidebar className="border-r bg-zinc-50 dark:bg-zinc-900">
      {/* Header */}
      <SidebarHeader className="border-b bg-white/50 dark:bg-zinc-800/50 backdrop-blur p-5">
        <div className="flex items-center gap-3">
          <Image
            src="/N8N/logo.png"
            alt="N8N Logo"
            width={40}
            height={40}
          />
          <span className="text-xl font-bold tracking-tight bg-orange-600 p-2 rounded-lg text-white">
            N8N
          </span>
        </div>
      </SidebarHeader>

      {/* Menu */}
      <SidebarContent className="px-5 py-8">
      <SidebarMenu className="space-y-4">
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon

          return (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={false} // disable built-in styling
                className={`
                  w-full
                  shadow-sm
                  transition-all
                  duration-200
                  ${
                    isActive
                      ? "bg-orange-600 text-white shadow-lg"
                      : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  }
                `}
              >
                <Link
                  href={item.href}
                  className="flex items-center gap-4  text-2xl font-semibold"
                >
                  <Icon size={22} />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarContent>
    </Sidebar>
  )
}