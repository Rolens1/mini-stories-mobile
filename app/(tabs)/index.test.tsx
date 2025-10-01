import { render } from "@testing-library/react-native";
import Index from "./index";

describe("Index", () => {
  it("renders correctly", () => {
    const { getByText } = render(<Index />);
    expect(getByText("Mini Stories")).toBeTruthy();
  });
});
