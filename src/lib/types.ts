export type Availability = {
  day: string;
  startTime: string;
  endTime: string;
};

export type Task = {
  id: string;
  name: string;
  deadline?: string;
  priority: 'Low' | 'Medium' | 'High';
  availability: Availability[];
};

export type ScheduleItem = {
  id: string;
  taskName: string;
  day: string;
  startTime: string;
  endTime: string;
};
