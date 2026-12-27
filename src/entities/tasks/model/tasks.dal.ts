import { converterTaskDtoToTask } from '../api/mappers/task-dto-to-task.mapper';
import { convertedTaskToTaskDto } from '../api/mappers/task-to-task-dto.mapper';
import { TasksService } from '../api/tasks.service';
import { getNextTaskOrder } from './lib/get-next-task-order';
import type { TaskOrderChange } from './lib/reorder-tasks';
import { Task } from './types/task.type';

type TaskWithoutId = Omit<Task, 'id' | 'createdAt' | 'order'>;

export class TasksDal {
  public static async getTasksByUserIdYearWeek(
    userId: string,
    year: number,
    week: number,
  ): Promise<Task[]> {
    const tasksDto = await TasksService.getTasksByUserIdYearWeek(
      userId,
      week,
      year,
    );
    const tasks = tasksDto.map((task) => converterTaskDtoToTask(task));

    return tasks;
  }

  public static async createTask(
    taskDtoWithoutId: TaskWithoutId,
  ): Promise<Task> {
    const existingTasks = await this.getTasksByUserIdYearWeek(
      taskDtoWithoutId.userId,
      taskDtoWithoutId.year,
      taskDtoWithoutId.week,
    );
    const taskDto = {
      title: taskDtoWithoutId.title,
      user_id: taskDtoWithoutId.userId,
      week: taskDtoWithoutId.week,
      year: taskDtoWithoutId.year,
      color: taskDtoWithoutId.color,
      order: getNextTaskOrder(existingTasks),
      created_at: new Date().toISOString(),
    };

    const task = await TasksService.createAndGetTask(taskDto);

    return converterTaskDtoToTask(task);
  }

  /**
   * Saves a deleted task again under its old id and position
   *
   * @param task - Task as it was before the deletion
   */
  public static async restoreTask(task: Task): Promise<void> {
    await TasksService.upsertTask(convertedTaskToTaskDto(task));
  }

  public static async updateTask(task: Task): Promise<Task> {
    const taskDto = convertedTaskToTaskDto(task);

    const updatedTaskDto = await TasksService.updateTask(taskDto);

    return converterTaskDtoToTask(updatedTaskDto);
  }

  /**
   * Saves new positions for tasks of one week
   *
   * @param userId - Owner of the tasks
   * @param changes - Tasks whose order changed, with their new order
   */
  public static async updateTaskOrders(
    userId: string,
    changes: ReadonlyArray<TaskOrderChange>,
  ): Promise<void> {
    await Promise.all(
      changes.map(({ id, order }) =>
        TasksService.updateTaskOrder(id, userId, order),
      ),
    );
  }

  public static async deleteTask(
    taskId: string,
    userId: string,
  ): Promise<void> {
    await TasksService.deleteTask(taskId, userId);
  }
}
