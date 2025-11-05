"use client";

import { useState } from "react";
import type { Task, ScheduleItem, Preference } from "@/lib/types";
import { generateScheduleAction } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/header";
import { ScheduleView } from "@/components/schedule-view";
import { TaskSidebar } from "@/components/task-sidebar";
import { MainContent } from "@/components/main-content";
import { AppWrapper } from "@/components/app-wrapper";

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
    
    if (result.success && result.schedule) {
      setSchedule(result.schedule);
      toast({
        title: "Schedule Generated!",
        description: "Your tasks have been optimally arranged.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Failed to generate schedule.",
      });
    }
    setIsLoading(false);
  };

  return (
    <AppWrapper>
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
        />
      </MainContent>
    </AppWrapper>
  );
}
