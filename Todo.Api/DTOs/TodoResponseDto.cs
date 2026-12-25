using Todo.Api.Entities;

namespace Todo.Api.DTOs;

/// <summary>Implements PRI-005, AC-PRI-015.</summary>
public class TodoResponseDto
{
    public Guid Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsCompleted { get; set; }

    public DateTime CreatedAt { get; set; }

    public TodoPriority Priority { get; set; }
}