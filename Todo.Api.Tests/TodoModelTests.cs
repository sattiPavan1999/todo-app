using Microsoft.EntityFrameworkCore;
using Todo.Api.Data;
using Todo.Api.DTOs;
using TodoEntity = Todo.Api.Entities.Todo;

namespace Todo.Api.Tests;

public class TodoModelTests
{
    [Fact]
    public void TodoEntity_HasExpectedDefaults()
    {
        var before = DateTime.UtcNow;
        var entity = new TodoEntity();
        var after = DateTime.UtcNow.AddSeconds(1);

        Assert.Equal(Guid.Empty, entity.Id);
        Assert.Equal(string.Empty, entity.Title);
        Assert.Null(entity.Description);
        Assert.False(entity.IsCompleted);
        Assert.InRange(entity.CreatedAt, before, after);
    }

    [Fact]
    public void TodoDtos_HaveExpectedDefaults()
    {
        var createDto = new CreateTodoDto();
        var updateDto = new UpdateTodoDto();
        var responseDto = new TodoResponseDto();

        Assert.Equal(string.Empty, createDto.Title);
        Assert.Null(createDto.Description);

        Assert.Equal(string.Empty, updateDto.Title);
        Assert.Null(updateDto.Description);
        Assert.False(updateDto.IsCompleted);

        Assert.Equal(Guid.Empty, responseDto.Id);
        Assert.Equal(string.Empty, responseDto.Title);
        Assert.Null(responseDto.Description);
        Assert.False(responseDto.IsCompleted);
        Assert.Equal(default, responseDto.CreatedAt);
    }

    [Fact]
    public async Task TodoDbContext_PersistsAndQueriesSampleTodos()
    {
        var options = new DbContextOptionsBuilder<TodoDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new TodoDbContext(options);
        context.Todos.AddRange(SampleTodos.Older(), SampleTodos.Newer());
        await context.SaveChangesAsync();

        var stored = await context.Todos.OrderBy(t => t.CreatedAt).ToListAsync();
        Assert.Equal(2, stored.Count);
        Assert.Equal(SampleTodos.OlderId, stored[0].Id);
        Assert.Equal(SampleTodos.NewerId, stored[1].Id);
    }
}
