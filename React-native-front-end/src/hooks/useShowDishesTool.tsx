import { useFrontendTool } from "@copilotkit/react-native/headless";
import { ShowDishesParamsSchema } from "@palate/shared/showDishes";

import { DishCarousel } from "@/components/DishCarousel";

// useFrontendTool directly, not React Native's useRenderTool, purely so that
// `followUp: false` can be set — RN's useRenderTool is a thin wrapper over this
// same hook but doesn't forward that option. Everything else is identical.
//
// followUp: false is the whole point. showDishes is a render tool: no handler,
// display IS the effect. But registering it still puts it in the executable
// tool registry, so after a run CopilotKit finds a tool for the call, sees no
// handler, writes an empty tool result, and — unless followUp is false —
// treats that as "tool ran, ask the model again". That recursion re-ran the
// agent up to the follow-up depth limit: one question, four POSTs, four
// answers.
//
// The empty deps array is load-bearing, not decorative: the second param works
// like useEffect's — without it the render closure (a new identity every
// render) re-registers on every re-render, and streaming causes many per
// second, tearing the renderer down mid-stream.
export function useShowDishesTool(): void {
  useFrontendTool(
    {
      name: "showDishes",
      description: "Show 1-3 recommended dishes as cards in the chat.",
      parameters: ShowDishesParamsSchema,
      followUp: false,
      render: ({ args }) => <DishCarousel ids={args.ids} reason={args.reason} />,
    },
    [],
  );
}
