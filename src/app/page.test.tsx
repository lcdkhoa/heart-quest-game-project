import { render, screen } from "@testing-library/react";
import Home from "./page";

it("renders the Vietnamese product name", () => {
  render(<Home />);
  expect(screen.getByText(/Hồng Hồng phiêu lưu kí/)).toBeInTheDocument();
});
