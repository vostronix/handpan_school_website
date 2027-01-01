// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: x0 => x0.documentElement,
      AF: x0 => x0.clientY,
      AG: x0 => x0.location,
      AH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      AI: (x0,x1) => globalThis.Module_soloud._scheduleStop(x0,x1),
      AJ: () => globalThis.Module_soloud._dispose(),
      AK: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      AL: x0 => x0.videoHeight,
      AM: x0 => x0.url,
      AN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      AO: x0 => x0.permissions,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: x0 => x0.computedStyleMap(),
      BF: x0 => x0.clientX,
      BG: x0 => x0.search,
      BH: x0 => x0.readText(),
      BI: () => globalThis.Module_soloud._isInited(),
      BJ: (x0,x1,x2,x3) => globalThis.Module_soloud._setVisualizationEnabled(x0,x1,x2,x3),
      BK: x0 => new window.ImageDecoder(x0),
      BL: x0 => x0.videoWidth,
      BM: x0 => x0.status,
      BN: x0 => x0.send(),
      BO: x0 => x0.geolocation,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: (x0,x1) => x0.get(x1),
      CF: x0 => x0.changedTouches,
      CG: x0 => x0.pathname,
      CH: x0 => x0.clipboard,
      CI: () => globalThis.globalThis.crossOriginIsolated,
      CJ: () => globalThis.Module_soloud._stopMixerCapture(),
      CK: x0 => x0.name,
      CL: x0 => x0.message,
      CM: x0 => x0.getReader(),
      CN: x0 => x0.type,
      CO: x0 => x0.mediaDevices,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (o, p) => p in o,
      DF: x0 => x0.key,
      DG: (x0,x1) => x0.querySelectorAll(x1),
      DH: (x0,x1) => x0.writeText(x1),
      DI: () => globalThis.self.flutter_soloud_build,
      DJ: () => globalThis.Module_soloud._getMixerCaptureBufferPointer(),
      DK: x0 => x0.repetitionCount,
      DL: x0 => x0.error,
      DM: x0 => x0.read(),
      DN: x0 => x0.response,
      DO: (x0,x1) => x0.getItem(x1),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.tabIndex,
      EE: (x0,x1) => { x0.textContent = x1 },
      EF: x0 => x0.identifier,
      EG: (x0,x1) => x0.requestAnimationFrame(x1),
      EH: x0 => x0.unlock(),
      EI: () => globalThis.self.Module_soloud,
      EJ: () => globalThis.Module_soloud._getMixerCaptureReadOffset(),
      EK: x0 => x0.frameCount,
      EL: x0 => x0.playbackRate,
      EM: x0 => x0.value,
      EN: (x0,x1) => { x0.responseType = x1 },
      EO: (x0,x1,x2,x3) => x0.decrypt(x1,x2,x3),
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: x0 => x0.touches,
      FG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FH: (x0,x1) => x0.lock(x1),
      FI: x0 => globalThis.Module_soloud._getIsValidVoiceHandle(x0),
      FJ: () => globalThis.Module_soloud._getMixerCaptureBufferSize(),
      FK: x0 => x0.selectedTrack,
      FL: x0 => x0.volume,
      FM: x0 => x0.done,
      FN: x0 => x0.vendor,
      FO: x0 => x0.subtle,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: x0 => x0.matches,
      GF: x0 => x0.pressure,
      GG: x0 => x0.now(),
      GH: x0 => x0.orientation,
      GI: x0 => globalThis.Module_soloud._malloc(x0),
      GJ: () => globalThis.Module_soloud._getMixerCaptureAvailableBytes(),
      GK: x0 => x0.completed,
      GL: (x0,x1) => x0.end(x1),
      GM: x0 => x0.body,
      GN: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      GO: x0 => x0.crypto,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: (x0,x1) => x0.matchMedia(x1),
      HF: x0 => x0.tiltY,
      HG: x0 => x0.performance,
      HH: (x0,x1) => x0.querySelector(x1),
      HI: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11) => globalThis.Module_soloud._play(x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11),
      HJ: () => globalThis.Module_soloud._isMixerCaptureRunning(),
      HK: x0 => x0.ready,
      HL: x0 => x0.length,
      HM: x0 => x0.headers,
      HN: x0 => x0.arrayBuffer(),
      HO: x0 => x0.isSecureContext,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: x0 => x0.matches,
      IF: x0 => x0.tiltX,
      IG: (d, digits) => d.toFixed(digits),
      IH: (x0,x1) => { x0.title = x1 },
      II: (x0,x1) => globalThis.Module_soloud.getValue(x0,x1),
      IJ: () => globalThis.Module_soloud._requestEngineShutdown(),
      IK: x0 => x0.tracks,
      IL: x0 => x0.buffered,
      IM: x0 => x0.signal,
      IN: (x0,x1) => { x0.height = x1 },
      IO: (x0,x1,x2,x3,x4,x5,x6,x7) => x0.unwrapKey(x1,x2,x3,x4,x5,x6,x7),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      JF: x0 => x0.pointerType,
      JG: x0 => x0.maxHeight,
      JH: (x0,x1) => x0.vibrate(x1),
      JI: x0 => globalThis.Module_soloud._free(x0),
      JJ: (x0,x1,x2) => x0.insertBefore(x1,x2),
      JK: () => globalThis.window.ImageDecoder,
      JL: x0 => x0.duration,
      JM: (x0,x1) => x0.getRandomValues(x1),
      JN: (x0,x1) => { x0.width = x1 },
      JO: (x0,x1,x2,x3,x4,x5) => x0.importKey(x1,x2,x3,x4,x5),
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: f => f.dartFunction,
      KF: x0 => x0.pointerId,
      KG: x0 => x0.maxWidth,
      KH: x0 => x0.arrayBuffer(),
      KI: (x0,x1,x2) => globalThis.Module_soloud._fadeVolume(x0,x1,x2),
      KJ: x0 => x0.id,
      KK: x0 => new WeakRef(x0),
      KL: x0 => x0.play(),
      KM: () => globalThis.crypto,
      KN: x0 => x0.convertToBlob(),
      KO: (x0,x1,x2,x3) => x0.generateKey(x1,x2,x3),
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LF: x0 => x0.getCoalescedEvents(),
      LG: x0 => x0.minHeight,
      LH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      LI: (x0,x1) => globalThis.Module_soloud._getBufferSize(x0,x1),
      LJ: x0 => x0.offsetHeight,
      LK: x0 => x0.deref(),
      LL: x0 => x0.message,
      LM: l => new DataView(new ArrayBuffer(l)),
      LN: (x0,x1,x2) => new ImageData(x0,x1,x2),
      LO: (x0,x1,x2,x3,x4) => x0.wrapKey(x1,x2,x3,x4),
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      MF: s => s.trimLeft(),
      MG: x0 => x0.minWidth,
      MH: x0 => x0.status,
      MI: x0 => globalThis.Module_soloud._setDataIsEnded(x0),
      MJ: x0 => x0.offsetWidth,
      MK: () => globalThis.WeakRef,
      ML: x0 => ({xhrSetup: x0}),
      MM: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      MN: (x0,x1) => x0.getContext(x1),
      MO: (x0,x1,x2) => x0.exportKey(x1,x2),
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      NF: s => s.toUpperCase(),
      NG: (x0,x1) => x0.removeProperty(x1),
      NH: (x0,x1) => x0.fetch(x1),
      NI: x0 => globalThis.Module_soloud._disposeSound(x0),
      NJ: x0 => x0.stopPropagation(),
      NK: x0 => x0.naturalHeight,
      NL: x0 => new Hls(x0),
      NM: x0 => x0.hash,
      NN: (x0,x1) => new OffscreenCanvas(x0,x1),
      NO: (x0,x1,x2) => x0.setItem(x1,x2),
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1) => x0.closest(x1),
      OE: (o, i) => o[i],
      OF: x0 => x0.pop(),
      OG: (x0,x1) => x0.add(x1),
      OH: x0 => x0.content,
      OI: (x0,x1,x2) => globalThis.Module_soloud._addAudioDataStream(x0,x1,x2),
      OJ: x0 => x0.disabled,
      OK: x0 => x0.naturalWidth,
      OL: (x0,x1) => x0.loadSource(x1),
      OM: x0 => x0.pathname,
      ON: x0 => x0.allocationSize(),
      OO: x0 => x0.localStorage,
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: o => o.length,
      PF: x0 => x0.flags,
      PG: x0 => x0.data,
      PH: x0 => x0.document,
      PI: () => globalThis.Module_soloud.HEAPU8,
      PJ: (x0,x1) => { x0.min = x1 },
      PK: (x0,x1) => x0.createElement(x1),
      PL: (x0,x1) => x0.attachMedia(x1),
      PM: x0 => x0.history,
      PN: (x0,x1) => x0.copyTo(x1),
      PO: x0 => x0.sessionStorage,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (handle) => clearTimeout(handle),
      QE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      QF: (a, s) => a.join(s),
      QG: (x0,x1) => x0.removeAttribute(x1),
      QH: () => typeof dartUseDateNowForTicks !== "undefined",
      QI: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => globalThis.Module_soloud._setBufferStream(x0,x1,x2,x3,x4,x5,x6,x7,x8),
      QJ: (x0,x1) => { x0.max = x1 },
      QK: (x0,x1) => { x0.pointerEvents = x1 },
      QL: (x0,x1) => x0.canPlayType(x1),
      QM: x0 => x0.search,
      QN: (x0,x1) => x0.toDataURL(x1),
      QO: (x0,x1) => x0.removeItem(x1),
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: x0 => x0.maxTouchPoints,
      RE: x0 => x0.language,
      RF: (x0,x1) => x0.error(x1),
      RG: (x0,x1) => { x0.value = x1 },
      RH: () => Date.now(),
      RI: (x0,x1,x2) => ({numberOfChannels: x0,length: x1,sampleRate: x2}),
      RJ: (x0,x1) => { x0.disabled = x1 },
      RK: (x0,x1) => { x0.height = x1 },
      RL: () => globalThis.Hls.isSupported(),
      RM: x0 => x0.location,
      RN: x0 => x0.format,
      RO: (x0,x1) => x0.getRandomValues(x1),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.platform,
      SE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      SF: () => globalThis.console,
      SG: (x0,x1) => { x0.value = x1 },
      SH: () => 1000 * performance.now(),
      SI: x0 => new OfflineAudioContext(x0),
      SJ: (x0,x1) => { x0.scrollLeft = x1 },
      SK: (x0,x1) => { x0.width = x1 },
      SL: x0 => x0.userAgent,
      SM: (x0,x1) => globalThis.Module_soloud._setPause(x0,x1),
      SN: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      SO: (x0,x1,x2,x3) => x0.encrypt(x1,x2,x3),
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      TE: () => globalThis.window.FinalizationRegistry,
      TF: s => s.trimRight(),
      TG: x0 => x0.value,
      TH: x0 => new Uint8Array(x0),
      TI: (x0,x1) => x0.decodeAudioData(x1),
      TJ: (x0,x1) => { x0.spellcheck = x1 },
      TK: x0 => x0.style,
      TL: x0 => x0.navigator,
      TM: (x0,x1) => globalThis.Module_soloud._seek(x0,x1),
      TN: x0 => x0.data,
      TO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: Date.now,
      UE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UF: x0 => x0.blur(),
      UG: x0 => x0.selectionDirection,
      UH: (x0,x1,x2) => x0.slice(x1,x2),
      UI: (x0,x1) => x0.getChannelData(x1),
      UJ: (x0,x1) => { x0.disabled = x1 },
      UK: (x0,x1) => { x0.src = x1 },
      UL: () => globalThis.window,
      UM: x0 => x0.input,
      UN: (a, i) => a.splice(i, 1)[0],
      UO: (x0,x1,x2) => x0.addEventListener(x1,x2),
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: (x0,x1) => x0.contains(x1),
      VE: x0 => new window.FinalizationRegistry(x0),
      VF: x0 => x0.button,
      VG: x0 => x0.selectionStart,
      VH: (x0,x1) => x0.decode(x1),
      VI: x0 => x0.sampleRate,
      VJ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      VK: () => globalThis.document,
      VL: (x0,x1) => { x0.innerHTML = x1 },
      VM: o => o.byteLength,
      VN: (a, l) => a.length = l,
      VO: x0 => x0.message,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (decoder, codeUnits) => decoder.decode(codeUnits),
      WE: (x0,x1) => x0.unregister(x1),
      WF: (x0,x1) => x0.prepend(x1),
      WG: x0 => x0.selectionEnd,
      WH: (x0,x1) => x0.adoptText(x1),
      WI: x0 => x0.length,
      WJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      WK: x0 => x0.nextSibling,
      WL: x0 => x0.currentTime,
      WM: (x0,x1) => x0.call(x1),
      WN: x0 => x0.baseURI,
      WO: x0 => x0.lastModified,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: () => new TextDecoder("utf-8", {fatal: true}),
      XE: x0 => x0.preventDefault(),
      XF: x0 => x0.parentElement,
      XG: x0 => x0.value,
      XH: x0 => x0.first(),
      XI: x0 => x0.numberOfChannels,
      XJ: (x0,x1) => x0.getContext(x1),
      XK: (x0,x1) => x0.debug(x1),
      XL: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      XM: () => globalThis.RecorderModule._flutter_recorder_deinit(),
      XN: x0 => x0.hostElement,
      XO: x0 => x0.size,
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: false}),
      YE: x0 => x0.parent,
      YF: x0 => x0.innerHeight,
      YG: x0 => x0.selectionDirection,
      YH: x0 => x0.next(),
      YI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      YJ: (x0,x1) => { x0.height = x1 },
      YK: x0 => x0.src,
      YL: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      YM: () => globalThis.self.RecorderModule,
      YN: x0 => x0.location,
      YO: x0 => x0.name,
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (a, i, v) => a[i] = v,
      ZE: x0 => x0.timeStamp,
      ZF: x0 => x0.innerWidth,
      ZG: x0 => x0.selectionStart,
      ZH: x0 => x0.current(),
      ZI: (a, s, e) => a.slice(s, e),
      ZJ: (x0,x1) => { x0.width = x1 },
      ZK: x0 => x0.decode(),
      ZL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZM: () => globalThis.RecorderModule._flutter_recorder_stop(),
      ZN: (x0,x1) => x0.getModifierState(x1),
      ZO: x0 => x0.type,
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: (x0,x1) => x0.hasAttribute(x1),
      aF: x0 => x0.height,
      aG: x0 => x0.selectionEnd,
      aH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      aI: (x0,x1,x2,x3,x4) => globalThis.Module_soloud._loadMem(x0,x1,x2,x3,x4),
      aJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      aK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      aL: (x0,x1) => { x0.border = x1 },
      aM: () => globalThis.RecorderModule._flutter_recorder_stopStreamingData(),
      aN: x0 => x0.metaKey,
      aO: (x0,x1) => x0.item(x1),
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: x0 => x0.type,
      bF: x0 => x0.width,
      bG: (x0,x1) => { x0.name = x1 },
      bH: x0 => x0.v8BreakIterator,
      bI: (x0,x1,x2,x3) => globalThis.Module_soloud._addFilter(x0,x1,x2,x3),
      bJ: x0 => x0.height,
      bK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bL: (x0,x1) => { x0.height = x1 },
      bM: () => globalThis.RecorderModule._flutter_recorder_isInited(),
      bN: x0 => x0.altKey,
      bO: x0 => x0.length,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: (x0,x1) => x0.getModifierState(x1),
      cF: x0 => x0.clientHeight,
      cG: (x0,x1) => { x0.placeholder = x1 },
      cH: () => globalThis.Intl,
      cI: x0 => globalThis.Module_soloud._setMaxActiveVoiceCount(x0),
      cJ: x0 => x0.width,
      cK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      cL: (x0,x1) => { x0.width = x1 },
      cM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cN: x0 => x0.ctrlKey,
      cO: x0 => x0.files,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (s) => +s,
      dE: x0 => x0.buttons,
      dF: x0 => x0.clientWidth,
      dG: (x0,x1) => { x0.autocomplete = x1 },
      dH: (x0,x1) => x0.segment(x1),
      dI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      dJ: x0 => x0.rasterEndMilliseconds,
      dK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dL: x0 => x0.style,
      dM: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      dN: x0 => x0.isComposing,
      dO: (x0,x1) => { x0.multiple = x1 },
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.ctrlKey,
      eF: x0 => x0.isConnected,
      eG: (x0,x1) => { x0.type = x1 },
      eH: x0 => x0.index,
      eI: (o, p, v) => o[p] = v,
      eJ: x0 => x0.rasterStartMilliseconds,
      eK: x0 => x0.send(),
      eL: (x0,x1) => { x0.muted = x1 },
      eM: (o,s,v) => o[s] = v,
      eN: x0 => x0.code,
      eO: (x0,x1) => { x0.accept = x1 },
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => s.trim(),
      fE: x0 => x0.getBoundingClientRect(),
      fF: x0 => x0.head,
      fG: (x0,x1) => { x0.name = x1 },
      fH: x0 => x0.next(),
      fI: () => globalThis.globalThis,
      fJ: x0 => x0.imageBitmaps,
      fK: x0 => x0.status,
      fL: (x0,x1) => { x0.controls = x1 },
      fM: () => Symbol("jsBoxedDartObjectProperty"),
      fN: x0 => x0.repeat,
      fO: (x0,x1) => { x0.type = x1 },
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.y,
      gF: (x0,x1) => { x0.content = x1 },
      gG: (x0,x1) => { x0.placeholder = x1 },
      gH: x0 => x0.value,
      gI: () => globalThis.Module_soloud.HEAPF32,
      gJ: x0 => x0.canvasKitMaximumSurfaces,
      gK: x0 => x0.response,
      gL: x0 => x0.exitFullscreen(),
      gM: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      gN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gO: (x0,x1) => x0.querySelector(x1),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.x,
      hF: (x0,x1) => { x0.name = x1 },
      hG: (x0,x1) => { x0.scrollTop = x1 },
      hH: x0 => x0.done,
      hI: () => globalThis.Module_soloud._createWorkerInWasm(),
      hJ: (a, i) => a.splice(i, 1),
      hK: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      hL: x0 => x0.requestFullscreen(),
      hM: (o, t) => typeof o === t,
      hN: x0 => globalThis.Wakelock.toggle(x0),
      hO: x0 => x0.extraAssets,
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.top,
      iF: (x0,x1) => x0.removeChild(x1),
      iG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      iH: (o, m, a) => o[m].apply(o, a),
      iI: x0 => globalThis.Module_soloud._setMixerOutputCallback(x0),
      iJ: a => a.pop(),
      iK: (x0,x1) => { x0.responseType = x1 },
      iL: x0 => x0.documentElement,
      iM: x0 => globalThis.RecorderModule._flutter_recorder_startStreamingData(x0),
      iN: (x0,x1) => x0.appendChild(x1),
      iO: x0 => x0.fontManifest,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.left,
      jF: x0 => x0.firstChild,
      jG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      jH: x0 => x0.iterator,
      jI: x0 => globalThis.Module_soloud._advanceMixerCaptureReadPosition(x0),
      jJ: (o, p) => p in o,
      jK: () => new XMLHttpRequest(),
      jL: (x0,x1) => { x0.currentTime = x1 },
      jM: () => globalThis.RecorderModule._flutter_recorder_start(),
      jN: x0 => x0.id,
      jO: x0 => x0.assetManifest,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.scrollTop,
      kF: x0 => x0.viewConstraints,
      kG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      kH: () => globalThis.Symbol,
      kI: (x0,x1,x2) => globalThis.Module_soloud._takeMixerOutputPacket(x0,x1,x2),
      kJ: x0 => x0.groups,
      kK: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      kL: (x0,x1) => { x0.volume = x1 },
      kM: () => globalThis.RecorderModule._flutter_recorder_createWorkerInWasm(),
      kN: (x0,x1) => { x0.id = x1 },
      kO: x0 => x0.buildConfig,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.offsetTop,
      lF: x0 => x0.hostElement,
      lG: x0 => x0.keyCode,
      lH: (x0,x1) => new Intl.Segmenter(x0,x1),
      lI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lJ: x0 => x0.close(),
      lK: x0 => x0.load(),
      lL: x0 => x0.muted,
      lM: (x0,x1) => globalThis.RecorderModule._flutter_recorder_setDartEventCallback(x0,x1),
      lN: (x0,x1) => x0.querySelector(x1),
      lO: x0 => x0.length,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.scrollLeft,
      mF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mG: (x0,x1) => x0.scrollIntoView(x1),
      mH: x0 => x0.Segmenter,
      mI: (x0,x1) => { x0.onmessage = x1 },
      mJ: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      mK: x0 => x0.remove(),
      mL: x0 => x0.paused,
      mM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mN: (x0,x1) => x0.canShare(x1),
      mO: x0 => x0.getReader(),
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: (a, l) => a.length = l,
      nE: x0 => x0.offsetLeft,
      nF: x0 => ({runApp: x0}),
      nG: x0 => x0.multiViewEnabled,
      nH: x0 => x0.buffer,
      nI: x0 => x0.data,
      nJ: (x0,x1) => x0.createImageBitmap(x1),
      nK: (o, p) => delete o[p],
      nL: (x0,x1,x2) => x0.register(x1,x2),
      nM: () => globalThis.RecorderModule.wasmWorker,
      nN: (x0,x1) => x0.share(x1),
      nO: x0 => x0.value,
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: x0 => x0.disconnect(),
      oE: x0 => x0.offsetParent,
      oF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      oG: (x0,x1) => x0.replaceWith(x1),
      oH: x0 => x0.wasmMemory,
      oI: x0 => x0.cancel(),
      oJ: x0 => new Blob(x0),
      oK: (x0,x1) => { x0.src = x1 },
      oL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oM: () => globalThis.self.flutter_recorder_ready,
      oN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      oO: x0 => x0.done,
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: x0 => new Intl.Locale(x0),
      pE: x0 => x0.offsetY,
      pF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      pG: (x0,x1) => { x0.className = x1 },
      pH: () => globalThis.window._flutter_skwasmInstance,
      pI: x0 => x0.name,
      pJ: x0 => x0.close(),
      pK: x0 => x0.pause(),
      pL: x0 => new FinalizationRegistry(x0),
      pM: (x0,x1,x2,x3,x4,x5) => globalThis.RecorderModule._flutter_recorder_init(x0,x1,x2,x3,x4,x5),
      pN: x0 => x0.click(),
      pO: x0 => x0.read(),
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.region,
      qE: x0 => x0.offsetX,
      qF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      qG: (x0,x1) => { x0.tabIndex = x1 },
      qH: () => new TextDecoder(),
      qI: () => globalThis.Module_soloud.wasmWorker,
      qJ: x0 => x0.naturalHeight,
      qK: (x0,x1,x2) => x0.setAttribute(x1,x2),
      qL: () => globalThis.FinalizationRegistry,
      qM: (x0,x1,x2,x3,x4) => globalThis.RecorderModule.ccall(x0,x1,x2,x3,x4),
      qN: (o, a) => o + a,
      qO: x0 => x0.body,
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.script,
      rE: (o, p, r) => o.replace(p, () => r),
      rF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      rG: (x0,x1) => { x0.action = x1 },
      rH: (map, o, v) => map.set(o, v),
      rI: () => globalThis.Module_soloud._getVisualizationEnabled(),
      rJ: x0 => x0.naturalWidth,
      rK: (x0,x1) => x0.append(x1),
      rL: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      rM: () => globalThis.self.flutter_recorder_has_asyncify,
      rN: x0 => x0.children,
      rO: x0 => x0.assetBase,
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.language,
      sE: (o, p, r) => o.replaceAll(p, () => r),
      sF: x0 => x0.history,
      sG: (x0,x1) => { x0.method = x1 },
      sH: (map, o) => map.get(o),
      sI: () => globalThis.Module_soloud._getEngineGeneration(),
      sJ: (x0,x1) => { x0.src = x1 },
      sK: (x0,x1) => x0.append(x1),
      sL: x0 => x0.abort(),
      sM: x0 => globalThis.URL.createObjectURL(x0),
      sN: x0 => x0.body,
      sO: x0 => x0.loader,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: x0 => x0.languages,
      tE: x0 => x0.deltaMode,
      tF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      tG: (x0,x1) => { x0.noValidate = x1 },
      tH: () => new WeakMap(),
      tI: (x0,x1,x2,x3,x4) => globalThis.Module_soloud._initEngine(x0,x1,x2,x3,x4),
      tJ: x0 => x0.displayHeight,
      tK: (x0,x1) => x0.createElement(x1),
      tL: () => new AbortController(),
      tM: x0 => ({type: x0}),
      tN: (x0,x1) => { x0.download = x1 },
      tO: () => globalThis._flutter,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: (x0,x1) => x0.observe(x1),
      uE: x0 => x0.deltaY,
      uF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      uG: x0 => x0.click(),
      uH: x0 => x0.debugSkipFontRetryDelay,
      uI: x0 => globalThis.Module_soloud._changeDevice(x0),
      uJ: x0 => x0.displayWidth,
      uK: x0 => x0.head,
      uL: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      uM: (x0,x1) => new Blob(x0,x1),
      uN: (x0,x1) => { x0.display = x1 },
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vE: x0 => x0.deltaX,
      vF: o => Object.keys(o),
      vG: (x0,x1) => x0.getElementsByClassName(x1),
      vH: (x0,x1,x2) => x0.set(x1,x2),
      vI: (x0,x1,x2,x3,x4) => globalThis.Module_soloud.ccall(x0,x1,x2,x3,x4),
      vJ: x0 => x0.duration,
      vK: () => globalThis.document,
      vL: (x0,x1) => globalThis.fetch(x0,x1),
      vM: () => new FileReader(),
      vN: (x0,x1) => { x0.href = x1 },
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: x0 => new ResizeObserver(x0),
      wE: x0 => x0.wheelDeltaY,
      wF: x0 => x0.state,
      wG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      wH: x0 => x0.fontFallbackBaseUrl,
      wI: () => globalThis.self.flutter_soloud_has_asyncify,
      wJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      wK: (x0,x1) => { x0.src = x1 },
      wL: (x0,x1) => x0.get(x1),
      wM: (x0,x1) => x0.readAsArrayBuffer(x1),
      wN: x0 => ({files: x0}),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: (x0,x1) => x0.getPropertyValue(x1),
      xE: x0 => x0.wheelDeltaX,
      xF: x0 => x0.state,
      xG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      xH: (handle) => clearInterval(handle),
      xI: () => globalThis.self.flutter_soloud_ready,
      xJ: (x0,x1) => x0.decode(x1),
      xK: (x0,x1) => { x0.type = x1 },
      xL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      xM: x0 => x0.result,
      xN: () => ({}),
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: x0 => globalThis.parseFloat(x0),
      yE: x0 => x0.bottom,
      yF: (x0,x1) => x0.go(x1),
      yG: (x0,x1) => x0.dispatchEvent(x1),
      yH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      yI: x0 => globalThis.BigInt(x0),
      yJ: x0 => x0.image,
      yK: (x0,x1) => { x0.charset = x1 },
      yL: (x0,x1) => x0.forEach(x1),
      yM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yN: (x0,x1,x2) => new File(x0,x1,x2),
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: (x0,x1) => x0.getComputedStyle(x1),
      zE: x0 => x0.right,
      zF: x0 => x0.hash,
      zG: (x0,x1) => x0.createEvent(x1),
      zH: () => Date.now(),
      zI: x0 => globalThis.Module_soloud._prepareEngineInit(x0),
      zJ: x0 => x0.close(),
      zK: (x0,x1) => { x0.async = x1 },
      zL: x0 => x0.statusText,
      zM: () => new XMLHttpRequest(),
      zN: (x0,x1) => { x0.type = x1 },

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
