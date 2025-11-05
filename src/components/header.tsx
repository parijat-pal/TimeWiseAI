import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import { PlusCircle, LogOut } from "lucide-react";
import { useAuth } from "@/firebase";

type HeaderProps = {
  onAddTaskClick: () => void;
  onLogout: () => void;
};

export function Header({ onAddTaskClick, onLogout }: HeaderProps) {
  const auth = useAuth();
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
        <div className="flex gap-2 items-center">
          <Logo className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight font-headline">
            TimeWise AI
          </h1>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Button onClick={onAddTaskClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Tasks & Generate
          </Button>
          <Button onClick={() => auth.signOut()} variant="outline">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
