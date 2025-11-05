"use client";

import { useState, useMemo } from "react";
import type { Task, ScheduleItem, Availability } from "@/lib/types";
import { generateScheduleAction } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/header";
import { ScheduleView } from "@/components/schedule-view";
import { TaskSidebar } from "@/components/task-sidebar";
import { MainContent } from "@/components/main-content";
import { AppWrapper } from "@/components/app-wrapper";

export function TimeWiseAI() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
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
    if (availability.length === 0) {
      toast({
        variant: "destructive",
        title: "No availability selected",
        description: "Please select your available time slots on the calendar.",
      });
      return;
    }

    setIsLoading(true);
    const result = await generateScheduleAction({ tasks, availability });
    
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
        <Header />
        <ScheduleView
          schedule={schedule}
          availability={availability}
          setAvailability={setAvailability}
          isLoading={isLoading}
        />
      </MainContent>
    </AppWrapper>
  );
}
