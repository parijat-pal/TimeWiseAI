"use client";

import { useState, useMemo } from "react";
import { type Task, type ScheduleItem } from "@/lib/types";
import { generateScheduleAction, regenerateBlockAction } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useUser, useFirestore, useCollection, useMemoFirebase, useAuth } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";


import { Header } from "@/components/header";
import { ScheduleView } from "@/components/schedule-view";
import Image from "next/image";
import { Button } from "./ui/button";
import { TaskFormDialog } from "./task-form-dialog";

export function TimeWiseAI() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const placeholderImage = PlaceHolderImages.find(p => p.id === 'schedule-placeholder');

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'tasks');
  }, [firestore, user]);
  const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(tasksQuery);

  const scheduleQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'scheduleBlocks');
  }, [firestore, user]);
  const { data: schedule, isLoading: scheduleLoading } = useCollection<ScheduleItem>(scheduleQuery);

  const handleGenerateSchedule = async (newTasks: Task[]) => {
    if (!user || !firestore) return;

    // First, save all new tasks to Firestore
    newTasks.forEach(task => {
        const taskCollectionRef = collection(firestore, `users/${user.uid}/tasks`);
        addDocumentNonBlocking(taskCollectionRef, task);
    });
    
    setIsLoading(true);

    const allTasks = tasks ? [...tasks, ...newTasks] : newTasks;

    const result = await generateScheduleAction(allTasks);
    
    if (result.success && result.schedule) {
      // Clear old schedule
      if(schedule) {
        schedule.forEach(item => {
            const docRef = doc(firestore, `users/${user.uid}/scheduleBlocks/${item.id}`);
            deleteDocumentNonBlocking(docRef);
        });
      }

      // Add new schedule
      result.schedule.forEach(item => {
        const scheduleCollectionRef = collection(firestore, `users/${user.uid}/scheduleBlocks`);
        const docRef = doc(scheduleCollectionRef, item.id);
        addDocumentNonBlocking(doc(firestore, `users/${user.uid}/scheduleBlocks`, item.id), item);
      });

      toast({
        title: "Success!",
        description: "Your new schedule has been generated.",
        variant: "default",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Failed to generate schedule.",
      });
    }
    setIsLoading(false);
    setIsDialogOpen(false);
  };
  
  const handleRegenerateBlock = async (blockToRegen: ScheduleItem) => {
    setIsLoading(true);
    const result = await regenerateBlockAction(blockToRegen, tasks || []);
    setIsLoading(false);

    if (result.success && result.newBlock) {
      // The useCollection hook will automatically update the UI
      toast({
        title: "Block Regenerated",
        description: `Moved "${result.newBlock.taskName}" to a new slot.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Regeneration Failed",
        description: result.error || "Could not find a new slot for this block.",
      });
    }
  };

  const handleAddTaskClick = () => {
    setIsDialogOpen(true);
  }

  const auth = useAuth();

  const handleLogout = () => {
    auth.signOut();
  }


  return (
    <div className="flex flex-col min-h-screen">
      <Header onAddTaskClick={handleAddTaskClick} onLogout={handleLogout} />
      <TaskFormDialog 
        isOpen={isDialogOpen} 
        setIsOpen={setIsDialogOpen}
        onGenerateSchedule={handleGenerateSchedule}
        isGenerating={isLoading}
        existingTasks={tasks || []}
      />

      <main className="flex-grow p-4 md:p-8">
        {(schedule && schedule.length > 0) || isLoading || scheduleLoading ? (
          <ScheduleView 
            schedule={schedule || []} 
            onRegenerateBlock={handleRegenerateBlock} 
            isLoading={isLoading || scheduleLoading || tasksLoading}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center mt-16 md:mt-24">
            {placeholderImage &&
                <Image
                    src={placeholderImage.imageUrl}
                    alt={placeholderImage.description}
                    data-ai-hint={placeholderImage.imageHint}
                    width={256}
                    height={256}
                    className="rounded-full object-cover shadow-lg mb-8"
                />
            }
            <h2 className="text-3xl font-bold text-foreground/90 font-headline">Welcome to TimeWise AI, {user?.displayName || user?.email}!</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              Ready to optimize your week? Add your tasks and let our AI create the perfect schedule for you.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="mt-6" size="lg">
              Add Your First Task
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
