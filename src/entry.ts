// prettier: tabWidth 2, singleQuote true, semi true
import { Application } from "./index";
import { startupSnapshot } from "v8";

// This function will execute at runtime after the snapshot is deserialized.
// It must be synchronous or start async work without relying on async state
function mainAtRuntime() {
  // call into your real app. Keep this minimal.
  const app = new Application();
  app.run(process.argv).catch((err) => {
    console.error("runtime error", err);
    process.exit(1);
  });
}

// When this script is executed during the *build* to create the snapshot,
// we register mainAtRuntime so it will be serialized into the snapshot.
if (
  (startupSnapshot as any) &&
  typeof (startupSnapshot as any).setDeserializeMainFunction === "function"
) {
  (startupSnapshot as any).setDeserializeMainFunction(mainAtRuntime);
}

// Optionally run some build-time initialization (if you need to set up heap state).
// Do NOT perform long-running or OS-specific tasks here.
