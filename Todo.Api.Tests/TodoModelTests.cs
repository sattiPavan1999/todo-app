using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations.Operations;
using Todo.Api.Data;
using Todo.Api.DTOs;
using Todo.Api.Entities;
using Todo.Api.Migrations;
using TodoEntity = Todo.Api.Entities.Todo;

namespace Todo.Api.Tests;

public class TodoModelTests
{
    private static readonly JsonSerializerOptions WebOptions = new(JsonSerializerDefaults.Web);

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
        Assert.Equal(TodoPriority.Medium, entity.Priority);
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
        Assert.Null(createDto.Priority);

        Assert.Equal(string.Empty, updateDto.Title);
        Assert.Null(updateDto.Description);
        Assert.False(updateDto.IsCompleted);
        Assert.Null(updateDto.Priority);

        Assert.Equal(Guid.Empty, responseDto.Id);
        Assert.Equal(string.Empty, responseDto.Title);
        Assert.Null(responseDto.Description);
        Assert.False(responseDto.IsCompleted);
        Assert.Equal(default, responseDto.CreatedAt);
    }

    [Theory]
    [InlineData("\"Urgent\"")]
    [InlineData("\"high\"")]
    [InlineData("\"Low, Medium\"")]
    [InlineData("\"7\"")]
    [InlineData("7")]
    [InlineData("\"\"")]
    [InlineData("true")]
    public void CreateTodoDto_RejectsUnknownPriority(string rawValue)
    {
        var json = $$"""{"title":"x","priority":{{rawValue}}}""";

        Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<CreateTodoDto>(json, WebOptions));
    }

    [Theory]
    [InlineData("Low", TodoPriority.Low)]
    [InlineData("Medium", TodoPriority.Medium)]
    [InlineData("High", TodoPriority.High)]
    public void CreateTodoDto_ParsesEachPriorityName(string name, TodoPriority expected)
    {
        var json = $$"""{"title":"x","priority":"{{name}}"}""";

        var dto = JsonSerializer.Deserialize<CreateTodoDto>(json, WebOptions);

        Assert.Equal(expected, dto!.Priority);
    }

    [Theory]
    [InlineData("""{"title":"x","priority":null}""")]
    [InlineData("{}")]
    public void CreateTodoDto_AllowsNullOrAbsentPriority(string json)
    {
        var dto = JsonSerializer.Deserialize<CreateTodoDto>(json, WebOptions);

        Assert.Null(dto!.Priority);
    }

    [Fact]
    public void UpdateTodoDto_WithoutPriority_DeserializesAsNull()
    {
        var dto = JsonSerializer.Deserialize<UpdateTodoDto>("""{"title":"x","isCompleted":true}""", WebOptions);

        Assert.Null(dto!.Priority);
    }

    [Fact]
    public void TodoPriority_SerializesAsName()
    {
        Assert.Equal("\"High\"", JsonSerializer.Serialize(TodoPriority.High, WebOptions));
        Assert.Throws<JsonException>(() => JsonSerializer.Serialize((TodoPriority)0, WebOptions));
    }

    [Fact]
    public void AddTodoPriorityMigration_BackfillsExistingRowsAsMedium()
    {
        var operation = Assert.Single(new AddTodoPriority().UpOperations.OfType<AddColumnOperation>());

        Assert.Equal("Priority", operation.Name);
        Assert.Equal("Todos", operation.Table);
        Assert.Equal(typeof(int), operation.ClrType);
        Assert.False(operation.IsNullable);
        Assert.Equal(2, operation.DefaultValue);
        Assert.Equal(2, (int)TodoPriority.Medium);
    }

    [Fact]
    public void AddTodoPriorityMigration_OnlyAddsPriorityColumn()
    {
        var operation = Assert.IsType<AddColumnOperation>(Assert.Single(new AddTodoPriority().UpOperations));

        Assert.Equal("Todos", operation.Table);
        Assert.Equal("Priority", operation.Name);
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
