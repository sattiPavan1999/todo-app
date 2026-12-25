namespace Todo.Api.Entities;

/// <summary>Implements PRI-002, BR-PRI-01, AC-PRI-004.</summary>
public class Todo
{
    public Guid Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsCompleted { get; set; } = false;

    public TodoPriority Priority { get; set; } = TodoPriority.Medium;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
