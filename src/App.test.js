import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

test("renders home route content", () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );

  expect(screen.getByRole("heading", { name: /home/i })).toBeInTheDocument();
  expect(screen.getByText(/welcome to the crowdfunding app/i)).toBeInTheDocument();
});
