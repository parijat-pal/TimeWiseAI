"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ScheduleItem, Task } from "@/lib/types";
import { timeSlots, dayOptions } from "./preferences-sheet";
import { Trash2, Wand2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const scheduleBlockFormSchema = z.object({
  taskName: z.string().min(1, "Task name cannot be empty."),
  day: z.string().min(1, "Day cannot be empty."),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
}).refine(data => data.startTime < data.endTime, {
  message: "End time must be after start time.",
  path: ["endTime"],
});

type ScheduleBlockFormValues = z.infer<typeof scheduleBlockFormSchema>;

type EditScheduleBlockDialogProps = {
  scheduleBlock: ScheduleItem;
  onSave: (scheduleBlock: ScheduleItem) => void;
  onDelete: (scheduleBlockId: string) => void;
  onRegenerate: (scheduleBlock: ScheduleItem) => void;
  onOpenChange: (open: boolean) => void;
  tasks: Task[];
};

export function EditScheduleBlockDialog({
  scheduleBlock,
  onSave,
  onDelete,
  onRegenerate,
  onOpenChange,
  tasks,
}: EditScheduleBlockDialogProps) {
  const form = useForm<ScheduleBlockFormValues>({
    resolver: zodResolver(scheduleBlockFormSchema),
    defaultValues: {
      taskName: scheduleBlock.taskName,
      day: scheduleBlock.day,
      startTime: scheduleBlock.startTime,
      endTime: scheduleBlock.endTime,
    },
  });

  const onSubmit = (data: ScheduleBlockFormValues) => {
    onSave({
      ...scheduleBlock,
      ...data,
    });
  };

  const weekDayOptions = dayOptions.filter(d => d !== 'Daily');

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Edit Schedule Block</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="taskName" render={({ field }) => (
                <FormItem><FormLabel>Task</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      {tasks.map(task => <SelectItem key={task.id} value={task.name}>{task.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                <FormMessage /></FormItem>
            )} />

            <FormField control={form.control} name="day" render={({ field }) => (
                <FormItem><FormLabel>Day</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      {weekDayOptions.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                    </SelectContent>
                  </Select>
                <FormMessage /></FormItem>
            )} />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="startTime" render={({ field }) => (
                <FormItem><FormLabel>Start Time</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      {timeSlots.map(time => <SelectItem key={`start-${time}`} value={time}>{time}</SelectItem>)}
                    </SelectContent>
                  </Select>
                <FormMessage /></FormItem>
              )} />
               <FormField control={form.control} name="endTime" render={({ field }) => (
                <FormItem><FormLabel>End Time</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      {timeSlots.map(time => <SelectItem key={`end-${time}`} value={time}>{time}</SelectItem>)}
                    </SelectContent>
                  </Select>
                <FormMessage /></FormItem>
              )} />
            </div>
            
            <DialogFooter className="!mt-6">
               <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive" className="mr-auto">
                        <Trash2 className="mr-2 h-4 w-4"/> Remove
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will remove the task "{scheduleBlock.taskName}" from your schedule. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete(scheduleBlock.id)}>
                        Confirm
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

              <Button type="button" variant="secondary" onClick={() => onRegenerate(scheduleBlock)}>
                <Wand2 className="mr-2 h-4 w-4" /> Regenerate
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
