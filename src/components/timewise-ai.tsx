"use client";

import { useState } from "react";
import { type Task, type ScheduleItem } from "@/lib/types";
import { generateScheduleAction, regenerateBlockAction } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";

import { Header } from "@/components/header";
import { ScheduleView } from "@/components/schedule-view";
import Image from "next/image";
import { Button } from "./ui/button";
import { TaskFormDialog } from "./task-form-dialog";

export function TimeWiseAI() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const { toast } = useToast();

  const placeholderImage = PlaceHolderImages.find(p => p.id === 'schedule-placeholder');

  const handleGenerateSchedule = async (newOrUpdatedTasks: Task[], updatedTaskId?: string) => {
    setIsLoading(true);
  
    let allTasks: Task[];
  
    if (updatedTaskId) {
      // This is an update, replace the old task with the updated one
      allTasks = tasks.map(t => t.id === updatedTaskId ? newOrUpdatedTasks[0] : t);
    } else {
      // This is for adding new tasks
      allTasks = [...tasks, ...newOrUpdatedTasks];
    }
  
    setTasks(allTasks);
  
    const result = await generateScheduleAction(allTasks);
    
    if (result.success && result.schedule) {
      setSchedule(result.schedule);
      toast({
        title: "Success!",
        description: updatedTaskId ? "Your schedule has been updated." : "Your new schedule has been generated.",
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
    setTaskToEdit(null);
  };
  
  const handleRegenerateBlock = async (blockToRegen: ScheduleItem) => {
    setIsLoading(true);
    const result = await regenerateBlockAction(blockToRegen, tasks || []);
    setIsLoading(false);

    if (result.success && result.newBlock) {
      setSchedule(currentSchedule => 
        currentSchedule.map(item => item.id === result.newBlock!.id ? result.newBlock! : item)
      );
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
    setTaskToEdit(null);
    setIsDialogOpen(true);
  }

  const handleEditBlock = (blockToEdit: ScheduleItem) => {
    const task = tasks.find(t => t.name === blockToEdit.taskName);
    if (task) {
      setTaskToEdit(task);
      setIsDialogOpen(true);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not find the original task to edit.",
      });
    }
  };

  const handleLogout = () => {
    // No-op
  }

  const handleRemoveTask = (taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
  }


  return (
    <div className="flex flex-col min-h-screen">
      <Header onAddTaskClick={handleAddTaskClick} />
      <TaskFormDialog 
        isOpen={isDialogOpen} 
        setIsOpen={setIsDialogOpen}
        onGenerateSchedule={handleGenerateSchedule}
        isGenerating={isLoading}
        existingTasks={tasks}
        onRemoveTask={handleRemoveTask}
        taskToEdit={taskToEdit}
      />

      <main className="flex-grow p-4 md:p-8">
        {schedule.length > 0 || isLoading ? (
          <ScheduleView 
            schedule={schedule} 
            onRegenerateBlock={handleRegenerateBlock} 
            onEditBlock={handleEditBlock}
            isLoading={isLoading}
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
            <h2 className="text-3xl font-bold text-foreground/90 font-headline">Welcome to TimeWise AI!</h2>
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
