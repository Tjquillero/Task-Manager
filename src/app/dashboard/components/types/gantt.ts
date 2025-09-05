// types/gantt.ts

export interface Task {
  id: string;
  name: string;
  start_date: string;
  due_date: string;
  status?: string;
  grupo?: string;
  description?: string;
  assignee?: string;
  project_id?: string;
}

export interface GanttTask extends Task {
  dependencies?: string[];
  assignee?: string;
  project_id?: string;
}
