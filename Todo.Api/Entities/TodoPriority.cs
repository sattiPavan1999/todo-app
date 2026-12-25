using System.Text.Json.Serialization;
using Todo.Api.Converters;

namespace Todo.Api.Entities;

/// <summary>Implements PRI-001, BR-PRI-01, AC-PRI-003, AC-PRI-018.</summary>
[JsonConverter(typeof(TodoPriorityJsonConverter))]
public enum TodoPriority
{
    Low = 1,
    Medium = 2,
    High = 3
}
