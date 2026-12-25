import { afterEach, describe, expect, it, vi } from "vitest";
import { newerTodo, sampleTodos } from "../test/sampleTodos";
import { createTodo, deleteTodo, getTodos, updateTodo } from "./todoService";

const apiUrl = "http://localhost:5256/api/todos";

function mockFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.RUNTIME_CONFIG = { API_URL: "http://localhost:5256/api" };
});

describe("todoService", () => {
  it("loads todos from the API", async () => {
    const fetchMock = mockFetch(200, sampleTodos);

    await expect(getTodos()).resolves.toEqual(sampleTodos);
    expect(fetchMock).toHaveBeenCalledWith(apiUrl);
  });

  it("throws when the todo list cannot be loaded", async () => {
    mockFetch(500);

    await expect(getTodos()).rejects.toThrow("Failed to fetch todos");
  });

  it("propagates network failures when loading todos", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network down")));

    await expect(getTodos()).rejects.toThrow("Network down");
  });

  it("posts a new todo", async () => {
    const created = {
      ...newerTodo,
      title: "Ship the API",
      description: "Cover the client",
      isCompleted: false,
    };
    const fetchMock = mockFetch(201, created);

    await expect(createTodo("Ship the API", "Cover the client", "High")).resolves.toEqual(created);
    expect(fetchMock).toHaveBeenCalledWith(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Ship the API",
        description: "Cover the client",
        priority: "High",
      }),
    });
  });

  it("throws when creating a todo fails", async () => {
    mockFetch(400);

    await expect(createTodo("Ship the API", "", "Medium")).rejects.toThrow("Failed to create todo");
  });

  it("puts an updated todo", async () => {
    const fetchMock = mockFetch(204);

    await expect(
      updateTodo(newerTodo.id, "Write more tests", "unit and component", true)
    ).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(`${apiUrl}/${newerTodo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Write more tests",
        description: "unit and component",
        isCompleted: true,
      }),
    });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).not.toHaveProperty("priority");
  });

  it("puts a changed priority", async () => {
    const fetchMock = mockFetch(204);

    await updateTodo(newerTodo.id, "Write tests", "", false, "Low");

    expect(fetchMock).toHaveBeenCalledWith(`${apiUrl}/${newerTodo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Write tests",
        description: "",
        isCompleted: false,
        priority: "Low",
      }),
    });
  });

  it("throws when updating a todo fails", async () => {
    mockFetch(404);

    await expect(updateTodo(newerTodo.id, "Write tests", "", true)).rejects.toThrow(
      "Failed to update todo"
    );
  });

  it("deletes a todo", async () => {
    const fetchMock = mockFetch(204);

    await expect(deleteTodo(newerTodo.id)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(`${apiUrl}/${newerTodo.id}`, {
      method: "DELETE",
    });
  });

  it("throws when deleting a todo fails", async () => {
    mockFetch(404);

    await expect(deleteTodo(newerTodo.id)).rejects.toThrow("Failed to delete todo");
  });

  it("supports toggling a todo back to pending with an empty description", async () => {
    const fetchMock = mockFetch(204);

    await expect(updateTodo(newerTodo.id, newerTodo.title, "", false)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(`${apiUrl}/${newerTodo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newerTodo.title,
        description: "",
        isCompleted: false,
      }),
    });
  });

  it("propagates network failures across write operations", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));

    await expect(createTodo("Task", "", "Medium")).rejects.toThrow("Offline");
    await expect(updateTodo(newerTodo.id, "Task", "", false)).rejects.toThrow("Offline");
    await expect(deleteTodo(newerTodo.id)).rejects.toThrow("Offline");
  });

  it("reads the base URL from window.RUNTIME_CONFIG", async () => {
    vi.resetModules();
    window.RUNTIME_CONFIG = { API_URL: "https://api.example.com/v1" };
    const fetchMock = mockFetch(200, sampleTodos);

    const service = await import("./todoService");
    await expect(service.getTodos()).resolves.toEqual(sampleTodos);
    expect(fetchMock).toHaveBeenCalledWith("https://api.example.com/v1/todos");
  });
});
