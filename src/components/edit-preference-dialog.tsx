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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Preference } from "@/lib/types";
import { timeSlots, dayOptions } from "./preferences-sheet";

const preferenceFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  days: z.array(z.string()).nonempty("At least one day must be selected."),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:mm)."),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:mm)."),
}).refine(data => data.startTime < data.endTime, {
  message: "End time must be after start time.",
  path: ["endTime"],
});

type PreferenceFormValues = z.infer<typeof preferenceFormSchema>;

type EditPreferenceDialogProps = {
  preference: Preference;
  onSave: (preference: Preference) => void;
  onOpenChange: (open: boolean) => void;
};

export function EditPreferenceDialog({ preference, onSave, onOpenChange }: EditPreferenceDialogProps) {
  const form = useForm<PreferenceFormValues>({
    resolver: zodResolver(preferenceFormSchema),
    defaultValues: {
      name: preference.name,
      days: preference.days,
      startTime: preference.startTime,
      endTime: preference.endTime,
    },
  });

  const onSubmit = (data: PreferenceFormValues) => {
    onSave({
      ...preference,
      ...data,
      days: data.days as Preference['days'],
    });
  };

  const handleDaySelect = (day: string) => {
    const currentDays = form.getValues("days");
    if (currentDays.includes(day)) {
      form.setValue("days", currentDays.filter(d => d !== day));
    } else {
       if (day === 'Daily') {
         form.setValue("days", ['Daily']);
       } else {
         const filteredDays = currentDays.filter(d => d !== 'Daily');
         form.setValue("days", [...filteredDays, day]);
       }
    }
  };

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Preference</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Preference Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />

            <FormItem>
              <FormLabel>Days</FormLabel>
              <div className="flex flex-wrap gap-2 pt-2">
                {dayOptions.map(day => (
                  <Button
                    key={day}
                    type="button"
                    variant={form.watch("days").includes(day) ? "default" : "outline"}
                    onClick={() => handleDaySelect(day)}
                    size="sm"
                  >
                    {day}
                  </Button>
                ))}
              </div>
              <FormMessage>{form.formState.errors.days?.message}</FormMessage>
            </FormItem>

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
            
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
