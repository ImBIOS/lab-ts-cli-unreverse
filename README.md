# Production-Ready TypeScript CLI Application | Performance Benchmark Suite

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE)
[![Performance](https://img.shields.io/badge/benchmarked-5_runtimes-orange.svg)](#performance-benchmarks)

## 🚀 Overview

A **comprehensive, enterprise-grade CLI application** built with TypeScript, demonstrating production-ready patterns for:

- **File Processing & I/O Operations** - Memory-efficient streaming with O(1) space complexity
- **Data Transformation & Analysis** - Optimized algorithms with O(n log n) performance
- **Performance Monitoring** - Built-in profiling and metrics collection
- **Error Handling & Logging** - Production-grade error management
- **Caching Strategies** - LRU cache implementation with TTL support
- **Parallel Processing** - Controlled concurrency for batch operations

Perfect for developers looking to build **high-performance CLI tools**, **data processing pipelines**, or **enterprise Node.js applications**.

---

## 📊 Performance Benchmarks

Comprehensive benchmarks across **6 different runtime configurations**:

| Runtime Configuration | Cold Start | Warm Start | File Size | Peak Memory |
|----------------------|------------|------------|-----------|-------------|
| **Node.js (Compiled)** ⚡ | **130ms** | **144ms** | 24.47 KB | 61.43 MB |
| **Node.js (Bundled)** 📦 | 136ms | **134ms** | **11.25 KB** | 61.39 MB |
| **Bun (TypeScript)** 🔥 | 165ms | 228ms | 20.31 KB | 88.43 MB |
| **Binary (pkg)** 🗜️ | 171ms | 194ms | 45.2 MB | 53.14 MB |
| **Node.js (Obfuscated)** 🔒 | 271ms | 305ms | 47.73 KB | 75.21 MB |
| **TSX (TypeScript)** | 455ms | 399ms | 20.31 KB | 60.94 MB |

### Key Performance Insights

✅ **Fastest Cold Start**: Node.js compiled (130ms)
✅ **Fastest Warm Start**: Node.js bundled (134ms)
✅ **Smallest Bundle**: ESBuild bundled output (11.25 KB)
✅ **Best TypeScript Runtime**: Bun (165ms cold start)
✅ **Standalone Binary**: pkg executable (171ms cold start, 53MB memory)
✅ **Most Secure**: Obfuscated bundle with code protection (271ms)

> All benchmarks include 5 warm-up iterations with real workloads (100 iterations of merge sort, SHA-256 hashing, cache operations, and string processing).

---

## 🛠️ Features

### Core Functionality

- **File Analysis** - SHA-256 hashing, line counting, metadata extraction
- **Batch Processing** - Parallel file processing with configurable concurrency
- **Statistical Analysis** - Mean, median, standard deviation, min/max calculations
- **Performance Benchmarking** - Built-in benchmark suite for algorithms
- **Memory-Efficient Streaming** - Process large files without loading into memory

### Architecture Highlights

```typescript
// Memory-efficient file streaming (O(1) space complexity)
async analyzeFile(filePath: string): Promise<FileStats>

// Parallel batch processing with controlled concurrency
async batchProcess(files: string[], maxConcurrent: number = 5): Promise<FileStats[]>

// Optimized merge sort (O(n log n) time complexity)
mergeSort<T>(arr: T[], compareFn: (a, T, b: T) => number): T[]

// LRU Cache with TTL (O(1) get/set operations)
class CacheManager<K, V> { /* ... */ }
```

### Production-Ready Patterns

- ✅ **Type Safety** - Full TypeScript coverage with strict mode
- ✅ **Error Handling** - Comprehensive try-catch with graceful degradation
- ✅ **Logging System** - Configurable log levels (DEBUG, INFO, WARN, ERROR)
- ✅ **Performance Monitoring** - Built-in metrics collection and reporting
- ✅ **Async/Await** - Modern asynchronous programming patterns
- ✅ **Stream Processing** - Memory-efficient file operations

---

## 📦 Installation

### Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/lab-ts-cli-unreverse.git
cd lab-ts-cli-unreverse

# Install dependencies with pnpm (recommended)
pnpm install

# Build all artifacts
pnpm run build
```

### Build Pipeline

The build process generates **5 different outputs**:

1. **Compiled JavaScript** (`dist/index.js`) - Standard tsc output
2. **Bundled JavaScript** (`dist/bundle.js`) - ESBuild minified bundle
3. **Obfuscated Bundle** (`dist/bundle.obf.js`) - Code-protected version
4. **Bytecode** (`dist/bundle.obf.jsc`) - Bytenode compiled bytecode
5. **Binary Executable** (`bin/mycli`) - Standalone pkg binary

---

## 🎯 Usage

### Command-Line Interface

```bash
# Show help
node dist/index.js help

# Analyze a file
node dist/index.js analyze myfile.txt --verbose

# Batch process files
node dist/index.js batch "*.log" --dir ./logs --concurrent 10

# Run benchmarks
node dist/index.js benchmark --iterations 5000

# Calculate statistics
node dist/index.js stats 1 2 3 4 5 6 7 8 9 10
```

### Available Commands

| Command | Description | Options |
|---------|-------------|---------|
| `analyze <file>` | Analyze file (size, lines, SHA-256, metadata) | `--verbose, -v` |
| `batch <pattern>` | Batch process multiple files | `--dir <path>`, `--concurrent <n>` |
| `benchmark` | Run performance benchmarks | `--iterations <n>` |
| `stats <numbers...>` | Calculate statistical analysis | - |
| `help` | Show help message | - |

### Examples

```bash
# Analyze TypeScript file with verbose output
node dist/index.js analyze src/index.ts --verbose

# Process all JSON files in a directory with high concurrency
node dist/index.js batch "*.json" --dir ./data --concurrent 20

# Run intensive benchmarks
node dist/index.js benchmark --iterations 10000

# Statistical analysis of dataset
node dist/index.js stats 10.5 20.3 15.7 18.2 22.1 19.8 16.5
```

---

## 🔬 Running Benchmarks

### Comprehensive Benchmark Suite

```bash
# Run full benchmark suite (all runtimes)
pnpm exec tsx benchmark.ts

# Results are exported to benchmark-results.local.json
```

### Benchmark Configuration

```typescript
interface BenchmarkConfig {
  warmupIterations: 5,
  testCommand: 'benchmark --iterations 100',
  testedRuntimes: ['bun', 'tsx', 'node', 'binary']
}
```

### Interpreting Results

- **Cold Start**: Initial execution time (includes startup overhead)
- **Warm Start**: Average of 5 consecutive runs (steady-state performance)
- **File Size**: Artifact size on disk
- **Peak Memory**: Maximum RSS memory usage during execution

---

## 🏗️ Architecture

### Project Structure

```
lab-ts-cli-unreverse/
├── src/
│   └── index.ts              # Main application source
├── dist/
│   ├── index.js              # Compiled JavaScript
│   ├── bundle.js             # ESBuild bundle (minified)
│   ├── bundle.obf.js         # Obfuscated bundle
│   └── bundle.obf.jsc        # Bytenode bytecode
├── bin/
│   └── mycli                 # Standalone binary (pkg)
├── benchmark.ts              # Benchmark suite
├── benchmark-results.local.json    # Benchmark output
├── loader.js                 # Bytenode loader
├── package.json              # Project configuration
├── tsconfig.json             # TypeScript configuration
└── javascript-obfuscator.json # Obfuscation settings
```

### Technology Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| **TypeScript** | Type-safe development | 5.9.3 |
| **ESBuild** | Fast bundling & minification | 0.27.0 |
| **JavaScript Obfuscator** | Code protection | 4.1.1 |
| **Bytenode** | V8 bytecode compilation | 1.5.7 |
| **pkg** | Binary packaging | 5.8.1 |
| **TSX** | Fast TypeScript execution | 4.20.6 |

---

## 🧪 Algorithm Complexity

### Time & Space Complexity Analysis

| Algorithm | Time Complexity | Space Complexity | Use Case |
|-----------|----------------|------------------|----------|
| **Merge Sort** | O(n log n) | O(n) | Sorting large datasets |
| **File Streaming** | O(n) | O(1) | Processing large files |
| **Hash Computation** | O(n) | O(1) | File integrity checks |
| **Batch Processing** | O(n × m) | O(n) | Parallel file operations |
| **LRU Cache** | O(1) | O(k) | Caching with eviction |
| **Statistics** | O(n) | O(1) | Data analysis |
| **Deduplication** | O(n) | O(n) | Removing duplicates |
| **Group By** | O(n) | O(n) | Data aggregation |

---

## 🔧 Development

### Prerequisites

- **Node.js** 18+ (18.x or 20.x recommended)
- **pnpm** 8.0+ (package manager)
- **TypeScript** 5.0+ (included in devDependencies)

### Development Workflow

```bash
# Install dependencies
pnpm install

# Compile TypeScript
pnpm exec tsc

# Run in development mode with tsx
pnpm exec tsx src/index.ts benchmark

# Run in development mode with bun (if available)
bun src/index.ts benchmark

# Build all artifacts
pnpm run build

# Run benchmarks
pnpm exec tsx benchmark.ts
```

### Adding New Commands

```typescript
// In Commands class
async myCommand(args: string[], flags: Map<string, string | boolean>): Promise<void> {
  // Your command implementation
}

// In Application class switch statement
case 'mycommand':
  await this.commands.myCommand(options.args, options.flags);
  break;
```

---

## 📈 Use Cases

### 1. **Data Processing Pipelines**

Process large datasets with memory-efficient streaming and parallel execution.

### 2. **File Analysis Tools**

Analyze file metadata, compute hashes, count lines, and extract information.

### 3. **DevOps Automation**

Batch process log files, configuration files, or deployment artifacts.

### 4. **Statistical Analysis**

Compute mean, median, standard deviation on numeric datasets.

### 5. **Performance Testing**

Benchmark algorithms, I/O operations, or system performance.

### 6. **Enterprise CLI Applications**

Foundation for building production-grade command-line tools.

---

## 🔐 Code Protection

### Obfuscation & Bytecode Compilation

The build pipeline includes **code protection** options:

1. **Obfuscation** - JavaScript Obfuscator protects source code
2. **Bytecode** - Bytenode compiles to V8 bytecode (.jsc)
3. **Binary** - pkg packages as standalone executable

```javascript
// Obfuscation settings (javascript-obfuscator.json)
{
  "compact": true,
  "controlFlowFlattening": true,
  "deadCodeInjection": true,
  "stringArray": true
}
```

---

## 🎓 Learning Resources

### Key Concepts Demonstrated

- **Design Patterns**: Strategy, Observer, Factory
- **Data Structures**: Map, Set, Array, Stream
- **Algorithms**: Merge Sort, LRU Cache, Hash Functions
- **TypeScript**: Generics, Interfaces, Type Guards
- **Node.js**: Streams, Crypto, File System, Performance Hooks
- **Async Programming**: Promises, Async/Await, Concurrency Control

### Related Technologies

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [ESBuild Bundler](https://esbuild.github.io/)
- [Commander.js](https://github.com/tj/commander.js) (alternative CLI parser)
- [Chalk](https://github.com/chalk/chalk) (terminal styling)

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards

- ✅ TypeScript strict mode enabled
- ✅ ESLint for code quality
- ✅ Prettier for code formatting
- ✅ Comprehensive JSDoc comments
- ✅ Unit tests for new features

---

## 📄 License

This project is licensed under the **ISC License**.

---

## 🙏 Acknowledgments

- **TypeScript Team** - Excellent type system
- **ESBuild** - Blazingly fast bundler
- **Node.js Community** - Robust ecosystem
- **Bun Team** - Fast JavaScript runtime

---

## 📞 Contact

For questions, suggestions, or collaboration:

- **GitHub Issues**: [Create an issue](https://github.com/yourusername/lab-ts-cli-unreverse/issues)
- **Email**: <your.email@example.com>
- **Twitter**: [@yourusername](https://twitter.com/yourusername)

---

## 🔖 Keywords

`typescript`, `cli`, `command-line`, `performance`, `benchmark`, `node.js`, `data-processing`, `file-processing`, `algorithms`, `production-ready`, `enterprise`, `esbuild`, `obfuscation`, `bytecode`, `streaming`, `async`, `parallel-processing`, `cache`, `statistics`, `merge-sort`, `lru-cache`, `sha256`, `typescript-cli`, `nodejs-cli`, `performance-monitoring`, `typescript-performance`, `cli-framework`

---

<div align="center">

**⭐ Star this repo if you find it useful! ⭐**

Built with ❤️ using TypeScript

</div>
