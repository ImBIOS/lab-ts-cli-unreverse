#!/usr/bin/env node

/**
 * Production-Ready CLI Application
 * Demonstrates various enterprise use cases including:
 * - File processing & I/O operations
 * - Data transformation & validation
 * - Performance optimization
 * - Error handling & logging
 * - Configuration management
 * - Async operations
 */

import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";
import { performance } from "perf_hooks";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface CLIOptions {
  command: string;
  args: string[];
  flags: Map<string, string | boolean>;
}

interface BenchmarkResult {
  operation: string;
  duration: number;
  throughput?: number;
  memoryUsed?: number;
}

interface FileStats {
  path: string;
  size: number;
  lines: number;
  hash: string;
  created: Date;
}

interface ProcessingResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  duration: number;
}

// ============================================================================
// LOGGER UTILITY
// ============================================================================

class Logger {
  private static levels = ["DEBUG", "INFO", "WARN", "ERROR"] as const;
  private level: number = 1; // INFO by default

  setLevel(level: (typeof Logger.levels)[number]): void {
    this.level = Logger.levels.indexOf(level);
  }

  private log(level: number, ...args: any[]): void {
    if (level >= this.level) {
      const timestamp = new Date().toISOString();
      const levelName = Logger.levels[level];
      console.log(`[${timestamp}] [${levelName}]`, ...args);
    }
  }

  debug(...args: any[]): void {
    this.log(0, ...args);
  }
  info(...args: any[]): void {
    this.log(1, ...args);
  }
  warn(...args: any[]): void {
    this.log(2, ...args);
  }
  error(...args: any[]): void {
    this.log(3, ...args);
  }
}

const logger = new Logger();

// ============================================================================
// PERFORMANCE MONITORING
// ============================================================================

class PerformanceMonitor {
  private metrics: Map<string, number[]> = new Map();

  start(label: string): () => number {
    const startTime = performance.now();
    const startMem = process.memoryUsage().heapUsed;

    return (): number => {
      const duration = performance.now() - startTime;
      const memUsed = process.memoryUsage().heapUsed - startMem;

      if (!this.metrics.has(label)) {
        this.metrics.set(label, []);
      }
      this.metrics.get(label)!.push(duration);

      return duration;
    };
  }

  getStats(
    label: string
  ): { avg: number; min: number; max: number; count: number } | null {
    const values = this.metrics.get(label);
    if (!values || values.length === 0) return null;

    return {
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      count: values.length,
    };
  }

  report(): void {
    logger.info("Performance Report:");
    this.metrics.forEach((values, label) => {
      const stats = this.getStats(label)!;
      logger.info(
        `  ${label}: avg=${stats.avg.toFixed(2)}ms, min=${stats.min.toFixed(
          2
        )}ms, max=${stats.max.toFixed(2)}ms, count=${stats.count}`
      );
    });
  }
}

const perfMonitor = new PerformanceMonitor();

// ============================================================================
// FILE OPERATIONS
// ============================================================================

class FileProcessor {
  /**
   * Read and analyze file with memory-efficient streaming
   * Time Complexity: O(n) where n is file size
   * Space Complexity: O(1) - streaming approach
   */
  async analyzeFile(filePath: string): Promise<ProcessingResult<FileStats>> {
    const end = perfMonitor.start("analyzeFile");

    try {
      const stats = fs.statSync(filePath);
      const hash = crypto.createHash("sha256");
      const stream = fs.createReadStream(filePath);

      let lines = 0;
      let buffer = "";

      return new Promise((resolve) => {
        stream.on("data", (chunk: string | Buffer) => {
          const bufferChunk = Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(chunk);
          hash.update(bufferChunk);
          buffer += bufferChunk.toString();
          lines += (buffer.match(/\n/g) || []).length;
          // Keep only last partial line in buffer
          const lastNewline = buffer.lastIndexOf("\n");
          if (lastNewline !== -1) {
            buffer = buffer.substring(lastNewline + 1);
          }
        });

        stream.on("end", () => {
          if (buffer.length > 0) lines++; // Count last line if no trailing newline

          resolve({
            success: true,
            data: {
              path: filePath,
              size: stats.size,
              lines,
              hash: hash.digest("hex"),
              created: stats.birthtime,
            },
            duration: end(),
          });
        });

        stream.on("error", (error) => {
          resolve({
            success: false,
            error: error.message,
            duration: end(),
          });
        });
      });
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        duration: end(),
      };
    }
  }

  /**
   * Batch process multiple files with parallel execution
   * Time Complexity: O(n * m) where n is number of files, m is avg file size
   * Space Complexity: O(n) for results
   */
  async batchProcess(
    files: string[],
    maxConcurrent: number = 5
  ): Promise<FileStats[]> {
    const results: FileStats[] = [];
    const chunks: string[][] = [];

    // Split files into chunks for controlled concurrency
    for (let i = 0; i < files.length; i += maxConcurrent) {
      chunks.push(files.slice(i, i + maxConcurrent));
    }

    for (const chunk of chunks) {
      const promises = chunk.map((f) => this.analyzeFile(f));
      const chunkResults = await Promise.all(promises);
      results.push(
        ...chunkResults.filter((r) => r.success).map((r) => r.data!)
      );
    }

    return results;
  }

  /**
   * Transform file content with custom processor
   */
  async transform(
    inputPath: string,
    outputPath: string,
    processor: (content: string) => string
  ): Promise<ProcessingResult<void>> {
    const end = perfMonitor.start("transform");

    try {
      const content = fs.readFileSync(inputPath, "utf-8");
      const transformed = processor(content);
      fs.writeFileSync(outputPath, transformed, "utf-8");

      return {
        success: true,
        duration: end(),
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        duration: end(),
      };
    }
  }
}

// ============================================================================
// DATA PROCESSING
// ============================================================================

class DataProcessor {
  /**
   * Sort large dataset using merge sort
   * Time Complexity: O(n log n)
   * Space Complexity: O(n)
   */
  mergeSort<T>(arr: T[], compareFn: (a: T, b: T) => number): T[] {
    if (arr.length <= 1) return arr;

    const mid = Math.floor(arr.length / 2);
    const left = this.mergeSort(arr.slice(0, mid), compareFn);
    const right = this.mergeSort(arr.slice(mid), compareFn);

    return this.merge(left, right, compareFn);
  }

  private merge<T>(
    left: T[],
    right: T[],
    compareFn: (a: T, b: T) => number
  ): T[] {
    const result: T[] = [];
    let i = 0,
      j = 0;

    while (i < left.length && j < right.length) {
      if (compareFn(left[i], right[j]) <= 0) {
        result.push(left[i++]);
      } else {
        result.push(right[j++]);
      }
    }

    return result.concat(left.slice(i)).concat(right.slice(j));
  }

  /**
   * Deduplicate array using Set
   * Time Complexity: O(n)
   * Space Complexity: O(n)
   */
  deduplicate<T>(arr: T[]): T[] {
    return Array.from(new Set(arr));
  }

  /**
   * Group data by key with efficient Map-based approach
   * Time Complexity: O(n)
   * Space Complexity: O(n)
   */
  groupBy<T, K>(arr: T[], keyFn: (item: T) => K): Map<K, T[]> {
    const groups = new Map<K, T[]>();

    for (const item of arr) {
      const key = keyFn(item);
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(item);
    }

    return groups;
  }

  /**
   * Calculate statistics on numeric dataset
   * Time Complexity: O(n)
   * Space Complexity: O(1)
   */
  statistics(numbers: number[]): {
    mean: number;
    median: number;
    stdDev: number;
    min: number;
    max: number;
  } {
    if (numbers.length === 0) throw new Error("Empty dataset");

    const sorted = [...numbers].sort((a, b) => a - b);
    const sum = numbers.reduce((a, b) => a + b, 0);
    const mean = sum / numbers.length;

    const median =
      numbers.length % 2 === 0
        ? (sorted[numbers.length / 2 - 1] + sorted[numbers.length / 2]) / 2
        : sorted[Math.floor(numbers.length / 2)];

    const variance =
      numbers.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
      numbers.length;
    const stdDev = Math.sqrt(variance);

    return {
      mean,
      median,
      stdDev,
      min: sorted[0],
      max: sorted[sorted.length - 1],
    };
  }
}

// ============================================================================
// CACHE MANAGER
// ============================================================================

class CacheManager<K, V> {
  private cache = new Map<K, { value: V; expiry: number }>();
  private maxSize: number;
  private ttl: number; // Time to live in ms

  constructor(maxSize: number = 100, ttl: number = 60000) {
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  set(key: K, value: V): void {
    // LRU eviction if cache is full
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      value,
      expiry: Date.now() + this.ttl,
    });
  }

  get(key: K): V | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

// ============================================================================
// CLI PARSER
// ============================================================================

class CLIParser {
  parse(args: string[]): CLIOptions {
    const flags = new Map<string, string | boolean>();
    const positional: string[] = [];

    for (let i = 0; i < args.length; i++) {
      const arg = args[i];

      if (arg.startsWith("--")) {
        const key = arg.substring(2);
        const nextArg = args[i + 1];

        if (nextArg && !nextArg.startsWith("--")) {
          flags.set(key, nextArg);
          i++;
        } else {
          flags.set(key, true);
        }
      } else if (arg.startsWith("-")) {
        const key = arg.substring(1);
        flags.set(key, true);
      } else {
        positional.push(arg);
      }
    }

    return {
      command: positional[0] || "help",
      args: positional.slice(1),
      flags,
    };
  }
}

// ============================================================================
// COMMAND IMPLEMENTATIONS
// ============================================================================

class Commands {
  private fileProcessor = new FileProcessor();
  private dataProcessor = new DataProcessor();
  private cache = new CacheManager<string, any>();

  async analyze(
    args: string[],
    flags: Map<string, string | boolean>
  ): Promise<void> {
    if (args.length === 0) {
      logger.error("Usage: analyze <file-path> [--verbose]");
      process.exit(1);
    }

    const filePath = args[0];
    const verbose = flags.has("verbose") || flags.has("v");

    if (verbose) logger.setLevel("DEBUG");

    logger.info(`Analyzing file: ${filePath}`);
    const result = await this.fileProcessor.analyzeFile(filePath);

    if (result.success && result.data) {
      logger.info("File Analysis Results:");
      logger.info(`  Path: ${result.data.path}`);
      logger.info(`  Size: ${(result.data.size / 1024).toFixed(2)} KB`);
      logger.info(`  Lines: ${result.data.lines}`);
      logger.info(`  SHA-256: ${result.data.hash}`);
      logger.info(`  Created: ${result.data.created.toISOString()}`);
      logger.info(`  Duration: ${result.duration.toFixed(2)}ms`);
    } else {
      logger.error(`Failed to analyze file: ${result.error}`);
      process.exit(1);
    }
  }

  async batch(
    args: string[],
    flags: Map<string, string | boolean>
  ): Promise<void> {
    const pattern = args[0] || "*.txt";
    const directory = (flags.get("dir") as string) || process.cwd();
    const concurrent = parseInt((flags.get("concurrent") as string) || "5", 10);

    logger.info(`Batch processing files matching: ${pattern}`);
    logger.info(`Directory: ${directory}`);

    try {
      const files = fs
        .readdirSync(directory)
        .filter((f) => f.match(pattern.replace("*", ".*")))
        .map((f) => path.join(directory, f));

      logger.info(`Found ${files.length} files to process`);

      const end = perfMonitor.start("batchProcess");
      const results = await this.fileProcessor.batchProcess(files, concurrent);
      const duration = end();

      logger.info(
        `Processed ${results.length} files in ${duration.toFixed(2)}ms`
      );

      const totalSize = results.reduce((sum, r) => sum + r.size, 0);
      const totalLines = results.reduce((sum, r) => sum + r.lines, 0);

      logger.info(`Total size: ${(totalSize / 1024).toFixed(2)} KB`);
      logger.info(`Total lines: ${totalLines}`);
    } catch (error: any) {
      logger.error(`Batch processing failed: ${error.message}`);
      process.exit(1);
    }
  }

  async benchmark(
    args: string[],
    flags: Map<string, string | boolean>
  ): Promise<void> {
    const iterations = parseInt(
      (flags.get("iterations") as string) || "1000",
      10
    );

    logger.info(`Running benchmarks with ${iterations} iterations...`);

    // Benchmark 1: Array operations
    {
      const end = perfMonitor.start("arraySort");
      const arr = Array.from({ length: 10000 }, () => Math.random());

      for (let i = 0; i < iterations / 10; i++) {
        this.dataProcessor.mergeSort([...arr], (a, b) => a - b);
      }

      const duration = end();
      logger.info(
        `Array sort (10k elements x ${iterations / 10}): ${duration.toFixed(
          2
        )}ms`
      );
    }

    // Benchmark 2: Hash computation
    {
      const end = perfMonitor.start("hashCompute");
      const data = "x".repeat(10000);

      for (let i = 0; i < iterations; i++) {
        crypto.createHash("sha256").update(data).digest("hex");
      }

      const duration = end();
      logger.info(
        `SHA-256 hashing (10KB x ${iterations}): ${duration.toFixed(2)}ms`
      );
    }

    // Benchmark 3: Cache operations
    {
      const end = perfMonitor.start("cacheOps");

      for (let i = 0; i < iterations; i++) {
        this.cache.set(`key${i}`, { value: i, data: "test" });
      }

      for (let i = 0; i < iterations; i++) {
        this.cache.get(`key${i}`);
      }

      const duration = end();
      logger.info(
        `Cache operations (${iterations * 2} ops): ${duration.toFixed(2)}ms`
      );
    }

    // Benchmark 4: String operations
    {
      const end = perfMonitor.start("stringOps");
      const text = "Hello World ".repeat(1000);

      for (let i = 0; i < iterations; i++) {
        text
          .split(" ")
          .filter((w) => w.length > 3)
          .join(",");
      }

      const duration = end();
      logger.info(
        `String operations (x ${iterations}): ${duration.toFixed(2)}ms`
      );
    }

    perfMonitor.report();
  }

  async stats(
    args: string[],
    flags: Map<string, string | boolean>
  ): Promise<void> {
    if (args.length === 0) {
      logger.error("Usage: stats <numbers...>");
      logger.error("Example: stats 1 2 3 4 5 6 7 8 9 10");
      process.exit(1);
    }

    const numbers = args.map((n) => parseFloat(n)).filter((n) => !isNaN(n));

    if (numbers.length === 0) {
      logger.error("No valid numbers provided");
      process.exit(1);
    }

    logger.info(`Computing statistics for ${numbers.length} numbers...`);

    const end = perfMonitor.start("statistics");
    const stats = this.dataProcessor.statistics(numbers);
    const duration = end();

    logger.info("Statistical Analysis:");
    logger.info(`  Mean: ${stats.mean.toFixed(4)}`);
    logger.info(`  Median: ${stats.median.toFixed(4)}`);
    logger.info(`  Std Dev: ${stats.stdDev.toFixed(4)}`);
    logger.info(`  Min: ${stats.min.toFixed(4)}`);
    logger.info(`  Max: ${stats.max.toFixed(4)}`);
    logger.info(`  Computed in: ${duration.toFixed(2)}ms`);
  }

  help(): void {
    console.log(`
╔═══════════════════════════════════════════════════════════════════════════╗
║                   Production CLI Application v1.0.0                       ║
╚═══════════════════════════════════════════════════════════════════════════╝

USAGE:
  cli <command> [args] [flags]

COMMANDS:
  analyze <file>              Analyze a file (size, lines, hash, metadata)
  batch <pattern>             Batch process multiple files
  benchmark                   Run performance benchmarks
  stats <numbers...>          Calculate statistics on numeric data
  help                        Show this help message

FLAGS:
  --verbose, -v               Enable verbose logging
  --dir <path>                Specify directory for batch operations
  --concurrent <n>            Max concurrent operations (default: 5)
  --iterations <n>            Number of iterations for benchmarks (default: 1000)

EXAMPLES:
  cli analyze myfile.txt --verbose
  cli batch "*.log" --dir ./logs --concurrent 10
  cli benchmark --iterations 5000
  cli stats 1 2 3 4 5 6 7 8 9 10

FEATURES:
  ✓ Memory-efficient file streaming
  ✓ Parallel batch processing
  ✓ Performance monitoring & profiling
  ✓ Production-grade error handling
  ✓ Optimized algorithms (O(n log n) sorting, O(1) caching)
  ✓ Comprehensive logging system
  ✓ Statistical analysis
  ✓ Hash computation & validation
    `);
  }
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

class Application {
  private parser = new CLIParser();
  private commands = new Commands();

  async run(argv: string[]): Promise<void> {
    const startTime = performance.now();

    try {
      const options = this.parser.parse(argv.slice(2));

      logger.debug(`Command: ${options.command}`);
      logger.debug(`Args: ${JSON.stringify(options.args)}`);
      logger.debug(
        `Flags: ${JSON.stringify(Array.from(options.flags.entries()))}`
      );

      switch (options.command) {
        case "analyze":
          await this.commands.analyze(options.args, options.flags);
          break;

        case "batch":
          await this.commands.batch(options.args, options.flags);
          break;

        case "benchmark":
          await this.commands.benchmark(options.args, options.flags);
          break;

        case "stats":
          await this.commands.stats(options.args, options.flags);
          break;

        case "help":
        default:
          this.commands.help();
          break;
      }

      const totalTime = performance.now() - startTime;
      logger.debug(`Total execution time: ${totalTime.toFixed(2)}ms`);
    } catch (error: any) {
      logger.error(`Fatal error: ${error.message}`);
      if (error.stack) {
        logger.debug(error.stack);
      }
      process.exit(1);
    }
  }
}

// ============================================================================
// ENTRY POINT
// ============================================================================

if (require.main === module) {
  const app = new Application();
  app.run(process.argv).catch((error) => {
    console.error("Unhandled error:", error);
    process.exit(1);
  });
}

export {
  Application,
  CacheManager,
  DataProcessor,
  FileProcessor,
  Logger,
  PerformanceMonitor,
};
