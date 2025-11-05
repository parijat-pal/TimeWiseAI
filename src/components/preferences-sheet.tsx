"use client"

import * as React from "react"
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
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
import { useToast } from "@/hooks/use-toast";
import type { Preference } from "@/lib/types";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { EditPreferenceDialog } from "./edit-preference-dialog";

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

export const timeSlots = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2).toString().padStart(2, '0');
  const minute = (i % 2 === 0 ? '00' : '30');
  return `${hour}:${minute}`;
});

export const dayOptions = ['Daily', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];


export function PreferencesSheet({ open, onOpenChange, preferences, onPreferencesChange }: { open: boolean, onOpenChange: (open: boolean) => void, preferences: Preference[], onPreferencesChange: (preferences: Preference[]) => void }) {
  const [editingPreference, setEditingPreference] = React.useState<Preference | null>(null);
  const { toast } = useToast();

  const form = useForm<PreferenceFormValues>({
    resolver: zodResolver(preferenceFormSchema),
    defaultValues: {
      name: "",
      days: [],
      startTime: "09:00",
      endTime: "10:00",
    },
  });

  const onSubmit = (data: PreferenceFormValues) => {
    const newPreference: Preference = {
      id: crypto.randomUUID(),
      ...data,
      days: data.days as Preference['days'],
    };
    onPreferencesChange([...preferences, newPreference]);
    toast({ title: "Preference Added", description: `${data.name} has been added to your fixed schedule.` });
    form.reset({ name: "", days: [], startTime: "09:00", endTime: "10:00" });
  };
  
  const handleUpdatePreference = (updatedPreference: Preference) => {
    onPreferencesChange(preferences.map(p => p.id === updatedPreference.id ? updatedPreference : p));
    setEditingPreference(null);
    toast({ title: "Preference Updated" });
  };

  const handleRemovePreference = (id: string) => {
    onPreferencesChange(preferences.filter(p => p.id !== id));
    toast({ title: "Preference Removed", variant: "destructive" });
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
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:w-[540px] flex flex-col">
          <SheetHeader>
            <SheetTitle>Manage Preferences</SheetTitle>
            <SheetDescription>
              Set your fixed, recurring events like meals or workouts. The AI will schedule tasks around these times.
            </SheetDescription>
          </SheetHeader>
          
          <div className="p-1">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Preference Name</FormLabel><FormControl><Input placeholder="e.g., Lunch, Gym" {...field} /></FormControl><FormMessage /></FormItem>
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
                          {timeSlots.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    <FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="endTime" render={({ field }) => (
                    <FormItem><FormLabel>End Time</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          {timeSlots.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    <FormMessage /></FormItem>
                  )} />
                </div>

                <Button type="submit" className="w-full"><Plus className="mr-2" /> Add Preference</Button>
              </form>
            </Form>
          </div>
          
          <Separator className="my-4" />

          <ScrollArea className="flex-grow">
              <h3 className="text-lg font-semibold tracking-tight mb-2 px-1">Your Preferences</h3>
              <div className="space-y-2 px-1">
                {preferences.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No preferences set.</p>
                ) : (
                  preferences.map(pref => (
                    <div key={pref.id} className="p-3 rounded-md border bg-card relative group">
                      <div className="absolute top-1 right-1 flex items-center">
                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => setEditingPreference(pref)}>
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemovePreference(pref.id)}>
                          <Trash2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </div>
                      <p className="font-semibold text-sm pr-12">{pref.name}</p>
                      <div className="flex items-center text-xs text-muted-foreground mt-1">
                        <span>{pref.startTime} - {pref.endTime}</span>
                        <span className="ml-auto font-medium">{pref.days.join(', ')}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
      {editingPreference && (
         <EditPreferenceDialog
           preference={editingPreference}
           onSave={handleUpdatePreference}
           onOpenChange={(isOpen) => !isOpen && setEditingPreference(null)}
         />
      )}
    </>
  )
}
