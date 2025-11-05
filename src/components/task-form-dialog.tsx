"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Plus, Trash2, X, Loader2 } from "lucide-react";
import { useUser, useFirestore } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

const availabilitySchema = z.object({
  day: z.string().nonempty({ message: "Day is required" }),
  startTime: z.string().nonempty({ message: "Start time is required" }),
  endTime: z.string().nonempty({ message: "End time is required" }),
});

const taskFormSchema = z.object({
  name: z.string().min(2, { message: "Task name must be at least 2 characters." }),
  duration: z.coerce.number().min(0.5, { message: "Duration must be at least 0.5 hours." }),
  deadline: z.date().optional(),
  importance: z.number().min(1).max(10),
  availability: z.array(availabilitySchema).min(1, { message: "At least one availability slot is required." }),
}).refine(data => {
  for (const avail of data.availability) {
    if (avail.startTime >= avail.endTime) {
      return false;
    }
  }
  return true;
}, {
  message: "End time must be after start time for all availability slots.",
  path: ["availability"],
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

const defaultValues: Partial<TaskFormValues> = {
  name: "",
  duration: 1,
  importance: 5,
  availability: [{ day: "Monday", startTime: "09:00", endTime: "17:00" }],
};

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type TaskFormDialogProps = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onGenerateSchedule: (tasks: Task[]) => void;
  isGenerating: boolean;
  existingTasks: Task[];
};

export function TaskFormDialog({ isOpen, setIsOpen, onGenerateSchedule, isGenerating, existingTasks }: TaskFormDialogProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { user } = useUser();
  const firestore = useFirestore();
  
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "availability",
  });

  const onSubmit = (data: TaskFormValues) => {
    const newTask: Task = {
      ...data,
      id: crypto.randomUUID(),
      deadline: data.deadline ? format(data.deadline, "yyyy-MM-dd") : undefined,
    };
    setTasks(currentTasks => [...currentTasks, newTask]);
    form.reset(defaultValues);
  };

  const handleRemoveTaskFromList = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };
  
  const handleRemoveTaskFromDb = (taskId: string) => {
    if (!user || !firestore) return;
    const docRef = doc(firestore, `users/${user.uid}/tasks/${taskId}`);
    deleteDocumentNonBlocking(docRef);
  }

  const handleGenerateClick = () => {
    if (tasks.length > 0 || existingTasks.length > 0) {
      onGenerateSchedule(tasks);
      setTasks([]); // Clear the temporary list
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Add Tasks and Availability</DialogTitle>
          <DialogDescription>
            Add new tasks or see your existing ones. When ready, click "Generate Schedule".
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4 max-h-[70vh]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 flex flex-col pr-4 overflow-y-auto">
              <h3 className="text-lg font-semibold">New Task Details</h3>
                <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Task Name</FormLabel><FormControl><Input placeholder="e.g., Study Calculus" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="duration" render={({ field }) => (
                        <FormItem><FormLabel>Duration (hours)</FormLabel><FormControl><Input type="number" step="0.5" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="deadline" render={({ field }) => (
                        <FormItem><FormLabel>Deadline (Optional)</FormLabel>
                        <Popover><PopoverTrigger asChild>
                            <FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button></FormControl>
                        </PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover>
                        <FormMessage /></FormItem>
                    )} />
                </div>
                <FormField control={form.control} name="importance" render={({ field }) => (
                    <FormItem><FormLabel>Importance: {field.value}</FormLabel>
                    <FormControl><Controller control={form.control} name="importance" render={({ field: { onChange, value }}) => (
                      <Slider defaultValue={[value]} min={1} max={10} step={1} onValueChange={(value) => onChange(value[0])} />
                    )}/></FormControl><FormMessage /></FormItem>
                )} />

                <div>
                    <FormLabel>Availability</FormLabel>
                    <div className="space-y-2 mt-2">
                        {fields.map((field, index) => (
                            <div key={field.id} className="flex gap-2 items-center">
                                <Controller
                                  control={form.control}
                                  name={`availability.${index}.day`}
                                  render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                      <SelectTrigger><SelectValue placeholder="Day" /></SelectTrigger>
                                      <SelectContent>{daysOfWeek.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}</SelectContent>
                                    </Select>
                                  )}
                                />
                                <Input type="time" {...form.register(`availability.${index}.startTime`)} />
                                <Input type="time" {...form.register(`availability.${index}.endTime`)} />
                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        ))}
                    </div>
                    <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ day: "", startTime: "", endTime: "" })}><Plus className="mr-2 h-4 w-4" /> Add Slot</Button>
                    <FormMessage>{form.formState.errors.availability?.message || form.formState.errors.availability?.root?.message}</FormMessage>
                </div>

              <Button type="submit" className="mt-auto">Add Task to List</Button>
            </form>
          </Form>

          <div className="flex flex-col">
            <h3 className="text-lg font-semibold">Task List</h3>
            <Separator className="my-2"/>
            <ScrollArea className="flex-grow h-80">
              <div className="space-y-3 pr-4">
                {[...existingTasks, ...tasks].length === 0 ? (
                  <div className="flex-grow flex items-center justify-center text-muted-foreground text-sm">Your added tasks will appear here.</div>
                ) : (
                  <>
                    {/* Display existing tasks from DB */}
                    {existingTasks.map((task) => (
                      <div key={task.id} className="p-3 rounded-lg border bg-accent/20 relative">
                        <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={() => handleRemoveTaskFromDb(task.id)}>
                          <Trash2 className="h-4 w-4 text-destructive/70" />
                        </Button>
                        <p className="font-semibold">{task.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {task.duration} hrs &bull; Importance: {task.importance}
                          {task.deadline && ` • Deadline: ${format(new Date(task.deadline), "MMM d")}`}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {task.availability.map((a, i) => (
                            <Badge key={i} variant="secondary">{`${a.day.substring(0, 3)} ${a.startTime}-${a.endTime}`}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                    {/* Display newly added tasks */}
                    {tasks.map((task) => (
                      <div key={task.id} className="p-3 rounded-lg border bg-accent/50 relative">
                        <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={() => handleRemoveTaskFromList(task.id)}>
                          <X className="h-4 w-4" />
                        </Button>
                        <p className="font-semibold">{task.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {task.duration} hrs &bull; Importance: {task.importance}
                          {task.deadline && ` • Deadline: ${format(new Date(task.deadline), "MMM d")}`}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {task.availability.map((a, i) => (
                            <Badge key={i} variant="secondary">{`${a.day.substring(0, 3)} ${a.startTime}-${a.endTime}`}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={handleGenerateClick}
            disabled={(tasks.length === 0 && existingTasks.length === 0) || isGenerating}
            size="lg"
            className="w-full md:w-auto"
          >
            {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Schedule ({tasks.length + existingTasks.length} {tasks.length + existingTasks.length === 1 ? 'task' : 'tasks'})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
