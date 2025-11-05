"use client"

import * as React from "react"
import { Moon, Sun, Settings, LifeBuoy } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { PreferencesSheet } from "./preferences-sheet"
import type { Preference } from "@/lib/types"

type ModeToggleProps = {
  preferences: Preference[];
  onPreferencesChange: (preferences: Preference[]) => void;
};

export function ModeToggle({ preferences, onPreferencesChange }: ModeToggleProps) {
  const { setTheme } = useTheme()
  const [isPreferencesOpen, setIsPreferencesOpen] = React.useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <Settings className="h-[1.2rem] w-[1.2rem] transition-all" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setTheme("light")}>
            <Sun className="mr-2 h-4 w-4" />
            Light
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("dark")}>
            <Moon className="mr-2 h-4 w-4" />
            Dark
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("system")}>
            <Settings className="mr-2 h-4 w-4" />
            System
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setIsPreferencesOpen(true)}>
            <LifeBuoy className="mr-2 h-4 w-4" />
            Preferences
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <PreferencesSheet 
        open={isPreferencesOpen} 
        onOpenChange={setIsPreferencesOpen}
        preferences={preferences}
        onPreferencesChange={onPreferencesChange}
      />
    </>
  )
}
