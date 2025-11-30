/**
 * Device Fingerprinting Library
 * Generates a unique identifier based on browser and device characteristics
 */

class DeviceFingerprint {
  constructor() {
    this.components = {};
  }

  /**
   * Generate complete fingerprint
   */
  async generate() {
    await this.collectComponents();
    return this.hashComponents();
  }

  /**
   * Collect all fingerprint components
   */
  async collectComponents() {
    this.components = {
      userAgent: navigator.userAgent,
      language: navigator.language,
      languages: navigator.languages?.join(",") || "",
      colorDepth: screen.colorDepth,
      deviceMemory: navigator.deviceMemory || "unknown",
      hardwareConcurrency: navigator.hardwareConcurrency || "unknown",
      screenResolution: `${screen.width}x${screen.height}`,
      availableScreenResolution: `${screen.availWidth}x${screen.availHeight}`,
      timezoneOffset: new Date().getTimezoneOffset(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      sessionStorage: this.hasSessionStorage(),
      localStorage: this.hasLocalStorage(),
      indexedDB: this.hasIndexedDB(),
      platform: navigator.platform,
      plugins: this.getPlugins(),
      canvas: await this.getCanvasFingerprint(),
      webgl: await this.getWebGLFingerprint(),
      fonts: await this.getFonts(),
      audio: await this.getAudioFingerprint(),
      touchSupport: this.getTouchSupport(),
    };
  }

  /**
   * Check storage availability
   */
  hasSessionStorage() {
    try {
      return !!window.sessionStorage;
    } catch (e) {
      return false;
    }
  }

  hasLocalStorage() {
    try {
      return !!window.localStorage;
    } catch (e) {
      return false;
    }
  }

  hasIndexedDB() {
    try {
      return !!window.indexedDB;
    } catch (e) {
      return false;
    }
  }

  /**
   * Get installed plugins
   */
  getPlugins() {
    if (!navigator.plugins) return "not available";

    const plugins = [];
    for (let i = 0; i < navigator.plugins.length; i++) {
      plugins.push(navigator.plugins[i].name);
    }
    return plugins.sort().join(",");
  }

  /**
   * Generate canvas fingerprint
   */
  getCanvasFingerprint() {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const text = "MemoryGame@2024!";

        ctx.textBaseline = "top";
        ctx.font = "14px Arial";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#f60";
        ctx.fillRect(125, 1, 62, 20);
        ctx.fillStyle = "#069";
        ctx.fillText(text, 2, 15);
        ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
        ctx.fillText(text, 4, 17);

        resolve(canvas.toDataURL());
      } catch (e) {
        resolve("not available");
      }
    });
  }

  /**
   * Generate WebGL fingerprint
   */
  getWebGLFingerprint() {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement("canvas");
        const gl =
          canvas.getContext("webgl") || canvas.getContext("experimental-webgl");

        if (!gl) {
          resolve("not available");
          return;
        }

        const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
        const vendor = debugInfo
          ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
          : "unknown";
        const renderer = debugInfo
          ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
          : "unknown";

        resolve(`${vendor}~${renderer}`);
      } catch (e) {
        resolve("not available");
      }
    });
  }

  /**
   * Detect available fonts
   */
  async getFonts() {
    const baseFonts = ["monospace", "sans-serif", "serif"];
    const testFonts = [
      "Arial",
      "Verdana",
      "Times New Roman",
      "Courier New",
      "Georgia",
      "Palatino",
      "Garamond",
      "Bookman",
      "Comic Sans MS",
      "Trebuchet MS",
      "Impact",
      "Lucida Console",
    ];

    const testString = "mmmmmmmmmmlli";
    const testSize = "72px";
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const baselines = {};
    for (const baseFont of baseFonts) {
      ctx.font = `${testSize} ${baseFont}`;
      baselines[baseFont] = ctx.measureText(testString).width;
    }

    const detected = [];
    for (const font of testFonts) {
      let detected_font = false;
      for (const baseFont of baseFonts) {
        ctx.font = `${testSize} '${font}', ${baseFont}`;
        const width = ctx.measureText(testString).width;
        if (width !== baselines[baseFont]) {
          detected_font = true;
          break;
        }
      }
      if (detected_font) {
        detected.push(font);
      }
    }

    return detected.join(",");
  }

  /**
   * Generate audio fingerprint
   */
  getAudioFingerprint() {
    return new Promise((resolve) => {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
          resolve("not available");
          return;
        }

        const context = new AudioContext();
        const oscillator = context.createOscillator();
        const analyser = context.createAnalyser();
        const gainNode = context.createGain();
        const scriptProcessor = context.createScriptProcessor(4096, 1, 1);

        gainNode.gain.value = 0;
        oscillator.connect(analyser);
        analyser.connect(scriptProcessor);
        scriptProcessor.connect(gainNode);
        gainNode.connect(context.destination);

        scriptProcessor.onaudioprocess = function (event) {
          const output = event.outputBuffer.getChannelData(0);
          const hash = output
            .slice(0, 30)
            .reduce((acc, val) => acc + Math.abs(val), 0);
          oscillator.disconnect();
          scriptProcessor.disconnect();
          gainNode.disconnect();
          resolve(hash.toString());
        };

        oscillator.start(0);

        setTimeout(() => {
          resolve("timeout");
        }, 100);
      } catch (e) {
        resolve("not available");
      }
    });
  }

  /**
   * Get touch support info
   */
  getTouchSupport() {
    const maxTouchPoints = navigator.maxTouchPoints || 0;
    const touchEvent = "ontouchstart" in window;
    const touchPoints = navigator.msMaxTouchPoints || 0;
    return `${maxTouchPoints},${touchEvent},${touchPoints}`;
  }

  /**
   * Hash all components into a single fingerprint
   */
  async hashComponents() {
    const componentString = JSON.stringify(this.components);
    const msgBuffer = new TextEncoder().encode(componentString);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hashHex;
  }
}

// Export for use
window.DeviceFingerprint = DeviceFingerprint;
