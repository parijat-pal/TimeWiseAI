import { ModeToggle } from "./mode-toggle";
import type { Preference } from "@/lib/types";

type HeaderProps = {
  preferences: Preference[];
  onPreferencesChange: (preferences: Preference[]) => void;
};

export function Header({ preferences, onPreferencesChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-auto min-h-16 items-center justify-between border-b bg-background px-4 py-2 sm:px-8">
      <div className="flex-grow">
        <h1 className="text-2xl font-bold tracking-tight">
          Schedule
        </h1>
        <p className="text-muted-foreground text-sm">
          Here is your weekly schedule. Add tasks and let the AI generate your timetable.
        </p>
      </div>
      <ModeToggle preferences={preferences} onPreferencesChange={onPreferencesChange} />
    </header>
  );
}
