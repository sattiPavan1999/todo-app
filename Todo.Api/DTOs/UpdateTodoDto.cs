using Todo.Api.Entities;

namespace Todo.Api.DTOs;

/// <summary>Implements PRI-004, BR-PRI-01, BR-PRI-02, AC-PRI-008, AC-PRI-010.</summary>
public class UpdateTodoDto
{
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsCompleted { get; set; }

    /// <summary>Low, Medium or High; null keeps the stored priority.</summary>
    [AllowedTodoPriorities]
    public string? Priority { get; set; }
}
