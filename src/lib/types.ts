export type Availability = {
  day: string;
  startTime: string;
  endTime: string;
};

export type Task = {
  id: string;
  name: string;
  duration: number;
  deadline?: string;
  importance: number;
  availability: Availability[];
};

export type ScheduleItem = {
  id: string;
  taskName: string;
  day: string;
  startTime: string;
  endTime: string;
};
