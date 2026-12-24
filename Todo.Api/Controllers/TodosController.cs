
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Todo.Api.Data;
using Todo.Api.DTOs;
using Todo.Api.Entities;
using TodoEntity = Todo.Api.Entities.Todo;

namespace Todo.Api.Controllers;

/// <summary>
/// Implements REQ-1, REQ-2, AC-1, AC-2.
/// Implements PRI-001, PRI-002, PRI-004, PRI-005, PRI-006, BR-PRI-01, AC-PRI-001, AC-PRI-007, AC-PRI-009, AC-PRI-013, AC-PRI-014.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TodosController : ControllerBase
{
    private readonly TodoDbContext _context;

    public TodosController(TodoDbContext context)
    {
        _context = context;
    }

    // GET: api/todos
    /// <summary>Returns all todos with their priority, newest first.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TodoResponseDto>>> GetTodos()
    {
        var todos = await _context.Todos
            .OrderByDescending(todo => todo.CreatedAt)
            .ToListAsync();

        var response = todos.Select(todo => new TodoResponseDto
        {
            Id = todo.Id,
            Title = todo.Title,
            Description = todo.Description,
            IsCompleted = todo.IsCompleted,
            CreatedAt = todo.CreatedAt,
            Priority = todo.Priority.ToString()
        });

        return Ok(response);
    }

    // GET: api/todos/count
    /// <summary>Returns the total, completed and open todo counts.</summary>
    [HttpGet("count")]
    public async Task<ActionResult<TodoCountResponseDto>> GetTodoCount()
    {
        var completed = await _context.Todos.CountAsync(todo => todo.IsCompleted);
        var open = await _context.Todos.CountAsync(todo => !todo.IsCompleted);

        return Ok(new TodoCountResponseDto
        {
            Total = completed + open,
            Completed = completed,
            Open = open
        });
    }

    // GET: api/todos/{id}
    /// <summary>Returns one todo with its priority, or 404 when it does not exist.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TodoResponseDto>> GetTodo(Guid id)
    {
        var todo = await _context.Todos.FindAsync(id);

        if (todo == null)
        {
            return NotFound();
        }

        var response = new TodoResponseDto
        {
            Id = todo.Id,
            Title = todo.Title,
            Description = todo.Description,
            IsCompleted = todo.IsCompleted,
            CreatedAt = todo.CreatedAt,
            Priority = todo.Priority.ToString()
        };

        return Ok(response);
    }

    // POST: api/todos
    /// <summary>Creates a todo, Medium priority when none is sent. An invalid priority gives 400.</summary>
    [HttpPost]
    public async Task<ActionResult<TodoResponseDto>> CreateTodo(
        CreateTodoDto createTodoDto)
    {
        var todo = new TodoEntity
        {
            Id = Guid.NewGuid(),
            Title = createTodoDto.Title,
            Description = createTodoDto.Description,
            IsCompleted = false,
            CreatedAt = DateTime.UtcNow,
            Priority = createTodoDto.Priority is null
                ? TodoPriority.Medium
                : Enum.Parse<TodoPriority>(createTodoDto.Priority)
        };

        _context.Todos.Add(todo);

        await _context.SaveChangesAsync();

        var response = new TodoResponseDto
        {
            Id = todo.Id,
            Title = todo.Title,
            Description = todo.Description,
            IsCompleted = todo.IsCompleted,
            CreatedAt = todo.CreatedAt,
            Priority = todo.Priority.ToString()
        };

        return CreatedAtAction(
            nameof(GetTodo),
            new { id = todo.Id },
            response
        );
    }


    // PUT: api/todos/{id}
    /// <summary>Updates a todo; priority changes only when sent. Returns 404 when missing, 400 when invalid.</summary>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateTodo(
        Guid id,
        UpdateTodoDto updateTodoDto)
    {
        var todo = await _context.Todos.FindAsync(id);

        if (todo == null)
        {
            return NotFound();
        }

        todo.Title = updateTodoDto.Title;
        todo.Description = updateTodoDto.Description;
        todo.IsCompleted = updateTodoDto.IsCompleted;

        // An omitted priority keeps the stored one (BR-PRI-01).
        if (updateTodoDto.Priority is not null)
        {
            todo.Priority = Enum.Parse<TodoPriority>(updateTodoDto.Priority);
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/todos/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteTodo(Guid id)
    {
        var todo = await _context.Todos.FindAsync(id);

        if (todo == null)
        {
            return NotFound();
        }

        _context.Todos.Remove(todo);

        await _context.SaveChangesAsync();

        return NoContent();
    }
    
}


