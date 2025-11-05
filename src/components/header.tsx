import { UserNav } from "@/components/user-nav";

export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background px-4 sm:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Schedule
        </h1>
        <p className="text-muted-foreground">
          Here is your weekly schedule. Click and drag to set your availability.
        </p>
      </div>
      <UserNav />
    </header>
  );
}
