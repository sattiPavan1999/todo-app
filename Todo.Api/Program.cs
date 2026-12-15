
using Microsoft.EntityFrameworkCore;
using Todo.Api.Data;
using DotNetEnv;

Env.Load();

// Detect migration mode
var isMigrationMode = args.Any(
    arg => string.Equals(arg, "--migrate", StringComparison.OrdinalIgnoreCase)
);

// Don't pass the custom argument to ASP.NET Core configuration.
var builder = WebApplication.CreateBuilder(
    args.Where(arg => !string.Equals(
        arg, "--migrate", StringComparison.OrdinalIgnoreCase
    )).ToArray()
);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddControllers();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register PostgreSQL DbContext
builder.Services.AddDbContext<TodoDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

var app = builder.Build();

// MIGRATION MODE
if (isMigrationMode)
{
    Console.WriteLine("Starting database migrations...");

    using var scope = app.Services.CreateScope();

    var dbContext = scope.ServiceProvider
        .GetRequiredService<TodoDbContext>();

    await dbContext.Database.MigrateAsync();

    Console.WriteLine("Database migrations completed successfully.");

    return;
}

// NORMAL API MODE
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowReactApp");

app.UseAuthorization();

app.MapControllers();

app.Run();
