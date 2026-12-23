namespace Todo.Api.DTOs;

/// <summary>Implements REQ-1, REQ-2, AC-1, AC-2.</summary>
public class TodoCountResponseDto
{
    public int Total { get; set; }

    public int Completed { get; set; }

    public int Open { get; set; }
}
