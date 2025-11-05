'use client';

import { useUser } from "@/firebase";
import { TimeWiseAI } from "@/components/timewise-ai";
import { AuthComponent } from "@/components/auth-component";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background">
      {user ? <TimeWiseAI /> : <AuthComponent />}
    </div>
  );
}
