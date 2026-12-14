// @ts-nocheck
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Button, Card, Badge, ChatWindow } from "./index";

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: /click me/i })).toBeInTheDocument();
  });

  it("applies variant classes", () => {
    render(<Button variant="danger">Delete</Button>);
    const button = screen.getByRole("button", { name: /delete/i });
    expect(button).toHaveClass("bg-[#DC2626]");
  });

  it("shows loading state", () => {
    render(<Button loading>Loading</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("asChild renders span instead of button", () => {
    render(
      <Button asChild>
        <a href="/">Link</a>
      </Button>
    );
    expect(screen.getByRole("link", { name: /link/i })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Card", () => {
  it("renders children", () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText("Card content")).toBeInTheDocument();
  });

  it("applies padding", () => {
    render(<Card padding="p-4">Padded card</Card>);
    expect(screen.getByText("Padded card")).toHaveClass("p-4");
  });
});

describe("ChatWindow composer", () => {
  const rooms = [
    { id: "general", name: "General", type: "channel" as const, unreadCount: 0, members: [] },
  ];
  const currentUser = { id: "me", name: "Me" };

  it("sends the typed message when the send button is clicked", () => {
    const onSendMessage = vi.fn();
    render(
      <ChatWindow
        rooms={rooms}
        activeRoomId="general"
        messages={[]}
        currentUser={currentUser}
        onSendMessage={onSendMessage}
        onSelectRoom={() => {}}
      />
    );
    fireEvent.change(screen.getByLabelText("Type a message"), { target: { value: "Hello team" } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(onSendMessage).toHaveBeenCalledWith("Hello team");
  });

  it("sends the typed message on Enter and clears the input", () => {
    const onSendMessage = vi.fn();
    render(
      <ChatWindow
        rooms={rooms}
        activeRoomId="general"
        messages={[]}
        currentUser={currentUser}
        onSendMessage={onSendMessage}
        onSelectRoom={() => {}}
      />
    );
    const input = screen.getByLabelText("Type a message");
    fireEvent.change(input, { target: { value: "Hi again" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSendMessage).toHaveBeenCalledWith("Hi again");
    expect(input).toHaveValue("");
  });

  it("only shows messages for the active room", () => {
    render(
      <ChatWindow
        rooms={rooms}
        activeRoomId="general"
        messages={[
          { id: "1", roomId: "general", text: "In general", senderId: "1", senderName: "A", timestamp: "9:00 AM", type: "text" as const },
          { id: "2", roomId: "design", text: "In design", senderId: "1", senderName: "A", timestamp: "9:01 AM", type: "text" as const },
        ]}
        currentUser={currentUser}
        onSendMessage={() => {}}
        onSelectRoom={() => {}}
      />
    );
    expect(screen.getByText("In general")).toBeInTheDocument();
    expect(screen.queryByText("In design")).not.toBeInTheDocument();
  });
});

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText("New")).toBeInTheDocument();
  });

  it("applies variant classes", () => {
    render(<Badge variant="success">Active</Badge>);
    expect(screen.getByText("Active")).toHaveClass("bg-[#EEF2FE]");
  });
});
