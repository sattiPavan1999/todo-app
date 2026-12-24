using Todo.Api.Entities;
using TodoEntity = Todo.Api.Entities.Todo;

namespace Todo.Api.Tests;

internal static class SampleTodos
{
    public static readonly Guid OlderId = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1");
    public static readonly Guid NewerId = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2");
    public static readonly DateTime OlderCreatedAt = new(2026, 1, 1, 8, 0, 0, DateTimeKind.Utc);
    public static readonly DateTime NewerCreatedAt = new(2026, 6, 15, 12, 30, 0, DateTimeKind.Utc);

    public static TodoEntity Older() => new()
    {
        Id = OlderId,
        Title = "Buy milk",
        Description = "2 liters",
        IsCompleted = false,
        CreatedAt = OlderCreatedAt,
        Priority = TodoPriority.High
    };

    public static TodoEntity Newer() => new()
    {
        Id = NewerId,
        Title = "Write tests",
        Description = null,
        IsCompleted = true,
        CreatedAt = NewerCreatedAt,
        Priority = TodoPriority.Low
    };
}
