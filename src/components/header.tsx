import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import { PlusCircle } from "lucide-react";

type HeaderProps = {
  onAddTaskClick: () => void;
};

export function Header({ onAddTaskClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center">
        <div className="flex-1 flex items-center justify-start">
            <div className="flex items-center gap-2">
                <Logo className="h-6 w-6 text-primary" />
                <h1 className="text-2xl font-bold tracking-tight font-headline">
                    TimeWise AI
                </h1>
            </div>
        </div>
        
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Button onClick={onAddTaskClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Tasks & Generate
          </Button>
        </div>
      </div>
    </header>
  );
}
