using Todo.Api.Entities;

namespace Todo.Api.DTOs;

/// <summary>Implements PRI-001, PRI-002, BR-PRI-02, AC-PRI-002, AC-PRI-003, AC-PRI-004.</summary>
public class CreateTodoDto
{
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    /// <summary>Low, Medium or High; null means Medium.</summary>
    [AllowedTodoPriorities]
    public string? Priority { get; set; }
}
