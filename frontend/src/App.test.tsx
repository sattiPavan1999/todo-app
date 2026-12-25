import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { createTodo, deleteTodo, getTodos, updateTodo } from "./services/todoService";
import { newerTodo, olderTodo, sampleTodos } from "./test/sampleTodos";
import type { Todo } from "./types/todo";

vi.mock("./services/todoService", () => ({
  getTodos: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn(),
}));

function cardFor(title: string) {
  const heading = screen.getByRole("heading", { name: title });
  const card = heading.closest(".todo-card");
  if (!card) {
    throw new Error(`No todo card for ${title}`);
  }
  return within(card as HTMLElement);
}

function prioritySelect() {
  return screen.getByLabelText("Priority");
}

function titleInput() {
  return screen.getByPlaceholderText("What needs to be done?");
}

const rentTodo: Todo = {
  id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3",
  title: "Pay rent",
  description: null,
  isCompleted: false,
  priority: "Medium",
  createdAt: "2026-07-01T09:00:00.000Z",
};

function listedTitles() {
  return screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
}

async function renderWith(todos: Todo[]) {
  vi.mocked(getTodos).mockResolvedValue(todos);
  render(<App />);
  await screen.findByRole("heading", { name: `My Tasks (${todos.length})` });
  if (todos.length > 0) {
    await screen.findByRole("heading", { name: todos[0].title });
  } else {
    await screen.findByText("No tasks yet. Create your first Todo!");
  }
}

describe("App", () => {
  beforeEach(() => {
    vi.mocked(getTodos).mockReset();
    vi.mocked(createTodo).mockReset();
    vi.mocked(updateTodo).mockReset();
    vi.mocked(deleteTodo).mockReset();
  });

  it("renders the app header and required title input", async () => {
    vi.mocked(getTodos).mockResolvedValue([]);

    render(<App />);
    await screen.findByText("No tasks yet. Create your first Todo!");

    expect(screen.getByRole("heading", { name: "My Todo App" })).toBeInTheDocument();
    expect(screen.getByText("Organize your tasks and stay productive.")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("What needs to be done?")).toBeRequired();
  });

  it("shows a loading message until the sample todos arrive", async () => {
    let resolveTodos: (todos: Todo[]) => void = () => {};
    vi.mocked(getTodos).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveTodos = resolve;
        })
    );

    render(<App />);

    expect(screen.getByText("Loading todos...")).toBeInTheDocument();
    resolveTodos(sampleTodos);

    expect(await screen.findByRole("heading", { name: "My Tasks (2)" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Buy milk" })).toBeInTheDocument();
    expect(screen.getByText("2 liters")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Write tests" })).toBeInTheDocument();
    expect(screen.getByText("No description")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("shows an empty state when there are no todos", async () => {
    vi.mocked(getTodos).mockResolvedValue([]);

    render(<App />);

    expect(await screen.findByText("No tasks yet. Create your first Todo!")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "My Tasks (0)" })).toBeInTheDocument();
  });

  it("shows an error when todos cannot be loaded", async () => {
    vi.mocked(getTodos).mockRejectedValue(new Error("network"));

    render(<App />);

    expect(await screen.findByText("Unable to load todos")).toBeInTheDocument();
  });

  it("creates a todo and puts it at the top of the list", async () => {
    const user = userEvent.setup();
    const created: Todo = {
      id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1",
      title: "Ship the API",
      description: "Cover the client",
      isCompleted: false,
      priority: "Medium",
      createdAt: "2026-12-15T10:00:00.000Z",
    };
    vi.mocked(getTodos).mockResolvedValue([olderTodo]);
    vi.mocked(createTodo).mockResolvedValue(created);

    render(<App />);
    expect(await screen.findByRole("heading", { name: "Buy milk" })).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("What needs to be done?"), "Ship the API");
    await user.type(screen.getByPlaceholderText("Add a description..."), "Cover the client");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).toHaveBeenCalledWith("Ship the API", "Cover the client", "Medium");
    const titles = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    expect(titles).toEqual(["Ship the API", "Buy milk"]);
    expect(screen.getByPlaceholderText("What needs to be done?")).toHaveValue("");
    expect(screen.getByPlaceholderText("Add a description...")).toHaveValue("");
  });

  it("does not save a title that is only whitespace", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([]);

    render(<App />);
    await screen.findByText("No tasks yet. Create your first Todo!");

    await user.type(screen.getByPlaceholderText("What needs to be done?"), "   ");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).not.toHaveBeenCalled();
  });

  it("edits a sample todo and can cancel", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([olderTodo]);
    vi.mocked(updateTodo).mockResolvedValue(undefined);

    render(<App />);
    await screen.findByRole("heading", { name: "Buy milk" });

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("heading", { name: "Edit Todo" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("What needs to be done?")).toHaveValue("Buy milk");
    expect(screen.getByPlaceholderText("Add a description...")).toHaveValue("2 liters");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "Create a Todo" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("What needs to be done?")).toHaveValue("");

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const title = screen.getByPlaceholderText("What needs to be done?");
    await user.clear(title);
    await user.type(title, "Buy oat milk");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));

    expect(updateTodo).toHaveBeenCalledWith(olderTodo.id, "Buy oat milk", "2 liters", false, "High");
    expect(cardFor("Buy oat milk").getByText("Priority: High")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Buy oat milk" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Create a Todo" })).toBeInTheDocument();
  });

  it("shows an error when saving fails and clears it after a later save succeeds", async () => {
    const user = userEvent.setup();
    const created: Todo = {
      id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2",
      title: "Ship the API",
      description: null,
      isCompleted: false,
      priority: "Medium",
      createdAt: "2026-12-15T10:05:00.000Z",
    };
    vi.mocked(getTodos).mockResolvedValue([]);
    vi.mocked(createTodo)
      .mockRejectedValueOnce(new Error("save failed"))
      .mockResolvedValueOnce(created);

    render(<App />);
    await screen.findByText("No tasks yet. Create your first Todo!");

    const titleInput = screen.getByPlaceholderText("What needs to be done?");
    await user.type(titleInput, "Ship the API");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(await screen.findByText("Unable to save todo")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Ship the API" })).not.toBeInTheDocument();
    expect(titleInput).toHaveValue("Ship the API");

    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).toHaveBeenLastCalledWith("Ship the API", "", "Medium");
    expect(screen.queryByText("Unable to save todo")).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Ship the API" })).toBeInTheDocument();
    expect(screen.getByText("No description")).toBeInTheDocument();
  });

  it("edits a completed sample todo with null description and preserves status", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue(sampleTodos);
    vi.mocked(updateTodo).mockResolvedValue(undefined);

    render(<App />);
    await screen.findByRole("heading", { name: "My Tasks (2)" });

    await user.click(cardFor("Write tests").getByRole("button", { name: "Edit" }));
    expect(screen.getByPlaceholderText("What needs to be done?")).toHaveValue("Write tests");
    expect(screen.getByPlaceholderText("Add a description...")).toHaveValue("");

    const titleInput = screen.getByPlaceholderText("What needs to be done?");
    await user.clear(titleInput);
    await user.type(titleInput, "   ");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));
    expect(updateTodo).not.toHaveBeenCalled();

    await user.clear(titleInput);
    await user.type(titleInput, "Write thorough tests");
    await user.type(screen.getByPlaceholderText("Add a description..."), "Cover edge cases");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));

    expect(updateTodo).toHaveBeenCalledWith(
      newerTodo.id,
      "Write thorough tests",
      "Cover edge cases",
      true,
      "Low"
    );
    const updatedCard = cardFor("Write thorough tests");
    expect(updatedCard.getByText("Cover edge cases")).toBeInTheDocument();
    expect(updatedCard.getByText("Completed")).toBeInTheDocument();
    expect(cardFor("Buy milk").getByText("2 liters")).toBeInTheDocument();
  });

  it("shows an error and stays in edit mode when updating a todo fails", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([olderTodo]);
    vi.mocked(updateTodo).mockRejectedValue(new Error("update failed"));

    render(<App />);
    await screen.findByRole("heading", { name: "Buy milk" });

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const titleInput = screen.getByPlaceholderText("What needs to be done?");
    await user.clear(titleInput);
    await user.type(titleInput, "Buy almond milk");
    await user.selectOptions(prioritySelect(), "Low");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));

    expect(await screen.findByText("Unable to save todo")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Edit Todo" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Buy milk" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Buy almond milk" })).not.toBeInTheDocument();
    expect(cardFor("Buy milk").getByText("Priority: High")).toBeInTheDocument();
    expect(prioritySelect()).toHaveValue("Low");
  });

  it("toggles a pending sample todo to completed", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([olderTodo]);
    vi.mocked(updateTodo).mockResolvedValue(undefined);

    render(<App />);
    await screen.findByRole("heading", { name: "Buy milk" });
    const card = cardFor("Buy milk");

    await user.click(card.getByRole("button", { name: "Complete" }));

    expect(updateTodo).toHaveBeenCalledWith(olderTodo.id, "Buy milk", "2 liters", true);
    expect(card.getByText("Completed")).toBeInTheDocument();
    expect(card.getByRole("button", { name: "Mark Pending" })).toBeInTheDocument();
  });

  it("toggles a completed sample todo back to pending", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([newerTodo]);
    vi.mocked(updateTodo).mockResolvedValue(undefined);

    render(<App />);
    await screen.findByRole("heading", { name: "Write tests" });

    await user.click(screen.getByRole("button", { name: "Mark Pending" }));

    expect(updateTodo).toHaveBeenCalledWith(newerTodo.id, "Write tests", "", false);
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("shows an error when the status update fails", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([olderTodo]);
    vi.mocked(updateTodo).mockRejectedValue(new Error("status failed"));

    render(<App />);
    await screen.findByRole("heading", { name: "Buy milk" });

    await user.click(screen.getByRole("button", { name: "Complete" }));

    expect(await screen.findByText("Unable to update todo status")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("Priority: High")).toBeInTheDocument();
  });

  it("deletes a sample todo", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue(sampleTodos);
    vi.mocked(deleteTodo).mockResolvedValue(undefined);

    render(<App />);
    await screen.findByRole("heading", { name: "My Tasks (2)" });

    await user.click(cardFor("Buy milk").getByRole("button", { name: "Delete" }));

    expect(deleteTodo).toHaveBeenCalledWith(olderTodo.id);
    expect(screen.queryByRole("heading", { name: "Buy milk" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "My Tasks (1)" })).toBeInTheDocument();
  });

  it("deletes the last todo and shows the empty state", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([olderTodo]);
    vi.mocked(deleteTodo).mockResolvedValue(undefined);

    render(<App />);
    await screen.findByRole("heading", { name: "My Tasks (1)" });

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(deleteTodo).toHaveBeenCalledWith(olderTodo.id);
    expect(await screen.findByText("No tasks yet. Create your first Todo!")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "My Tasks (0)" })).toBeInTheDocument();
  });

  it("shows an error when deleting fails", async () => {
    const user = userEvent.setup();
    vi.mocked(getTodos).mockResolvedValue([olderTodo]);
    vi.mocked(deleteTodo).mockRejectedValue(new Error("delete failed"));

    render(<App />);
    await screen.findByRole("heading", { name: "Buy milk" });

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Unable to delete todo")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Buy milk" })).toBeInTheDocument();
  });

  it("returns to an empty add form when the todo being edited is deleted", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteTodo).mockResolvedValue(undefined);
    await renderWith([olderTodo]);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByRole("heading", { name: "Create a Todo" })).toBeInTheDocument();
    expect(titleInput()).toHaveValue("");
    expect(screen.getByPlaceholderText("Add a description...")).toHaveValue("");
    expect(prioritySelect()).toHaveValue("Medium");
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
  });

  it("keeps the edit form when a different todo is deleted", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteTodo).mockResolvedValue(undefined);
    await renderWith(sampleTodos);

    await user.click(cardFor("Buy milk").getByRole("button", { name: "Edit" }));
    await user.click(cardFor("Write tests").getByRole("button", { name: "Delete" }));

    expect(screen.queryByRole("heading", { name: "Write tests" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Edit Todo" })).toBeInTheDocument();
    expect(titleInput()).toHaveValue("Buy milk");
    expect(prioritySelect()).toHaveValue("High");
  });

  it("keeps the edit form when deleting the edited todo fails", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteTodo).mockRejectedValue(new Error("delete failed"));
    await renderWith([olderTodo]);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Unable to delete todo")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Edit Todo" })).toBeInTheDocument();
    expect(titleInput()).toHaveValue("Buy milk");
  });

  it("sends the chosen priority when adding a todo", async () => {
    const user = userEvent.setup();
    vi.mocked(createTodo).mockResolvedValue({ ...rentTodo, priority: "High" });
    await renderWith([]);

    await user.type(titleInput(), "Pay rent");
    await user.selectOptions(prioritySelect(), "High");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).toHaveBeenCalledWith("Pay rent", "", "High");
    expect(cardFor("Pay rent").getByText("Priority: High")).toBeInTheDocument();
  });

  it("saves the last priority chosen before adding", async () => {
    const user = userEvent.setup();
    vi.mocked(createTodo).mockResolvedValue({ ...rentTodo, priority: "High" });
    await renderWith([]);

    await user.type(titleInput(), "Pay rent");
    await user.selectOptions(prioritySelect(), "Low");
    await user.selectOptions(prioritySelect(), "High");
    expect(prioritySelect()).toHaveValue("High");
    expect(createTodo).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).toHaveBeenCalledTimes(1);
    expect(createTodo).toHaveBeenCalledWith("Pay rent", "", "High");
    expect(updateTodo).not.toHaveBeenCalled();
  });

  it("offers exactly Low, Medium and High when adding and editing", async () => {
    const user = userEvent.setup();
    await renderWith([olderTodo]);

    const expectThreeLevels = () => {
      const options = within(prioritySelect()).getAllByRole<HTMLOptionElement>("option");
      expect(options.map((option) => option.textContent)).toEqual(["Low", "Medium", "High"]);
      expect(options.map((option) => option.value)).toEqual(["Low", "Medium", "High"]);
    };

    expectThreeLevels();
    await user.click(screen.getByRole("button", { name: "Edit" }));
    expectThreeLevels();
  });

  it("preselects Medium and sends it when unchanged", async () => {
    const user = userEvent.setup();
    vi.mocked(createTodo).mockResolvedValue(rentTodo);
    await renderWith([]);

    expect(prioritySelect()).toHaveValue("Medium");
    await user.type(titleInput(), "Pay rent");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).toHaveBeenCalledWith("Pay rent", "", "Medium");
  });

  it("resets the priority to Medium after adding", async () => {
    const user = userEvent.setup();
    vi.mocked(createTodo)
      .mockResolvedValueOnce({ ...rentTodo, priority: "High" })
      .mockResolvedValueOnce({ ...rentTodo, id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3", title: "Call mom" });
    await renderWith([]);

    await user.type(titleInput(), "Pay rent");
    await user.selectOptions(prioritySelect(), "High");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));
    await screen.findByRole("heading", { name: "Pay rent" });

    expect(titleInput()).toHaveValue("");
    expect(prioritySelect()).toHaveValue("Medium");

    await user.type(titleInput(), "Call mom");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).toHaveBeenLastCalledWith("Call mom", "", "Medium");
  });

  it("keeps the chosen priority when saving fails", async () => {
    const user = userEvent.setup();
    vi.mocked(createTodo).mockRejectedValue(new Error("save failed"));
    await renderWith([]);

    await user.type(titleInput(), "Pay rent");
    await user.selectOptions(prioritySelect(), "High");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(await screen.findByText("Unable to save todo")).toBeInTheDocument();
    expect(prioritySelect()).toHaveValue("High");
  });

  it("resets the priority to Medium after saving an edit", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTodo).mockResolvedValue(undefined);
    await renderWith([olderTodo]);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(prioritySelect()).toHaveValue("High");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));

    expect(prioritySelect()).toHaveValue("Medium");
  });

  it("returns the priority to Medium after cancelling an edit", async () => {
    const user = userEvent.setup();
    vi.mocked(createTodo).mockResolvedValue(rentTodo);
    await renderWith([olderTodo]);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(prioritySelect()).toHaveValue("High");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByRole("heading", { name: "Create a Todo" })).toBeInTheDocument();
    expect(prioritySelect()).toHaveValue("Medium");
    expect(updateTodo).not.toHaveBeenCalled();

    await user.type(titleInput(), "Pay rent");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));

    expect(createTodo).toHaveBeenCalledWith("Pay rent", "", "Medium");
  });

  it("shows Medium on a completed todo", async () => {
    await renderWith([{ ...newerTodo, priority: "Medium" }]);

    expect(cardFor("Write tests").getByText("Priority: Medium")).toBeInTheDocument();
    expect(cardFor("Write tests").getByText("Completed")).toBeInTheDocument();
  });

  it("saves a changed priority and shows it on the card", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTodo).mockResolvedValue(undefined);
    await renderWith([olderTodo]);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.selectOptions(prioritySelect(), "Low");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));

    expect(updateTodo).toHaveBeenCalledWith(olderTodo.id, "Buy milk", "2 liters", false, "Low");
    expect(cardFor("Buy milk").getByText("Priority: Low")).toBeInTheDocument();
  });

  it("preselects the stored priority in the edit view", async () => {
    const user = userEvent.setup();
    await renderWith(sampleTodos);

    await user.click(cardFor("Write tests").getByRole("button", { name: "Edit" }));
    expect(prioritySelect()).toHaveValue("Low");
    await user.click(cardFor("Buy milk").getByRole("button", { name: "Edit" }));
    expect(prioritySelect()).toHaveValue("High");
    expect(updateTodo).not.toHaveBeenCalled();
  });

  it("discards a changed priority on cancel", async () => {
    const user = userEvent.setup();
    await renderWith([olderTodo]);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.selectOptions(prioritySelect(), "Low");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(updateTodo).not.toHaveBeenCalled();
    expect(cardFor("Buy milk").getByText("Priority: High")).toBeInTheDocument();
    expect(prioritySelect()).toHaveValue("Medium");

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(prioritySelect()).toHaveValue("High");
  });

  it("keeps priority through complete and reopen", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTodo).mockResolvedValue(undefined);
    await renderWith([olderTodo]);
    const card = cardFor("Buy milk");

    await user.click(card.getByRole("button", { name: "Complete" }));

    expect(vi.mocked(updateTodo).mock.lastCall).toEqual([olderTodo.id, "Buy milk", "2 liters", true]);
    expect(card.getByText("Completed")).toBeInTheDocument();
    expect(card.getByText("Priority: High")).toBeInTheDocument();

    await user.click(card.getByRole("button", { name: "Mark Pending" }));

    expect(vi.mocked(updateTodo).mock.lastCall).toEqual([olderTodo.id, "Buy milk", "2 liters", false]);
    expect(card.getByText("Priority: High")).toBeInTheDocument();
  });

  it("changes priority on a completed todo", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTodo).mockResolvedValue(undefined);
    await renderWith([{ ...newerTodo, priority: "Medium" }]);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.selectOptions(prioritySelect(), "High");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));

    expect(updateTodo).toHaveBeenCalledWith(newerTodo.id, "Write tests", "", true, "High");
    expect(cardFor("Write tests").getByText("Priority: High")).toBeInTheDocument();
    expect(cardFor("Write tests").getByText("Completed")).toBeInTheDocument();
  });

  it("shows each todo priority as text", async () => {
    await renderWith([newerTodo, olderTodo, rentTodo]);

    expect(cardFor("Write tests").getByText("Priority: Low")).toBeInTheDocument();
    expect(cardFor("Buy milk").getByText("Priority: High")).toBeInTheDocument();
    expect(cardFor("Pay rent").getByText("Priority: Medium")).toBeInTheDocument();
  });

  it("does not reorder the list by priority", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTodo).mockResolvedValue(undefined);
    vi.mocked(createTodo).mockResolvedValue({ ...rentTodo, priority: "Low" });
    await renderWith(sampleTodos);

    expect(listedTitles()).toEqual(["Write tests", "Buy milk"]);

    await user.click(cardFor("Write tests").getByRole("button", { name: "Edit" }));
    await user.selectOptions(prioritySelect(), "Medium");
    await user.click(screen.getByRole("button", { name: "Update Todo" }));
    expect(listedTitles()).toEqual(["Write tests", "Buy milk"]);

    await user.type(titleInput(), "Pay rent");
    await user.selectOptions(prioritySelect(), "Low");
    await user.click(screen.getByRole("button", { name: "Add Todo" }));
    expect(listedTitles()).toEqual(["Pay rent", "Write tests", "Buy milk"]);
  });
});
