// Stub for @segment/analytics-node, which CopilotKit's shared package uses
// for its own optional telemetry. The real package pulls in `jose`'s Node
// build (`require("node:buffer")`), which Metro can't bundle for React
// Native — telemetry isn't functionality this app needs, so it's aliased
// out entirely in metro.config.js rather than worked around.
class Analytics {
  constructor() {}
  track() {}
  identify() {}
  flush() {
    return Promise.resolve();
  }
}

module.exports = { Analytics };
