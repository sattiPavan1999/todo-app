using Microsoft.EntityFrameworkCore;
using TodoEntity = Todo.Api.Entities.Todo;

namespace Todo.Api.Data;

public class TodoDbContext : DbContext
{
    public TodoDbContext(DbContextOptions<TodoDbContext> options)
        : base(options)
    {
    }

    public DbSet<TodoEntity> Todos { get; set; }
}
