namespace Todo.Api.DTOs;

/// <summary>Implements PRI-005.</summary>
public class TodoResponseDto
{
    public Guid Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsCompleted { get; set; }

    public DateTime CreatedAt { get; set; }

    /// <summary>The priority name: Low, Medium or High.</summary>
    public string Priority { get; set; } = string.Empty;
}
