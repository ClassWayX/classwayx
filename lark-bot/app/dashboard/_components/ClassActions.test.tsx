import {afterEach, expect, it, vi} from "vitest";
import {cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import ClassActions from "./ClassActions";
import {toast} from "@/components/ui/toast";

vi.mock("@/app/dashboard/_utils/readClassApiKey", () => ({readClassApiKey: async () => "sample-key"}));
vi.mock("@/app/dashboard/_utils/deleteClass", () => ({deleteClass: vi.fn()}));
vi.mock("@/components/ui/toast", () => ({toast: {add: vi.fn()}}));

afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

it.each([true, false])("reports clipboard write outcome (%s)", async succeeds => {
  const writeText = vi.fn(async () => { if (!succeeds) throw new Error("denied"); });
  vi.stubGlobal("navigator", Object.assign(Object.create(navigator), {clipboard: {writeText}}));
  render(<ClassActions classItem={{class_id: 1, class_soft_id: 7, hasApiKey: true, class_name: "示例", created_at: new Date()}} />);
  const trigger = screen.getByRole("button");
  fireEvent.keyDown(trigger, {key: "ArrowDown"});
  fireEvent.click(await screen.findByRole("menuitem", {name: "复制 API Key"}));
  await waitFor(() => expect(toast.add).toHaveBeenCalledWith(expect.objectContaining({type: succeeds ? "success" : "error"})));
  expect(writeText).toHaveBeenCalledWith("sample-key");
});
