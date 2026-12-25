using Todo.Api.Entities;

namespace Todo.Api.DTOs;

/// <summary>Implements PRI-001, PRI-002, AC-PRI-001, AC-PRI-002.</summary>
public class CreateTodoDto
{
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public TodoPriority? Priority { get; set; }
}