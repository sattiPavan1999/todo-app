using System.Text.Json;
using System.Text.Json.Serialization;
using Todo.Api.Entities;

namespace Todo.Api.Converters;

/// <summary>Implements BR-PRI-01, AC-PRI-018.</summary>
public class TodoPriorityJsonConverter : JsonConverter<TodoPriority>
{
    /// <summary>Reads exactly "Low", "Medium" or "High"; anything else throws <see cref="JsonException"/>.</summary>
    public override TodoPriority Read(
        ref Utf8JsonReader reader,
        Type typeToConvert,
        JsonSerializerOptions options)
    {
        if (reader.TokenType != JsonTokenType.String)
        {
            throw new JsonException("Priority must be one of Low, Medium or High.");
        }

        return reader.GetString() switch
        {
            "Low" => TodoPriority.Low,
            "Medium" => TodoPriority.Medium,
            "High" => TodoPriority.High,
            _ => throw new JsonException("Priority must be one of Low, Medium or High.")
        };
    }

    /// <summary>Writes the level's name; an undefined value throws <see cref="JsonException"/>.</summary>
    public override void Write(
        Utf8JsonWriter writer,
        TodoPriority value,
        JsonSerializerOptions options)
    {
        writer.WriteStringValue(value switch
        {
            TodoPriority.Low => "Low",
            TodoPriority.Medium => "Medium",
            TodoPriority.High => "High",
            _ => throw new JsonException($"Undefined priority value {(int)value}.")
        });
    }
}
