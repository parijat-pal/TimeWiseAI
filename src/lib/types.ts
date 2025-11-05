export type Availability = {
  day: string;
  startTime: string;
  endTime: string;
};

export type Task = {
  id: string;
  name: string;
  deadline?: string;
  importance: number;
  availability: Availability[];
  userId?: string;
};

export type ScheduleItem = {
  id: string;
  taskName: string;
  day: string;
  startTime: string;
  endTime: string;
  userId?: string;
};
