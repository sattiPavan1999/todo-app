using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Todo.Api.Controllers;
using Todo.Api.Data;
using Todo.Api.DTOs;
using Todo.Api.Entities;
using TodoEntity = Todo.Api.Entities.Todo;

namespace Todo.Api.Tests;

public class TodosControllerTests : IDisposable
{
    private readonly TodoDbContext _context;
    private readonly TodosController _controller;

    public TodosControllerTests()
    {
        var options = new DbContextOptionsBuilder<TodoDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _context = new TodoDbContext(options);
        _controller = new TodosController(_context);
    }

    public void Dispose()
    {
        _context.Dispose();
    }

    [Fact]
    public async Task GetTodos_ReturnsSampleTodosNewestFirst()
    {
        _context.Todos.AddRange(SampleTodos.Older(), SampleTodos.Newer());
        await _context.SaveChangesAsync();

        var result = await _controller.GetTodos();

        var todos = AssertOk<IEnumerable<TodoResponseDto>>(result).ToList();
        Assert.Equal([SampleTodos.NewerId, SampleTodos.OlderId], todos.Select(todo => todo.Id));
        Assert.Equal("Write tests", todos[0].Title);
        Assert.Null(todos[0].Description);
        Assert.True(todos[0].IsCompleted);
        Assert.Equal(SampleTodos.NewerCreatedAt, todos[0].CreatedAt);
        Assert.Equal("Buy milk", todos[1].Title);
        Assert.Equal("2 liters", todos[1].Description);
        Assert.False(todos[1].IsCompleted);
    }

    [Fact]
    public async Task GetTodos_WhenStoreIsEmpty_ReturnsEmptyList()
    {
        var result = await _controller.GetTodos();

        var todos = AssertOk<IEnumerable<TodoResponseDto>>(result);
        Assert.Empty(todos);
    }

    [Fact]
    public async Task GetTodo_WhenIdExists_ReturnsThatTodo()
    {
        _context.Todos.Add(SampleTodos.Older());
        await _context.SaveChangesAsync();

        var result = await _controller.GetTodo(SampleTodos.OlderId);

        var todo = AssertOk<TodoResponseDto>(result);
        Assert.Equal(SampleTodos.OlderId, todo.Id);
        Assert.Equal("Buy milk", todo.Title);
        Assert.Equal("2 liters", todo.Description);
        Assert.False(todo.IsCompleted);
        Assert.Equal(SampleTodos.OlderCreatedAt, todo.CreatedAt);
    }

    [Fact]
    public async Task GetTodo_WhenIdIsMissing_ReturnsNotFound()
    {
        var result = await _controller.GetTodo(Guid.NewGuid());

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task GetTodo_WhenStoreHasOtherTodosAndIdIsMissing_ReturnsNotFound()
    {
        _context.Todos.Add(SampleTodos.Older());
        await _context.SaveChangesAsync();

        var result = await _controller.GetTodo(SampleTodos.NewerId);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task CreateTodo_StoresPendingTodoAndReturnsCreated()
    {
        var before = DateTime.UtcNow;
        var request = new CreateTodoDto
        {
            Title = "Ship the API",
            Description = "Cover create, update, and delete"
        };

        var result = await _controller.CreateTodo(request);

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        var body = Assert.IsType<TodoResponseDto>(created.Value);
        Assert.Equal(nameof(TodosController.GetTodo), created.ActionName);
        Assert.Equal(body.Id, created.RouteValues?["id"]);
        Assert.Equal("Ship the API", body.Title);
        Assert.Equal("Cover create, update, and delete", body.Description);
        Assert.False(body.IsCompleted);
        Assert.InRange(body.CreatedAt, before, DateTime.UtcNow.AddSeconds(1));

        var stored = await _context.Todos.SingleAsync();
        Assert.Equal(body.Id, stored.Id);
        Assert.Equal(body.Title, stored.Title);
        Assert.Equal(body.Description, stored.Description);
        Assert.False(stored.IsCompleted);
        Assert.Equal(body.CreatedAt, stored.CreatedAt);
    }

    [Fact]
    public async Task CreateTodo_AllowsANullDescription()
    {
        var result = await _controller.CreateTodo(new CreateTodoDto
        {
            Title = "Untitled details",
            Description = null
        });

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        var body = Assert.IsType<TodoResponseDto>(created.Value);
        Assert.Null(body.Description);
        Assert.Null((await _context.Todos.SingleAsync()).Description);
    }

    [Fact]
    public async Task CreateTodo_AssignsDistinctNonEmptyIds()
    {
        var first = await _controller.CreateTodo(new CreateTodoDto { Title = "First task" });
        var second = await _controller.CreateTodo(new CreateTodoDto { Title = "Second task" });

        var firstBody = Assert.IsType<TodoResponseDto>(Assert.IsType<CreatedAtActionResult>(first.Result).Value);
        var secondBody = Assert.IsType<TodoResponseDto>(Assert.IsType<CreatedAtActionResult>(second.Result).Value);

        Assert.NotEqual(Guid.Empty, firstBody.Id);
        Assert.NotEqual(Guid.Empty, secondBody.Id);
        Assert.NotEqual(firstBody.Id, secondBody.Id);
        Assert.Equal(2, await _context.Todos.CountAsync());
    }

    [Fact]
    public async Task UpdateTodo_ChangesTitleDescriptionAndStatus()
    {
        _context.Todos.Add(SampleTodos.Older());
        await _context.SaveChangesAsync();

        var result = await _controller.UpdateTodo(SampleTodos.OlderId, new UpdateTodoDto
        {
            Title = "Buy oat milk",
            Description = "1 liter",
            IsCompleted = true
        });

        Assert.IsType<NoContentResult>(result);

        var stored = await _context.Todos.SingleAsync();
        Assert.Equal(SampleTodos.OlderId, stored.Id);
        Assert.Equal("Buy oat milk", stored.Title);
        Assert.Equal("1 liter", stored.Description);
        Assert.True(stored.IsCompleted);
        Assert.Equal(SampleTodos.OlderCreatedAt, stored.CreatedAt);
    }

    [Fact]
    public async Task UpdateTodo_CanClearDescriptionMarkPendingAndLeaveOthersUntouched()
    {
        _context.Todos.AddRange(SampleTodos.Older(), SampleTodos.Newer());
        await _context.SaveChangesAsync();

        var result = await _controller.UpdateTodo(SampleTodos.NewerId, new UpdateTodoDto
        {
            Title = "Write unit tests",
            Description = null,
            IsCompleted = false
        });

        Assert.IsType<NoContentResult>(result);

        var updated = await _context.Todos.FindAsync(SampleTodos.NewerId);
        Assert.NotNull(updated);
        Assert.Equal("Write unit tests", updated.Title);
        Assert.Null(updated.Description);
        Assert.False(updated.IsCompleted);
        Assert.Equal(SampleTodos.NewerCreatedAt, updated.CreatedAt);

        var untouched = await _context.Todos.FindAsync(SampleTodos.OlderId);
        Assert.NotNull(untouched);
        Assert.Equal("Buy milk", untouched.Title);
        Assert.Equal("2 liters", untouched.Description);
        Assert.False(untouched.IsCompleted);
    }

    [Fact]
    public async Task UpdateTodo_WhenIdIsMissing_ReturnsNotFound()
    {
        var missingId = Guid.NewGuid();

        var result = await _controller.UpdateTodo(missingId, new UpdateTodoDto
        {
            Title = "Does not exist",
            Description = "nope",
            IsCompleted = true
        });

        Assert.IsType<NotFoundResult>(result);
        Assert.Empty(_context.Todos);
    }

    [Fact]
    public async Task DeleteTodo_RemovesTheSampleTodo()
    {
        _context.Todos.AddRange(SampleTodos.Older(), SampleTodos.Newer());
        await _context.SaveChangesAsync();

        var result = await _controller.DeleteTodo(SampleTodos.OlderId);

        Assert.IsType<NoContentResult>(result);
        var remaining = await _context.Todos.SingleAsync();
        Assert.Equal(SampleTodos.NewerId, remaining.Id);
    }

    [Fact]
    public async Task DeleteTodo_WhenIdIsMissing_ReturnsNotFound()
    {
        _context.Todos.Add(SampleTodos.Newer());
        await _context.SaveChangesAsync();

        var result = await _controller.DeleteTodo(Guid.NewGuid());

        Assert.IsType<NotFoundResult>(result);
        Assert.Equal(1, await _context.Todos.CountAsync());
    }

    [Fact]
    public async Task GetTodoCount_WithCompletedAndOpenTodos_ReturnsCounts()
    {
        var secondOpen = new TodoEntity { Id = Guid.NewGuid(), Title = "Walk the dog", IsCompleted = false };
        _context.Todos.AddRange(SampleTodos.Older(), SampleTodos.Newer(), secondOpen);
        await _context.SaveChangesAsync();

        var result = await _controller.GetTodoCount();

        var counts = AssertOk<TodoCountResponseDto>(result);
        Assert.Equal(3, counts.Total);
        Assert.Equal(1, counts.Completed);
        Assert.Equal(2, counts.Open);
    }

    [Fact]
    public async Task GetTodoCount_WhenStoreIsEmpty_ReturnsZeroCounts()
    {
        var result = await _controller.GetTodoCount();

        var counts = AssertOk<TodoCountResponseDto>(result);
        Assert.Equal(0, counts.Total);
        Assert.Equal(0, counts.Completed);
        Assert.Equal(0, counts.Open);
    }

    [Fact]
    public async Task CreateTodo_WithHighPriority_StoresAndReturnsHigh()
    {
        var result = await _controller.CreateTodo(new CreateTodoDto
        {
            Title = "Pay rent",
            Priority = TodoPriority.High
        });

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        Assert.Equal(TodoPriority.High, Assert.IsType<TodoResponseDto>(created.Value).Priority);
        _context.ChangeTracker.Clear();
        Assert.Equal(TodoPriority.High, (await _context.Todos.SingleAsync()).Priority);
    }

    [Fact]
    public async Task CreateTodo_WithoutPriority_StoresAndReturnsMedium()
    {
        var result = await _controller.CreateTodo(new CreateTodoDto { Title = "x" });

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        Assert.Equal(TodoPriority.Medium, Assert.IsType<TodoResponseDto>(created.Value).Priority);
        _context.ChangeTracker.Clear();
        Assert.Equal(TodoPriority.Medium, (await _context.Todos.SingleAsync()).Priority);
    }

    [Fact]
    public async Task UpdateTodo_WithNewPriority_StoresIt()
    {
        await SeedAsync(SampleTodos.Older(), TodoPriority.High);

        var result = await _controller.UpdateTodo(SampleTodos.OlderId, new UpdateTodoDto
        {
            Title = "Buy milk",
            Priority = TodoPriority.Low
        });

        Assert.IsType<NoContentResult>(result);
        _context.ChangeTracker.Clear();
        var reloaded = AssertOk<TodoResponseDto>(await _controller.GetTodo(SampleTodos.OlderId));
        Assert.Equal(TodoPriority.Low, reloaded.Priority);
    }

    [Fact]
    public async Task UpdateTodo_WhenPriorityIsNull_KeepsStoredPriority()
    {
        await SeedAsync(SampleTodos.Older(), TodoPriority.High);

        await _controller.UpdateTodo(SampleTodos.OlderId, new UpdateTodoDto
        {
            Title = "x",
            IsCompleted = true
        });

        _context.ChangeTracker.Clear();
        var stored = await _context.Todos.SingleAsync();
        Assert.Equal(TodoPriority.High, stored.Priority);
        Assert.Equal("x", stored.Title);
        Assert.True(stored.IsCompleted);
    }

    [Fact]
    public async Task UpdateTodo_CompleteThenReopenWithoutPriority_KeepsHigh()
    {
        await SeedAsync(SampleTodos.Older(), TodoPriority.High);

        foreach (var isCompleted in new[] { true, false })
        {
            await _controller.UpdateTodo(SampleTodos.OlderId, new UpdateTodoDto
            {
                Title = "Buy milk",
                IsCompleted = isCompleted
            });

            _context.ChangeTracker.Clear();
            var stored = await _context.Todos.SingleAsync();
            Assert.Equal(isCompleted, stored.IsCompleted);
            Assert.Equal(TodoPriority.High, stored.Priority);
        }
    }

    [Fact]
    public async Task UpdateTodo_OnCompletedTodo_ChangesPriorityAndStaysCompleted()
    {
        await SeedAsync(SampleTodos.Newer(), TodoPriority.Medium);

        await _controller.UpdateTodo(SampleTodos.NewerId, new UpdateTodoDto
        {
            Title = "Write tests",
            IsCompleted = true,
            Priority = TodoPriority.High
        });

        _context.ChangeTracker.Clear();
        var stored = await _context.Todos.SingleAsync();
        Assert.Equal(TodoPriority.High, stored.Priority);
        Assert.True(stored.IsCompleted);
    }

    [Fact]
    public async Task GetTodos_ReturnsEachStoredPriority()
    {
        var third = new TodoEntity { Id = Guid.NewGuid(), Title = "Pay rent", Priority = TodoPriority.Medium };
        var low = SampleTodos.Older();
        low.Priority = TodoPriority.Low;
        var high = SampleTodos.Newer();
        high.Priority = TodoPriority.High;
        _context.Todos.AddRange(low, high, third);
        await _context.SaveChangesAsync();
        _context.ChangeTracker.Clear();

        var todos = AssertOk<IEnumerable<TodoResponseDto>>(await _controller.GetTodos())
            .ToDictionary(todo => todo.Id, todo => todo.Priority);

        Assert.Equal(TodoPriority.Low, todos[low.Id]);
        Assert.Equal(TodoPriority.High, todos[high.Id]);
        Assert.Equal(TodoPriority.Medium, todos[third.Id]);
    }

    [Fact]
    public async Task GetTodo_WhenIdExists_ReturnsStoredPriority()
    {
        await SeedAsync(SampleTodos.Older(), TodoPriority.High);

        var todo = AssertOk<TodoResponseDto>(await _controller.GetTodo(SampleTodos.OlderId));

        Assert.Equal(TodoPriority.High, todo.Priority);
    }

    [Fact]
    public async Task GetTodos_OrdersByCreatedAtNotPriority()
    {
        await SeedAsync(SampleTodos.Older(), TodoPriority.High);
        await SeedAsync(SampleTodos.Newer(), TodoPriority.Low);

        var todos = AssertOk<IEnumerable<TodoResponseDto>>(await _controller.GetTodos()).ToList();

        Assert.Equal([SampleTodos.NewerId, SampleTodos.OlderId], todos.Select(todo => todo.Id));
        Assert.Equal([TodoPriority.Low, TodoPriority.High], todos.Select(todo => todo.Priority));
    }

    private async Task SeedAsync(TodoEntity todo, TodoPriority priority)
    {
        todo.Priority = priority;
        _context.Todos.Add(todo);
        await _context.SaveChangesAsync();
        _context.ChangeTracker.Clear();
    }

    private static T AssertOk<T>(ActionResult<T> result)
    {
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        return Assert.IsAssignableFrom<T>(ok.Value);
    }
}
