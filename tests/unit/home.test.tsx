// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home page", () => {
  it("renders the app title and non-sensitive warning", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Innoverse AI Organiser" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/non-sensitive notes only/i)).toBeInTheDocument();
  });
});
