export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-auto min-h-16 items-center border-b bg-background px-4 py-2 sm:px-8">
      <div className="flex-grow">
        <h1 className="text-2xl font-bold tracking-tight">
          Schedule
        </h1>
        <p className="text-muted-foreground text-sm">
          Here is your weekly schedule. Click and drag on the calendar to set your availability.
        </p>
      </div>
    </header>
  );
}
