namespace Todo.Api.Entities;

/// <summary>Implements PRI-002, PRI-003.</summary>
public class Todo
{
    public Guid Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsCompleted { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>How urgent the todo is; Medium unless chosen otherwise.</summary>
    public TodoPriority Priority { get; set; } = TodoPriority.Medium;
}
