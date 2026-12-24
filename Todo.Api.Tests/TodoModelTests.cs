using System.ComponentModel.DataAnnotations;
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
        Assert.Equal(string.Empty, responseDto.Priority);
    }

    [Fact]
    public void TodoPriority_IsAClosedSetStoredAsZeroOneTwo()
    {
        Assert.Equal(["Low", "Medium", "High"], Enum.GetNames<TodoPriority>());
        Assert.Equal([0, 1, 2], Enum.GetValues<TodoPriority>().Select(priority => (int)priority));
    }

    [Theory]
    [InlineData("Urgent", false)]
    [InlineData("", false)]
    [InlineData("1", false)]
    [InlineData("low", false)]
    [InlineData("Medium, High", false)]
    [InlineData(null, true)]
    [InlineData("Low", true)]
    [InlineData("Medium", true)]
    [InlineData("High", true)]
    public void AllowedTodoPrioritiesAttribute_AcceptsOnlyExactNamesOrNull(string? value, bool expected)
    {
        Assert.Equal(expected, new AllowedTodoPrioritiesAttribute().IsValid(value));
    }

    [Fact]
    public void AddTodoPriority_AddsNonNullPriorityDefaultingToMedium()
    {
        var operation = Assert.Single(new AddTodoPriority().UpOperations);

        var column = Assert.IsType<AddColumnOperation>(operation);
        Assert.Equal("Todos", column.Table);
        Assert.Equal("Priority", column.Name);
        Assert.Equal(typeof(int), column.ClrType);
        Assert.False(column.IsNullable);
        Assert.Equal((int)TodoPriority.Medium, column.DefaultValue);
    }

    public static TheoryData<object, bool> WriteDtoPriorities()
    {
        var data = new TheoryData<object, bool>();
        (string? Value, bool Valid)[] cases =
        [
            ("Urgent", false), ("", false), ("1", false), ("low", false), ("Medium, High", false),
            (null, true), ("Low", true), ("Medium", true), ("High", true)
        ];

        foreach (var (value, valid) in cases)
        {
            data.Add(new CreateTodoDto { Title = "Pay rent", Priority = value }, valid);
            data.Add(new UpdateTodoDto { Title = "Pay rent", Priority = value }, valid);
        }

        return data;
    }

    [Theory]
    [MemberData(nameof(WriteDtoPriorities))]
    public void WriteDtos_ValidatePriority(object dto, bool expected)
    {
        var errors = new List<ValidationResult>();

        var valid = Validator.TryValidateObject(dto, new ValidationContext(dto), errors, validateAllProperties: true);

        Assert.Equal(expected, valid);
        if (!expected)
        {
            Assert.Equal(["Priority"], Assert.Single(errors).MemberNames);
        }
    }

    [Fact]
    public void CreateTodoDto_RejectsANumericPriorityDuringDeserialization()
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);

        Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<CreateTodoDto>("{\"priority\":1}", options));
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
