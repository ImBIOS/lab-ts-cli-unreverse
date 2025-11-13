#!/usr/bin/env node

/**
 * Comprehensive CLI Benchmark Suite
 * Benchmarks various build outputs: TypeScript, JavaScript, bundled, obfuscated, and binary
 */

import { execSync, spawn } from "child_process";
import * as fs from "fs";
import { performance } from "perf_hooks";

interface BenchmarkResult {
  name: string;
  command: string;
  coldStart: number;
  warmStarts: number[];
  avgWarmStart: number;
  fileSize: number;
  memoryPeak: number;
  success: boolean;
  error?: string;
}

interface RuntimeEnvironment {
  name: string;
  command: string;
  args: (file: string) => string[];
  available: boolean;
}

class BenchmarkRunner {
  private results: BenchmarkResult[] = [];
  private warmupIterations = 5;
  private testCommand = "benchmark --iterations 100";

  /**
   * Check if a command is available in PATH
   */
  private isCommandAvailable(cmd: string): boolean {
    try {
      execSync(`which ${cmd}`, { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get file size in bytes
   */
  private getFileSize(filePath: string): number {
    try {
      return fs.statSync(filePath).size;
    } catch {
      return 0;
    }
  }

  /**
   * Execute a command and measure performance
   */
  private async executeCommand(
    name: string,
    command: string,
    args: string[]
  ): Promise<{
    duration: number;
    memory: number;
    success: boolean;
    error?: string;
  }> {
    return new Promise((resolve) => {
      const startTime = performance.now();
      let peakMemory = 0;

      const proc = spawn(command, args, {
        stdio: "pipe",
        env: { ...process.env },
      });

      // Monitor memory usage
      const memoryInterval = setInterval(() => {
        try {
          const pidMemory = parseInt(
            execSync(`ps -o rss= -p ${proc.pid}`, { encoding: "utf-8" }).trim()
          );
          if (pidMemory > peakMemory) {
            peakMemory = pidMemory;
          }
        } catch {
          // Process might have ended
        }
      }, 10);

      let stdout = "";
      let stderr = "";

      proc.stdout?.on("data", (data) => {
        stdout += data.toString();
      });

      proc.stderr?.on("data", (data) => {
        stderr += data.toString();
      });

      proc.on("close", (code) => {
        clearInterval(memoryInterval);
        const duration = performance.now() - startTime;

        resolve({
          duration,
          memory: peakMemory * 1024, // Convert KB to bytes
          success: code === 0,
          error:
            code !== 0
              ? stderr || "Process exited with non-zero code"
              : undefined,
        });
      });

      proc.on("error", (err) => {
        clearInterval(memoryInterval);
        resolve({
          duration: performance.now() - startTime,
          memory: peakMemory * 1024,
          success: false,
          error: err.message,
        });
      });
    });
  }

  /**
   * Run benchmark for a specific target
   */
  private async benchmarkTarget(
    name: string,
    command: string,
    args: string[],
    filePath?: string
  ): Promise<BenchmarkResult> {
    console.log(`\n🔄 Benchmarking: ${name}`);
    console.log(`   Command: ${command} ${args.join(" ")}`);

    const fileSize = filePath ? this.getFileSize(filePath) : 0;

    // Cold start
    console.log("   Running cold start...");
    const coldStart = await this.executeCommand(name, command, args);

    if (!coldStart.success) {
      console.log(`   ❌ Failed: ${coldStart.error}`);
      return {
        name,
        command: `${command} ${args.join(" ")}`,
        coldStart: coldStart.duration,
        warmStarts: [],
        avgWarmStart: 0,
        fileSize,
        memoryPeak: coldStart.memory,
        success: false,
        error: coldStart.error,
      };
    }

    // Warm starts
    console.log(`   Running ${this.warmupIterations} warm starts...`);
    const warmStarts: number[] = [];
    let totalMemory = coldStart.memory;

    for (let i = 0; i < this.warmupIterations; i++) {
      const result = await this.executeCommand(name, command, args);
      if (result.success) {
        warmStarts.push(result.duration);
        totalMemory = Math.max(totalMemory, result.memory);
      }
      process.stdout.write(`   Progress: ${i + 1}/${this.warmupIterations}\r`);
    }

    console.log("   ✅ Complete                    ");

    const avgWarmStart =
      warmStarts.reduce((a, b) => a + b, 0) / warmStarts.length;

    return {
      name,
      command: `${command} ${args.join(" ")}`,
      coldStart: coldStart.duration,
      warmStarts,
      avgWarmStart,
      fileSize,
      memoryPeak: totalMemory,
      success: true,
    };
  }

  /**
   * Run all benchmarks
   */
  async runAll(): Promise<void> {
    console.log(
      "╔═══════════════════════════════════════════════════════════════════════════╗"
    );
    console.log(
      "║                     CLI Performance Benchmark Suite                      ║"
    );
    console.log(
      "╚═══════════════════════════════════════════════════════════════════════════╝"
    );

    // Detect available runtimes
    const runtimes: RuntimeEnvironment[] = [
      {
        name: "Bun (TypeScript)",
        command: "bun",
        args: (file) => [file, ...this.testCommand.split(" ")],
        available: this.isCommandAvailable("bun"),
      },
      {
        name: "TSX (TypeScript)",
        command: "tsx",
        args: (file) => [file, ...this.testCommand.split(" ")],
        available: this.isCommandAvailable("tsx"),
      },
      {
        name: "ts-node (TypeScript)",
        command: "ts-node",
        args: (file) => [file, ...this.testCommand.split(" ")],
        available: this.isCommandAvailable("ts-node"),
      },
    ];

    console.log("\n📊 Runtime Environment Detection:");
    runtimes.forEach((rt) => {
      console.log(
        `   ${rt.available ? "✅" : "❌"} ${rt.name}: ${
          rt.available ? "Available" : "Not found"
        }`
      );
    });

    console.log("\n📦 Build Artifacts:");
    const DEFAULT_TARGETS = [
      "node18-linux-x64",
      "node18-macos-x64",
      "node18-win-x64",
    ];
    const NODEJS_COMPILED_PATH = "dist/index.js";
    const NODEJS_BUNDLED_PATH = "dist/bundle.js";
    const NODEJS_OBFUSCATED_PATH = "dist/bundle.obf.js";
    const artifacts = [
      { name: "src/index.ts", path: "src/index.ts" },
      { name: NODEJS_COMPILED_PATH, path: NODEJS_COMPILED_PATH },
      { name: "dist/entry.js", path: "dist/entry.js" },
      { name: NODEJS_OBFUSCATED_PATH, path: NODEJS_OBFUSCATED_PATH },
      { name: NODEJS_BUNDLED_PATH, path: NODEJS_BUNDLED_PATH },
      ...DEFAULT_TARGETS.map((target) => ({
        name: `build/mycli-${target}${target.includes("win") ? ".exe" : ""}`,
        path: `build/mycli-${target}${target.includes("win") ? ".exe" : ""}`,
      })),
    ];

    artifacts.forEach((artifact) => {
      const exists = fs.existsSync(artifact.path);
      const size = exists ? this.getFileSize(artifact.path) : 0;
      console.log(
        `   ${exists ? "✅" : "❌"} ${artifact.name}: ${
          exists ? `${(size / 1024).toFixed(2)} KB` : "Not found"
        }`
      );
    });

    console.log("\n🚀 Starting Benchmarks...");
    console.log(`   Warm-up iterations: ${this.warmupIterations}`);
    console.log(`   Test command: ${this.testCommand}`);

    // Benchmark 1: TypeScript with different runtimes
    for (const runtime of runtimes) {
      if (runtime.available) {
        const result = await this.benchmarkTarget(
          runtime.name,
          runtime.command,
          runtime.args("src/index.ts"),
          "src/index.ts"
        );
        this.results.push(result);
      }
    }

    // Benchmark 2: Node.js with compiled JavaScript
    const result2 = await this.benchmarkTarget(
      "Node.js (Compiled)",
      "node",
      [NODEJS_COMPILED_PATH, ...this.testCommand.split(" ")],
      NODEJS_COMPILED_PATH
    );
    this.results.push(result2);

    // Benchmark 3: Node.js with bundled JavaScript
    const result3 = await this.benchmarkTarget(
      "Node.js (Bundled)",
      "node",
      [NODEJS_BUNDLED_PATH, ...this.testCommand.split(" ")],
      NODEJS_BUNDLED_PATH
    );
    this.results.push(result3);

    // Benchmark 4: Node.js with obfuscated bundle
    const result4 = await this.benchmarkTarget(
      "Node.js (Obfuscated)",
      "node",
      [NODEJS_OBFUSCATED_PATH, ...this.testCommand.split(" ")],
      NODEJS_OBFUSCATED_PATH
    );
    this.results.push(result4);

    for (const target of DEFAULT_TARGETS) {
      if (fs.existsSync(`build/mycli-${target}`)) {
        const result5 = await this.benchmarkTarget(
          `Binary (pkg) ${target}`,
          `./build/mycli-${target}`,
          this.testCommand.split(" "),
          `build/mycli-${target}`
        );
        this.results.push(result5);
      }
    }

    this.printResults();
    this.exportResults();
  }

  /**
   * Print formatted results
   */
  private printResults(): void {
    console.log("\n");
    console.log(
      "╔═══════════════════════════════════════════════════════════════════════════╗"
    );
    console.log(
      "║                           Benchmark Results                              ║"
    );
    console.log(
      "╚═══════════════════════════════════════════════════════════════════════════╝"
    );

    // Filter successful results
    const successResults = this.results.filter((r) => r.success);

    if (successResults.length === 0) {
      console.log("\n❌ No successful benchmarks to report");
      return;
    }

    // Find best performers
    const fastestCold = successResults.reduce((min, r) =>
      r.coldStart < min.coldStart ? r : min
    );
    const fastestWarm = successResults.reduce((min, r) =>
      r.avgWarmStart < min.avgWarmStart ? r : min
    );
    const smallest = successResults.reduce((min, r) =>
      r.fileSize < min.fileSize ? r : min
    );

    console.log("\n🏆 Winners:");
    console.log(
      `   Fastest Cold Start: ${
        fastestCold.name
      } (${fastestCold.coldStart.toFixed(2)}ms)`
    );
    console.log(
      `   Fastest Warm Start: ${
        fastestWarm.name
      } (${fastestWarm.avgWarmStart.toFixed(2)}ms)`
    );
    console.log(
      `   Smallest Size: ${smallest.name} (${(smallest.fileSize / 1024).toFixed(
        2
      )} KB)`
    );

    console.log("\n📊 Detailed Results:\n");
    console.log(
      "┌─────────────────────────┬──────────────┬──────────────┬─────────────┬──────────────┐"
    );
    console.log(
      "│ Name                    │  Cold Start  │  Warm Start  │  File Size  │  Peak Memory │"
    );
    console.log(
      "├─────────────────────────┼──────────────┼──────────────┼─────────────┼──────────────┤"
    );

    for (const result of this.results) {
      const name = result.name.padEnd(23);
      const cold = result.success
        ? `${result.coldStart.toFixed(2).padStart(7)}ms`
        : "   FAILED";
      const warm = result.success
        ? `${result.avgWarmStart.toFixed(2).padStart(7)}ms`
        : "   FAILED";
      const size =
        result.fileSize > 0
          ? `${(result.fileSize / 1024).toFixed(2).padStart(7)} KB`
          : "        N/A";
      const memory = result.success
        ? `${(result.memoryPeak / 1024 / 1024).toFixed(2).padStart(7)} MB`
        : "        N/A";

      console.log(
        `│ ${name} │ ${cold.padEnd(12)} │ ${warm.padEnd(12)} │ ${size.padEnd(
          11
        )} │ ${memory.padEnd(12)} │`
      );
    }

    console.log(
      "└─────────────────────────┴──────────────┴──────────────┴─────────────┴──────────────┘"
    );

    // Performance comparison
    if (successResults.length > 1) {
      console.log("\n📈 Performance Comparison (vs fastest):");
      console.log("┌─────────────────────────┬──────────────┬──────────────┐");
      console.log("│ Name                    │ Cold Start % │ Warm Start % │");
      console.log("├─────────────────────────┼──────────────┼──────────────┤");

      for (const result of successResults) {
        const name = result.name.padEnd(23);
        const coldPct = (
          (result.coldStart / fastestCold.coldStart) *
          100
        ).toFixed(1);
        const warmPct = (
          (result.avgWarmStart / fastestWarm.avgWarmStart) *
          100
        ).toFixed(1);

        console.log(
          `│ ${name} │ ${coldPct.padStart(9)}%  │ ${warmPct.padStart(9)}%  │`
        );
      }

      console.log("└─────────────────────────┴──────────────┴──────────────┘");
    }

    // Show failed benchmarks
    const failed = this.results.filter((r) => !r.success);
    if (failed.length > 0) {
      console.log("\n❌ Failed Benchmarks:");
      for (const result of failed) {
        console.log(`   - ${result.name}: ${result.error}`);
      }
    }
  }

  /**
   * Export results to JSON
   */
  private exportResults(): void {
    const outputPath = "benchmark-results.local.json";
    const data = {
      timestamp: new Date().toISOString(),
      warmupIterations: this.warmupIterations,
      testCommand: this.testCommand,
      results: this.results,
      system: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        cpus: require("os").cpus().length,
      },
    };

    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    console.log(`\n💾 Results exported to: ${outputPath}`);
  }
}

// Run benchmarks
if (require.main === module) {
  const runner = new BenchmarkRunner();
  runner.runAll().catch((error) => {
    console.error("Benchmark failed:", error);
    process.exit(1);
  });
}

export { BenchmarkRunner };
