"use client";

import { useState } from "react";
import type { Task, ScheduleItem, Preference } from "@/lib/types";
import { generateScheduleAction } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/header";
import { ScheduleView } from "@/components/schedule-view";
import { TaskSidebar } from "@/components/task-sidebar";
import { MainContent } from "@/components/main-content";
import { EditScheduleBlockDialog } from "./edit-schedule-block-dialog";

const initialPreferences: Preference[] = [
  { id: crypto.randomUUID(), name: 'Lunch', days: ['Daily'], startTime: '12:00', endTime: '13:00' },
  { id: crypto.randomUUID(), name: 'Dinner', days: ['Daily'], startTime: '19:00', endTime: '20:00' },
];

export function TimeWiseAI() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [preferences, setPreferences] = useState<Preference[]>(initialPreferences);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [editingBlock, setEditingBlock] = useState<ScheduleItem | null>(null);

  const handleUpdateTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
  };

  const handleGenerateSchedule = async () => {
    if (tasks.length === 0) {
      toast({
        variant: "destructive",
        title: "No tasks to schedule",
        description: "Please add at least one task before generating a schedule.",
      });
      return;
    }
    
    setIsLoading(true);
    const result = await generateScheduleAction({ tasks, preferences });
    
    if (result.success) {
      setSchedule(result.schedule || []);
      toast({
        title: "Schedule Generated!",
        description: "Your tasks have been optimally arranged.",
      });

      if (result.unscheduledTasks && result.unscheduledTasks.length > 0) {
        toast({
          variant: "destructive",
          title: "Some tasks could not be scheduled",
          description: `The following tasks could not fit into the schedule: ${result.unscheduledTasks.join(', ')}`,
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Failed to generate schedule.",
      });
    }
    setIsLoading(false);
  };

  const handleBlockClick = (item: ScheduleItem) => {
    setEditingBlock(item);
  };

  const handleUpdateBlock = (updatedBlock: ScheduleItem) => {
    setSchedule(schedule.map(b => b.id === updatedBlock.id ? updatedBlock : b));
    setEditingBlock(null);
    toast({ title: "Schedule Updated" });
  };

  const handleDeleteBlock = (blockId: string) => {
    setSchedule(schedule.filter(b => b.id !== blockId));
    setEditingBlock(null);
    toast({ title: "Task Removed from Schedule", variant: "destructive" });
  };

  const handleRegenerateBlock = (block: ScheduleItem) => {
    // This is a placeholder for the regeneration logic.
    // You would typically call another AI flow here.
    toast({ title: "Regenerating schedule block...", description: "This feature is coming soon!" });
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      <TaskSidebar 
        tasks={tasks}
        onTasksUpdate={handleUpdateTasks}
        onGenerateSchedule={handleGenerateSchedule}
        isGenerating={isLoading}
      />
      <MainContent>
        <Header 
          preferences={preferences}
          onPreferencesChange={setPreferences}
        />
        <ScheduleView
          schedule={schedule}
          preferences={preferences}
          isLoading={isLoading}
          onBlockClick={handleBlockClick}
        />
      </MainContent>
      {editingBlock && (
        <EditScheduleBlockDialog
          scheduleBlock={editingBlock}
          onSave={handleUpdateBlock}
          onDelete={handleDeleteBlock}
          onRegenerate={handleRegenerateBlock}
          onOpenChange={(isOpen) => !isOpen && setEditingBlock(null)}
          tasks={tasks}
        />
      )}
    </div>
  );
}
