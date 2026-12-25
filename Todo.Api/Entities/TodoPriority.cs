using System.ComponentModel.DataAnnotations;

namespace Todo.Api.Entities;

/// <summary>Implements PRI-001, BR-PRI-02.</summary>
public enum TodoPriority
{
    // The numbers are stored in the database; the migration default 1 means Medium.
    Low = 0,
    Medium = 1,
    High = 2
}

/// <summary>Allows the exact <see cref="TodoPriority"/> names, or null when no priority is sent.</summary>
public sealed class AllowedTodoPrioritiesAttribute()
    : AllowedValuesAttribute(null, nameof(TodoPriority.Low), nameof(TodoPriority.Medium), nameof(TodoPriority.High));
