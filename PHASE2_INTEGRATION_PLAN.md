# Phase 2: Full sparroWASM Integration Plan

## Overview
Integrate sparroWASM nesting engine directly into the DXF converter app, enabling in-app nesting without opening external tabs.

## Current Status
- ✅ Phase 1 Complete: JSON transformer + tab-based workflow
- ⏳ Phase 2 In Progress: Full WASM integration

## Prerequisites

### 1. Install Rust Toolchain (REQUIRED)
```bash
# Windows: Download and run rustup-init.exe
# https://rustup.rs/

# After installation, configure nightly toolchain:
rustup toolchain install nightly-2025-06-19
rustup component add rust-src --toolchain nightly-2025-06-19
rustup target add wasm32-unknown-unknown --toolchain nightly-2025-06-19
```

### 2. Install wasm-pack
```bash
# Windows (PowerShell as Administrator):
cargo install wasm-pack

# Or download from: https://rustwasm.github.io/wasm-pack/installer/
```

### 3. Clone sparroWASM Repository
```bash
cd "e:\DEV_CONTEXT_PROJECTs\laser quote app and nesting"
git clone https://github.com/JeroenGar/sparroWASM.git
cd sparroWASM
```

## Implementation Steps

### Step 1: Build WASM from Source

**1.1. Create Cargo Config**
```bash
cd sparroWASM
mkdir -p .cargo
```

Create `.cargo/config.toml`:
```toml
[target.wasm32-unknown-unknown]
rustflags = [
  "--cfg", "getrandom_backend=\"wasm_js\"",
  "-C", "target-feature=+atomics,+bulk-memory,+mutable-globals,+simd128"
]

[unstable]
build-std = ["panic_abort", "std"]
```

**1.2. Build WASM**
```bash
# Set toolchain
rustup override set nightly-2025-06-19

# Build with wasm-pack
wasm-pack build --target web --release

# Verify output
ls pkg/
# Should see:
# - sparroWASM.js (JS wrapper)
# - sparroWASM_bg.wasm (WASM binary ~2-5MB)
# - sparroWASM.d.ts (TypeScript types)
```

**Expected Build Time:** 5-10 minutes (first time, due to git dependencies)

### Step 2: Copy WASM Files to Project

```bash
cd "../mvp-dxf-converter"

# Create wasm directory
mkdir -p src/wasm

# Copy built files
cp ../sparroWASM/pkg/sparroWASM.js src/wasm/
cp ../sparroWASM/pkg/sparroWASM_bg.wasm src/wasm/
cp ../sparroWASM/pkg/sparroWASM.d.ts src/wasm/
cp ../sparroWASM/pkg/sparroWASM_bg.d.ts src/wasm/
```

### Step 3: Install NPM Dependencies

```bash
npm install --save-dev vite-plugin-wasm@^3.3.0
npm install --save-dev @types/wasm-bindgen
```

### Step 4: Update Vite Configuration

Edit `vite.config.js`:
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import wasm from 'vite-plugin-wasm'

export default defineConfig({
  plugins: [
    react(),
    wasm()  // Add WASM support
  ],
  server: {
    headers: {
      // CRITICAL: Required for SharedArrayBuffer (multi-threading)
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    }
  },
  worker: {
    format: 'es',
    plugins: () => [wasm()]
  },
  optimizeDeps: {
    exclude: ['src/wasm/sparroWASM_bg.wasm']
  }
})
```

### Step 5: Create Worker Files

**5.1. Create Status Enum**

Create `src/types/NestingEnums.js`:
```javascript
export const Status = {
  IDLE: "IDLE",
  PROCESSING: "PROCESSING",
  FINISHED: "FINISHED",
  ERROR: "ERROR",
  CANCEL: "CANCEL"
};
```

**5.2. Create Algorithm Worker**

Create `src/workers/nestingWorker.js`:
```javascript
import initWasm, * as wasm from '../wasm/sparroWASM';

let wasmInitialized = false;
let wasmInstance = null;
let wasmMemoryBuffer = null;
let terminateFlagOffset = null;

self.onmessage = async (event) => {
  const { type, payload } = event.data;

  // Initialize WASM (one-time)
  if (!wasmInitialized) {
    try {
      // Check cross-origin isolation
      if (!self.crossOriginIsolated) {
        self.postMessage({
          type: 'ERROR',
          payload: {
            message: 'SharedArrayBuffer not available. Cross-origin isolation required.',
            details: 'Check that COOP/COEP headers are set in vite.config.js'
          }
        });
        return;
      }

      // Initialize WASM module
      wasmInstance = await initWasm();

      // Setup logger (Info level for development)
      wasm.init_logger('Info');

      // Initialize thread pool
      const numThreads = payload.nWorkers || navigator.hardwareConcurrency || 4;
      await wasm.initThreadPool(numThreads);

      // Get shared memory
      wasmMemoryBuffer = wasmInstance.memory.buffer;
      if (!(wasmMemoryBuffer instanceof SharedArrayBuffer)) {
        throw new Error('WASM memory is not SharedArrayBuffer');
      }

      // Get termination flag offset for cancellation
      terminateFlagOffset = wasm.get_terminate_flag_offset();

      // Share memory info with cancel worker
      self.postMessage({
        type: 'INIT_SHARED_MEMORY',
        payload: {
          wasmMemoryBuffer,
          terminateFlagOffset
        }
      });

      wasmInitialized = true;
      console.log('WASM initialized successfully with', numThreads, 'threads');

    } catch (error) {
      self.postMessage({
        type: 'ERROR',
        payload: {
          message: 'WASM initialization failed',
          error: error.message,
          stack: error.stack
        }
      });
      return;
    }
  }

  // Handle START command
  if (type === 'START' && wasmInitialized) {
    try {
      console.log('Starting nesting optimization...');

      // Run sparrow optimizer
      wasm.run_sparrow(
        payload.input,              // JSON problem instance
        payload.showPreviewSvg,     // Enable intermediate previews
        payload.timeLimit,          // Time limit in seconds
        payload.seed,               // Random seed (null for random)
        payload.useEarlyTermination, // Early termination flag
        payload.nWorkers            // Number of threads
      );

    } catch (error) {
      self.postMessage({
        type: 'ERROR',
        payload: {
          message: 'Nesting optimization failed',
          error: error.message,
          stack: error.stack
        }
      });
    }
  }
};

// Handle messages from WASM (logs, results)
// Note: This is set up by wasm-bindgen automatically
```

**5.3. Create Cancel Worker**

Create `src/workers/cancelWorker.js`:
```javascript
import { Status } from '../types/NestingEnums';

let wasmMemoryBuffer = null;
let terminateFlagOffset = null;

self.onmessage = (event) => {
  const { type, payload } = event.data;

  // Receive shared memory info from algorithm worker
  if (type === 'INIT_SHARED_MEMORY') {
    wasmMemoryBuffer = payload.wasmMemoryBuffer;
    terminateFlagOffset = payload.terminateFlagOffset;
    console.log('Cancel worker initialized with shared memory');
  }

  // Handle cancellation
  if (type === Status.CANCEL) {
    if (!wasmMemoryBuffer || terminateFlagOffset === null) {
      console.warn('Cannot cancel: WASM memory not initialized');
      return;
    }

    try {
      // Atomically set termination flag in WASM memory
      const terminateFlagView = new Int32Array(
        wasmMemoryBuffer,
        terminateFlagOffset,
        1
      );
      Atomics.store(terminateFlagView, 0, 1);
      console.log('Cancellation flag set');

      self.postMessage({
        type: 'CANCELLED',
        payload: {}
      });
    } catch (error) {
      console.error('Cancellation failed:', error);
    }
  }
};
```

### Step 6: Create Nesting Engine Component

Create `src/components/NestingEngine.jsx`:
```javascript
import React, { useEffect, useRef, useState } from 'react';
import { Status } from '../types/NestingEnums';
import './NestingEngine.css';

export function NestingEngine({ problemData, onComplete, onError }) {
  const [status, setStatus] = useState(Status.IDLE);
  const [progress, setProgress] = useState(0);
  const [svgResult, setSvgResult] = useState(null);
  const [logs, setLogs] = useState([]);

  const algorithmWorkerRef = useRef(null);
  const cancelWorkerRef = useRef(null);

  useEffect(() => {
    // Initialize workers
    algorithmWorkerRef.current = new Worker(
      new URL('../workers/nestingWorker.js', import.meta.url),
      { type: 'module' }
    );

    cancelWorkerRef.current = new Worker(
      new URL('../workers/cancelWorker.js', import.meta.url),
      { type: 'module' }
    );

    // Setup algorithm worker message handler
    algorithmWorkerRef.current.onmessage = (event) => {
      const { type, payload } = event.data;

      switch (type) {
        case 'INIT_SHARED_MEMORY':
          // Forward to cancel worker
          cancelWorkerRef.current?.postMessage({
            type: 'INIT_SHARED_MEMORY',
            payload
          });
          break;

        case 'INTERMEDIATE':
          // Preview update
          setSvgResult(payload.svg);
          setProgress(payload.progress || 0);
          break;

        case 'FINISHED':
          setSvgResult(payload.svg);
          setStatus(Status.FINISHED);
          onComplete?.(payload.svg);
          break;

        case 'ERROR':
          setStatus(Status.ERROR);
          onError?.(payload.message);
          addLog('ERROR', payload.message);
          break;

        default:
          // Log messages (array of log entries)
          if (Array.isArray(event.data)) {
            event.data.forEach(log => addLog(log.level, log.message));
          }
          break;
      }
    };

    return () => {
      algorithmWorkerRef.current?.terminate();
      cancelWorkerRef.current?.terminate();
    };
  }, []);

  const addLog = (level, message) => {
    setLogs(prev => [...prev, { level, message, time: Date.now() }]);
  };

  const startNesting = () => {
    if (!problemData) return;

    setStatus(Status.PROCESSING);
    setSvgResult(null);
    setProgress(0);
    setLogs([]);

    algorithmWorkerRef.current?.postMessage({
      type: 'START',
      payload: {
        input: JSON.stringify(problemData),
        showPreviewSvg: true,
        timeLimit: 60,  // 60 seconds
        seed: null,     // Random seed
        useEarlyTermination: true,
        nWorkers: navigator.hardwareConcurrency || 4
      }
    });
  };

  const cancelNesting = () => {
    cancelWorkerRef.current?.postMessage({
      type: Status.CANCEL,
      payload: {}
    });
    setStatus(Status.IDLE);
  };

  return (
    <div className="nesting-engine">
      <div className="engine-controls">
        <button
          onClick={startNesting}
          disabled={status === Status.PROCESSING}
          className="btn-primary"
        >
          {status === Status.PROCESSING ? '⏳ Running...' : '🚀 Start Nesting'}
        </button>

        {status === Status.PROCESSING && (
          <button onClick={cancelNesting} className="btn-cancel">
            ❌ Cancel
          </button>
        )}
      </div>

      {status === Status.PROCESSING && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      )}

      {svgResult && (
        <div className="svg-result">
          <div dangerouslySetInnerHTML={{ __html: svgResult }} />
        </div>
      )}

      {logs.length > 0 && (
        <div className="logs-panel">
          <h4>Logs</h4>
          <div className="logs-content">
            {logs.map((log, i) => (
              <div key={i} className={`log-entry log-${log.level.toLowerCase()}`}>
                <span className="log-level">[{log.level}]</span>
                <span className="log-message">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
```

### Step 7: Update NestingView to Use Engine

Edit `src/components/NestingView.jsx` to add a toggle between iframe mode and engine mode.

### Step 8: Testing Checklist

- [ ] Verify cross-origin isolation: Open DevTools Console, run `console.log(crossOriginIsolated)` → should be `true`
- [ ] Test with small problem (1-2 items)
- [ ] Verify multi-threading works (check CPU usage)
- [ ] Test cancellation
- [ ] Test with larger problem (10+ items)
- [ ] Verify SVG output renders correctly
- [ ] Test error handling (invalid JSON input)
- [ ] Check memory usage in DevTools Performance tab

## Expected Issues & Solutions

### Issue 1: "SharedArrayBuffer is not available"
**Solution:** Check that Vite dev server headers are set correctly in `vite.config.js`. Restart dev server.

### Issue 2: WASM build fails
**Solution:**
```bash
# Ensure correct toolchain
rustup override set nightly-2025-06-19
cargo clean
wasm-pack build --target web --release
```

### Issue 3: Worker not found
**Solution:** Ensure worker files are in `src/workers/` and imported with `new URL(..., import.meta.url)`.

### Issue 4: Production deployment fails
**Solution:** Add CORS headers to production server (see documentation in research notes).

## Performance Expectations

- **Build time:** 5-10 minutes (first time)
- **Initialization:** 1-2 seconds
- **Nesting time:**
  - Small (1-5 items): 1-5 seconds
  - Medium (5-20 items): 5-30 seconds
  - Large (20+ items): 30-120 seconds

## Alternative: Pre-built WASM Files

If building from source is not feasible, we can:
1. Build on a different machine that has Rust
2. Copy the `pkg/` directory
3. Commit WASM files to git (not ideal, but works)

## Next Steps After Integration

1. Add nesting parameter controls (time limit, workers, etc.)
2. Implement SVG download functionality
3. Add nesting statistics display
4. Optimize UI/UX for long-running optimizations
5. Add nesting history/caching

## Resources

- sparroWASM repo: https://github.com/JeroenGar/sparroWASM
- Rust installation: https://rustup.rs/
- wasm-pack docs: https://rustwasm.github.io/wasm-pack/
- Vite WASM plugin: https://github.com/Menci/vite-plugin-wasm
