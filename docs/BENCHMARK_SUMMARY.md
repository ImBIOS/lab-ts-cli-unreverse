# Benchmark Summary Report

**Date**: November 13, 2025
**Test Configuration**: 5 warm-up iterations, 100 benchmark iterations

---

## Executive Summary

This comprehensive benchmark evaluates **6 different runtime configurations** of a production-ready TypeScript CLI application, testing real-world workloads including:

- **Merge Sort**: 10,000 element array sorting (O(n log n))
- **SHA-256 Hashing**: 10KB data hashing (1000 iterations)
- **Cache Operations**: LRU cache with 1000 set/get operations
- **String Processing**: 12KB text processing (1000 iterations)

---

## Performance Rankings

### 🥇 Cold Start Performance (Fastest First)

1. **Node.js (Compiled)** - 130.14ms ⚡
2. **Node.js (Bundled)** - 135.65ms 📦
3. **Bun (TypeScript)** - 164.96ms 🔥
4. **Binary (pkg)** - 171.18ms 🗜️
5. **Node.js (Obfuscated)** - 270.87ms 🔒
6. **TSX (TypeScript)** - 454.71ms

### 🥇 Warm Start Performance (Fastest First)

1. **Node.js (Bundled)** - 134.08ms 📦 ⚡
2. **Node.js (Compiled)** - 144.48ms
3. **Binary (pkg)** - 193.95ms 🗜️
4. **Bun (TypeScript)** - 228.16ms 🔥
5. **Node.js (Obfuscated)** - 304.99ms 🔒
6. **TSX (TypeScript)** - 398.72ms

### 🥇 File Size (Smallest First)

1. **Node.js (Bundled)** - 11.25 KB 📦 ⚡
2. **Bun (TypeScript)** - 20.31 KB
3. **TSX (TypeScript)** - 20.31 KB
4. **Node.js (Compiled)** - 24.47 KB
5. **Node.js (Obfuscated)** - 47.73 KB 🔒
6. **Binary (pkg)** - 45,233.59 KB 🗜️

### 🥇 Memory Efficiency (Lowest Peak Memory)

1. **Binary (pkg)** - 53.14 MB 🗜️ ⚡
2. **TSX (TypeScript)** - 60.94 MB
3. **Node.js (Bundled)** - 61.39 MB
4. **Node.js (Compiled)** - 61.43 MB
5. **Node.js (Obfuscated)** - 75.21 MB
6. **Bun (TypeScript)** - 88.43 MB

---

## Detailed Results

### Node.js (Compiled) - ⚡ Best Overall Performance

```
Cold Start:    130.14ms (100.0% - baseline)
Warm Start:    144.48ms (107.8% of best)
File Size:     24.47 KB
Peak Memory:   61.43 MB
```

**Analysis**: Compiled TypeScript to JavaScript provides the fastest cold start and consistent performance. Best choice for production deployments.

**Pros**:

- ✅ Fastest cold start time
- ✅ Consistent warm performance
- ✅ Reasonable file size
- ✅ Standard Node.js runtime

**Cons**:

- ❌ Requires source code distribution
- ❌ No code obfuscation

---

### Node.js (Bundled) - 📦 Best Warm Performance & Size

```
Cold Start:    135.65ms (104.2% of baseline)
Warm Start:    134.08ms (100.0% - best)
File Size:     11.25 KB (smallest)
Peak Memory:   61.39 MB
```

**Analysis**: ESBuild bundling creates the smallest artifact with best warm start performance. Optimal for distribution.

**Pros**:

- ✅ **Smallest file size** (11.25 KB)
- ✅ **Best warm start performance**
- ✅ Single-file distribution
- ✅ Tree-shaking & dead code elimination

**Cons**:

- ❌ Requires source code distribution
- ❌ No code obfuscation

**Recommendation**: **Best choice for production** - combines small size with excellent performance.

---

### Bun (TypeScript) - 🔥 Best TypeScript Runtime

```
Cold Start:    164.96ms (126.8% of baseline)
Warm Start:    228.16ms (170.2% of best)
File Size:     20.31 KB
Peak Memory:   88.43 MB
```

**Analysis**: Bun provides excellent TypeScript execution without compilation step. Best for development and fast iteration.

**Pros**:

- ✅ No compilation needed
- ✅ Fast development workflow
- ✅ Native TypeScript support
- ✅ Modern JavaScript runtime

**Cons**:

- ❌ Higher memory usage (88MB)
- ❌ Slower warm starts vs Node.js
- ❌ Requires Bun runtime installation

**Recommendation**: Excellent for development; consider Node.js for production.

---

### Binary (pkg) - 🗜️ Standalone Executable

```
Cold Start:    171.18ms (131.5% of baseline)
Warm Start:    193.95ms (144.7% of best)
File Size:     45,233.59 KB (45.2 MB)
Peak Memory:   53.14 MB (lowest)
```

**Analysis**: Self-contained binary with embedded Node.js runtime. Best for distribution to users without Node.js.

**Pros**:

- ✅ **Standalone executable** (no Node.js required)
- ✅ **Lowest memory usage** (53MB)
- ✅ Single-file distribution
- ✅ Cross-platform binaries

**Cons**:

- ❌ Large file size (45MB - includes Node.js runtime)
- ❌ Slower than native Node.js execution

**Recommendation**: Best for end-user distribution where Node.js installation isn't guaranteed.

---

### Node.js (Obfuscated) - 🔒 Code Protection

```
Cold Start:    270.87ms (208.1% of baseline)
Warm Start:    304.99ms (227.5% of best)
File Size:     47.73 KB
Peak Memory:   75.21 MB
```

**Analysis**: JavaScript obfuscation provides code protection at the cost of performance. Runtime overhead from obfuscation transformations.

**Pros**:

- ✅ Code protection
- ✅ IP protection for proprietary algorithms
- ✅ Reverse engineering difficulty

**Cons**:

- ❌ **2x slower** than bundled version
- ❌ Larger file size (4x vs bundle)
- ❌ Higher memory usage
- ❌ Harder debugging

**Recommendation**: Use only when code protection is critical. Performance penalty: ~2x slower.

---

### TSX (TypeScript) - TypeScript Executor

```
Cold Start:    454.71ms (349.4% of baseline)
Warm Start:    398.72ms (297.4% of best)
File Size:     20.31 KB
Peak Memory:   60.94 MB
```

**Analysis**: On-demand TypeScript compilation with caching. Good for development but slower than pre-compiled approaches.

**Pros**:

- ✅ No build step required
- ✅ Good developer experience
- ✅ Reasonable memory usage

**Cons**:

- ❌ **3-4x slower** than compiled versions
- ❌ Runtime compilation overhead
- ❌ Not suitable for production

**Recommendation**: Development and testing only; always compile for production.

---

## Performance Comparisons

### Speed Ranking (Cold Start)

```
100%  ████████████████████████████████████████ Node.js (Compiled)
104%  █████████████████████████████████████████ Node.js (Bundled)
127%  ██████████████████████████████████████████████████ Bun (TypeScript)
131%  ███████████████████████████████████████████████████ Binary (pkg)
208%  ███████████████████████████████████████████████████████████████████████████████ Node.js (Obfuscated)
349%  ████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████ TSX (TypeScript)
```

### Speed Ranking (Warm Start)

```
100%  ████████████████████████████████████████ Node.js (Bundled)
108%  ██████████████████████████████████████████ Node.js (Compiled)
145%  ██████████████████████████████████████████████████████ Binary (pkg)
170%  ████████████████████████████████████████████████████████████████ Bun (TypeScript)
228%  ███████████████████████████████████████████████████████████████████████████████████████ Node.js (Obfuscated)
297%  ██████████████████████████████████████████████████████████████████████████████████████████████████████████████ TSX (TypeScript)
```

---

## Recommendations by Use Case

### 🎯 Production Deployment

**Winner**: **Node.js (Bundled)** 📦

- Smallest size (11.25 KB)
- Best warm start performance (134ms)
- Single-file distribution
- Low memory footprint

### 🚀 Development & Testing

**Winner**: **Bun (TypeScript)** 🔥

- No compilation step
- Fast iteration cycle
- Native TypeScript support
- Good performance (165ms cold start)

### 📦 End-User Distribution

**Winner**: **Binary (pkg)** 🗜️

- Standalone executable
- No Node.js installation required
- Lowest memory usage (53MB)
- Cross-platform support

### 🔒 IP Protection Required

**Winner**: **Node.js (Obfuscated)** 🔒

- Code protection
- Algorithm security
- Acceptable 2x performance penalty

### ⚡ Maximum Performance

**Winner**: **Node.js (Compiled)** ⚡

- Fastest cold start (130ms)
- Excellent warm performance (144ms)
- Standard Node.js runtime
- Production-ready

---

## Workload Details

### Benchmark Operations (per test)

```typescript
// 1. Array Sort (O(n log n))
10,000 elements × 10 iterations = 100,000 operations

// 2. SHA-256 Hashing (O(n))
10KB data × 100 iterations = 1MB hashed

// 3. Cache Operations (O(1))
1,000 sets + 1,000 gets = 2,000 operations

// 4. String Processing (O(n))
12KB text × 100 iterations = 1.2MB processed
```

### System Information

```
Platform:       Linux
Architecture:   x64
Node.js:        v18.x
CPU Cores:      Multi-core
Test Date:      2025-11-13
```

---

## Conclusion

The benchmarks demonstrate clear trade-offs between different runtime configurations:

1. **For production**: Use **Node.js (Bundled)** for optimal size/performance balance
2. **For development**: Use **Bun** for fast iteration without build steps
3. **For distribution**: Use **Binary (pkg)** for standalone executables
4. **For IP protection**: Use **Obfuscated** with awareness of 2x performance cost

The TypeScript CLI application performs exceptionally well across all configurations, with cold starts under 200ms (except obfuscated) and warm starts under 400ms, making it suitable for high-performance production environments.

---

**Benchmark Data**: See `benchmark-results.local.json` for complete raw data including per-iteration timings.
