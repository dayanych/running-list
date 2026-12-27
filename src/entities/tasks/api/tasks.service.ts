import { supabase } from '@/shared/config';

import { TaskDto } from './dto/task.dto';

type TaskDtoWithoutId = Omit<TaskDto, 'id'>;

export class TasksService {
  public static async getTasksByUserIdYearWeek(
    userId: string,
    week: number,
    year: number,
  ): Promise<TaskDto[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .eq('year', year)
      .eq('week', week)
      .order('order', { ascending: true });

    if (error) throw error;
    return data;
  }

  public static async createAndGetTask(
    taskDtoWithoutId: TaskDtoWithoutId,
  ): Promise<TaskDto> {
    const { data, error } = await supabase
      .from('tasks')
      .insert(taskDtoWithoutId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Inserts a task under a known id, or overwrites the row that has it
   *
   * @param taskDto - Complete task row
   */
  public static async upsertTask(taskDto: TaskDto): Promise<void> {
    const { error } = await supabase.from('tasks').upsert(taskDto);

    if (error) throw error;
  }

  public static async updateTask(taskDto: TaskDto): Promise<TaskDto> {
    const { id, ...updates } = taskDto;
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Sets the position of one task within its week
   *
   * @param taskId - Task to move
   * @param userId - Owner of the task
   * @param order - New position of the task
   */
  public static async updateTaskOrder(
    taskId: string,
    userId: string,
    order: number,
  ): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .update({ order })
      .eq('id', taskId)
      .eq('user_id', userId)
      .select('id')
      .single();

    if (error) throw error;
  }

  public static async deleteTask(
    taskId: string,
    userId: string,
  ): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', userId)
      .select('id')
      .single();

    if (error) throw error;
  }
}
