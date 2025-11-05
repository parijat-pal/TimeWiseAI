"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Plus, Trash2, Loader2, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Task, Preference } from "@/lib/types";
import { Logo } from "./icons";

const taskFormSchema = z.object({
  name: z.string().min(2, { message: "Task name must be at least 2 characters." }),
  duration: z.coerce.number().min(0.5, { message: "Duration must be at least 0.5 hours." }),
  deadline: z.date().optional(),
  priority: z.enum(['Low', 'Medium', 'High']),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

const defaultValues: Partial<TaskFormValues> = {
  name: "",
  duration: 1,
  priority: "Medium",
};

type TaskSidebarProps = {
  tasks: Task[];
  onTasksUpdate: (tasks: Task[]) => void;
  onGenerateSchedule: () => void;
  isGenerating: boolean;
  preferences: Preference[]; // Pass preferences down
  onPreferencesChange: (preferences: Preference[]) => void; // Pass handler down
};

export function TaskSidebar({ tasks, onTasksUpdate, onGenerateSchedule, isGenerating }: TaskSidebarProps) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  const onSubmit = (data: TaskFormValues) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      name: data.name,
      priority: data.priority,
      duration: data.duration,
      deadline: data.deadline ? format(data.deadline, "yyyy-MM-dd") : undefined,
    };
    onTasksUpdate([...tasks, newTask]);
    form.reset(defaultValues);
  };

  const handleRemoveTask = (taskId: string) => {
    onTasksUpdate(tasks.filter(t => t.id !== taskId));
  };

  return (
    <aside className="w-full md:w-96 flex flex-col border-r h-screen">
      <header className="p-4 border-b">
        <div className="flex items-center gap-2">
          <Logo className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">
            TimeWise AI
          </h1>
        </div>
      </header>
      
      <div className="p-4 flex-shrink-0">
        <h2 className="text-lg font-semibold tracking-tight">Add a New Task</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Task Name</FormLabel><FormControl><Input placeholder="e.g., Finish project report" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
             <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (hours)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.5" min="0.5" placeholder="e.g., 2" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="priority" render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="deadline" render={({ field }) => (
                  <FormItem><FormLabel>Deadline</FormLabel>
                  <Popover><PopoverTrigger asChild>
                      <FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button></FormControl>
                  </PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover>
                  <FormMessage /></FormItem>
              )} />
            </div>

            <Button type="submit" className="w-full"><Plus className="mr-2 h-4 w-4" /> Add Task</Button>
          </form>
        </Form>
      </div>
      
      <Separator />

      <ScrollArea className="flex-grow p-4">
        <h3 className="text-lg font-semibold tracking-tight mb-2">Task List ({tasks.length})</h3>
        <div className="space-y-2">
          {tasks.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-10">
              Your tasks will appear here.
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="p-3 rounded-md border bg-card relative group">
                <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveTask(task.id)}>
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
                <p className="font-semibold text-sm pr-6">{task.name}</p>
                <div className="flex items-center text-xs text-muted-foreground mt-1">
                  <span className={cn(
                    "px-2 py-0.5 rounded-full text-white text-xs",
                    task.priority === 'High' && 'bg-red-500',
                    task.priority === 'Medium' && 'bg-yellow-500',
                    task.priority === 'Low' && 'bg-blue-500',
                  )}>{task.priority}</span>
                  <span className="ml-2">{task.duration}hr</span>
                  {task.deadline && <span className="ml-auto">{format(new Date(task.deadline), "MMM d")}</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t mt-auto">
        <Button
          onClick={onGenerateSchedule}
          disabled={tasks.length === 0 || isGenerating}
          size="lg"
          className="w-full"
        >
          {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
          Generate Schedule
        </Button>
      </div>

    </aside>
  );
}
