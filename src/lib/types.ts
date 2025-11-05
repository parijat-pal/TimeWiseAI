export type Availability = {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
};

export type Task = {
  id: string;
  name: string;
  deadline?: string;
  priority: 'Low' | 'Medium' | 'High';
  duration: number;
};

export type ScheduleItem = {
  id: string;
  taskName: string;
  day: string;
  startTime: string;
  endTime: string;
};

export type Preference = {
  id: string;
  name: string;
  days: ('Daily' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[];
  startTime: string;
  endTime: string;
};
