using Todo.Api.Entities;

namespace Todo.Api.DTOs;

/// <summary>Implements PRI-004, BR-PRI-02.</summary>
public class UpdateTodoDto
{
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsCompleted { get; set; }

    public TodoPriority? Priority { get; set; }
}