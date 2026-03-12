import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Task {
  id?: string;
  title: string;
  completed: boolean;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Task Manager';
  tasks: Task[] = [];
  newTaskTitle = '';
  editingTask: Task | null = null;
  editingTitle = '';
  apiBaseUrl = (window as any)['TASK_API_BASE_URL'] || 'http://localhost:3000';
  loading = false;
  error: string | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = null;
    this.http.get<Task[]>(`${this.apiBaseUrl}/api/tasks`).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load tasks';
        this.loading = false;
      }
    });
  }

  addTask(): void {
    const title = this.newTaskTitle.trim();
    if (!title) {
      return;
    }
    this.error = null;
    this.http.post<Task>(`${this.apiBaseUrl}/api/tasks`, { title }).subscribe({
      next: (task) => {
        this.tasks.push(task);
        this.newTaskTitle = '';
      },
      error: () => {
        this.error = 'Failed to add task';
      }
    });
  }

  startEdit(task: Task): void {
    this.editingTask = { ...task };
    this.editingTitle = task.title;
  }

  saveEdit(task: Task): void {
    if (!this.editingTask || !task.id) {
      return;
    }
    const title = this.editingTitle.trim();
    if (!title) {
      return;
    }
    this.error = null;
    this.http
      .put<Task>(`${this.apiBaseUrl}/api/tasks/${task.id}`, {
        title,
        completed: task.completed
      })
      .subscribe({
        next: (updated) => {
          const idx = this.tasks.findIndex(t => t.id === updated.id);
          if (idx >= 0) {
            this.tasks[idx] = updated;
          }
          this.editingTask = null;
          this.editingTitle = '';
        },
        error: () => {
          this.error = 'Failed to update task';
        }
      });
  }

  cancelEdit(): void {
    this.editingTask = null;
    this.editingTitle = '';
  }

  toggleCompleted(task: Task): void {
    if (!task.id) {
      return;
    }
    this.error = null;
    this.http
      .put<Task>(`${this.apiBaseUrl}/api/tasks/${task.id}`, {
        title: task.title,
        completed: !task.completed
      })
      .subscribe({
        next: (updated) => {
          const idx = this.tasks.findIndex(t => t.id === updated.id);
          if (idx >= 0) {
            this.tasks[idx] = updated;
          }
        },
        error: () => {
          this.error = 'Failed to update task';
        }
      });
  }

  deleteTask(task: Task): void {
    if (!task.id) {
      return;
    }
    if (!confirm('Delete this task?')) {
      return;
    }
    this.error = null;
    this.http.delete(`${this.apiBaseUrl}/api/tasks/${task.id}`).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t.id !== task.id);
      },
      error: () => {
        this.error = 'Failed to delete task';
      }
    });
  }
}

