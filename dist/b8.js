/*!
 * b8.js - A Retro Game Library. v0.1.0
 *
 * ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
 * ░░░░       ░░        ░        ░       ░░░     ░░░░░        ░░      ░░░░░
 * ▒▒▒▒  ▒▒▒▒  ▒  ▒▒▒▒▒▒▒  ▒▒▒▒▒▒▒  ▒▒▒▒  ▒  ▒▒▒  ▒▒▒▒▒▒▒▒▒▒  ▒  ▒▒▒▒▒▒▒▒▒▒
 * ▓▓▓▓       ▓▓      ▓▓▓      ▓▓▓       ▓▓▓     ▓▓▓▓▓▓▓▓▓▓▓  ▓▓      ▓▓▓▓▓
 * ████  ████  █  ███████  ███████  ███████  ███  ████  ████  ███████  ████
 * ████       ██        █        █  ████████     ██  ██      ███      █████
 * ████████████████████████████████████████████████████████████████████████
 *
 * b8.js is a retro game library designed to bring
 * the charm and simplicity of classic games to modern
 * web development. A fork of qx82, b8.js retains
 * the original's elegance while enhancing its features
 * for today's developers.
 *
 * ---
 *
 * Website: https://beepmini.com
 * Github: https://github.com/BinaryMoon/beepmini
 * BlueSky: https://bsky.app/profile/binarymoon.bsky.social
 *
 * ---
 *
 * MIT License
 *
 * Copyright (c) 2024 - 2025 BinaryMoon
 *
 * Permission is hereby granted, free of charge, to any
 * person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the
 * Software without restriction, including without limitation
 * the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall
 * be included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
 * IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
 * CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
 * TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
 * SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
const b8 = {};
(function(b82) {
  b82.CONFIG = {
    // Enable debug?
    DEBUG: true,
    // The name of the project.
    NAME: "b8 Project",
    // The version of the project.
    VERSION: "1.0.0-dev",
    // Canvas settings
    CANVAS_SETTINGS: {
      // The ID to assign to the b8 canvas.
      CANVAS_ID: "b8-canvas",
      // If set, these CSS classes will be added to the b8 canvas.
      // This is an array of strings, each of which is a class name (without the "."),
      // for example: [ "foo", "bar", "qux" ]
      CANVAS_CLASSES: [],
      // If null then the canvas will be appended to the body.
      // If this is not null, then this is the element under which to create the rendering canvas.
      // This can be the ID of an HTML element, or an HTMLElement reference.
      CONTAINER: null
    },
    // Sound effects settings
    SFX: {
      // Key presses whilst using an input dialog.
      TYPING: "ui/click/003",
      MENU_UP: "tone/beep/002",
      MENU_DOWN: "tone/beep/001",
      MENU_SELECT: "tone/beep/003"
    },
    // The font files.
    // The font files must be PNG files, with the characters in a grid.
    FONT_DEFAULT: "../assets/font-default-thin.png",
    FONT_TILES: "../assets/font-tiles.png",
    FONT_ACTORS: "../assets/font-actors.png",
    FONT_VFX: "../assets/font-vfx.png",
    // The characters in the text font file.
    // These are for the default font(s). If you use a different list you
    // will need to upate the font file to match.
    CHRS: `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789*+=-<>_#&@%^~$\xA3\u20AC\xA5\xA2!?:;'"/\\()[]{}.,\xA9\xAE\u2122\u2022\u2026| `,
    // Size of each character tile in pixels.
    // Font image width should be:
    // charsPerRow * CHR_WIDTH
    CHR_WIDTH: 12,
    CHR_HEIGHT: 12,
    // Screen width and height in characters.
    SCREEN_ROWS: 25,
    SCREEN_COLS: 20,
    // EXPERIMENTAL
    // This is an experimental feature and is subject to change at any time.
    // The number of colors to use.
    // 1 = each tile is 2 colors (foreground and background).
    // 2 = each tile could be multiple colours. A background colour, and
    // shades of a foreground colour based upon the greyscale colours used
    // in the tiles.
    // Make sure to change the tiles image as well if you change this.
    SCREEN_COLORS: 1,
    // Disable to turn off CRT effect.
    CRT_ENABLE: true,
    // Enable/ Disable vignette effect.
    // This is a boolean value.
    CRT_VIGNETTE: true,
    // Color palette.
    // Colors count from 0.
    // The first color is the background color.
    // This can be as many colors as you want, but each color requires us to
    // store a scaled copy of the characters image in memory, so more colors
    // = more memory.
    // You can redefine the colors at runtime with b8.redefineColors([]).
    // Games on beepmini.com all use the default palette.
    COLORS: [
      "#0A0C1F",
      // 0. Very dark blue - almost black. The darkest colour.
      "#263264",
      // 1. Dark blue
      "#A0ABB6",
      // 2. Mid grey
      "#B2EFEB",
      // 3. Light blue
      "#3FB0F1",
      // 4. Mid blue
      "#3548A3",
      // 5. Blue
      "#420241",
      // 6. Dark red/ purple
      "#6A3E49",
      // 7. Brown
      "#C22D44",
      // 8. Red
      "#E08355",
      // 9. Orange
      "#FFC763",
      // 10. Yellow
      "#A7D171",
      // 11. Light green
      "#30AB62",
      // 12. Green
      "#1E7F82",
      // 13. Dark Green
      "#FF76D7",
      // 14. Pink
      "#F4F4F4"
      // 15. White
    ],
    // The passkey for the game.
    // This is used when generating passcodes for levels.
    // It should be unique for each game so that passcodes are different for each game.
    // You can generate a passcode for a level with b8.Passcode.getCode( levelId ).
    // The passcode will be a 4-character code.
    PASSKEY: "b8IsAwesome",
    // If this is not null, then we will display a virtual joystick if the user
    // is on a mobile device.
    TOUCH_VJOY: true,
    // Cursor config:
    CURSOR: {
      // Blink interval in milliseconds.
      BLINK_INTERVAL: 400
    },
    // If set, then special escape sequences can be used when printing (to set colors, etc).
    // These are the sequences that starts and end an escape sequence. See the documentation for
    // b8.print() for more info on escape sequences.
    // If you don't want this, comment out these line, or set them to null.
    PRINT_ESCAPE_START: "{{",
    PRINT_ESCAPE_END: "}}",
    // The first character to use for the border in printBox & menus.
    // The number is the index of the top left corner of a border pattern in the font file.
    // The method will use the 4 corners, and the top horizontal and left vertical sides.
    BORDER_CHAR: 54
  };
})(b8);
(function(b82) {
  b82.init = function(callback, options = {}) {
    b82.Utilities.checkFunction("callback", callback);
    b82.Utilities.checkObject("options", options);
    if (options !== null) {
      b82.CONFIG = b82.Utilities.deepMerge(b82.CONFIG, options);
    }
    return b82.Core.init(callback);
  };
  b82.frame = function(renderHandler = null, updateHandler = null, fps = 30) {
    b82.Core.preflight("b8.frame");
    if (renderHandler !== null) {
      b82.Utilities.checkFunction("render handler", renderHandler);
    }
    if (updateHandler !== null) {
      b82.Utilities.checkFunction("update handler", updateHandler);
    }
    b82.Utilities.checkNumber("fps", fps);
    return b82.Core.setFrameHandlers(renderHandler, updateHandler, fps);
  };
  b82.render = function() {
    b82.Core.preflight("b8.render");
    return b82.Renderer.render();
  };
  b82.color = function(fg, bg = void 0) {
    b82.Core.preflight("b8.color");
    b82.Utilities.checkNumber("fg", fg);
    if (bg !== void 0) {
      b82.Utilities.checkNumber("bg", bg);
    }
    b82.Core.setColor(fg, bg);
  };
  b82.getFgColor = function() {
    b82.Core.preflight("getFgColor");
    return b82.Core.drawState.fgColor;
  };
  b82.getBgColor = function() {
    b82.Core.preflight("b8.getBgColor");
    return b82.Core.drawState.bgColor;
  };
  b82.withViewport = function(widthCols, heightRows, draw, options = {}) {
    b82.Core.preflight("b8.withViewport");
    b82.Utilities.checkNumber("widthCols", widthCols, 0);
    b82.Utilities.checkNumber("heightRows", heightRows, 0);
    b82.Utilities.checkObject("options", options);
    return b82.Core.withViewport(
      b82.Core.drawState.cursorCol * b82.CONFIG.CHR_WIDTH,
      b82.Core.drawState.cursorRow * b82.CONFIG.CHR_HEIGHT,
      widthCols * b82.CONFIG.CHR_WIDTH,
      heightRows * b82.CONFIG.CHR_HEIGHT,
      draw,
      options.offsetX === void 0 ? 0 : options.offsetX,
      options.offsetY === void 0 ? 0 : options.offsetY
    );
  };
  b82.cls = function(bg = void 0) {
    b82.Core.preflight("b8.Core.cls");
    if (bg !== void 0) {
      b82.Utilities.checkNumber("bg", bg);
      b82.Core.cls(bg);
      return;
    }
    b82.Core.cls();
  };
  b82.locate = function(col, row) {
    b82.Core.preflight("b8.locate");
    b82.Utilities.checkNumber("col", col);
    if (row !== void 0) {
      b82.Utilities.checkNumber("row", row);
    }
    b82.Core.setCursorLocation(col, row);
  };
  b82.col = function() {
    b82.Core.preflight("col");
    return b82.Core.drawState.cursorCol;
  };
  b82.row = function() {
    b82.Core.preflight("row");
    return b82.Core.drawState.cursorRow;
  };
  b82.cursor = function(visible) {
    b82.Core.preflight("cursor");
    b82.Utilities.checkBoolean("visible", visible);
    b82.CursorRenderer.setCursorVisible(visible);
  };
  b82.print = function(text, maxWidth = -1, fontName = null) {
    b82.Core.preflight("b8.text");
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("maxWidth", maxWidth);
    let font = fontName;
    if (null !== font) {
      b82.Utilities.checkString("fontName", fontName);
      font = b82.TextRenderer.getFontByName(fontName);
    }
    b82.TextRenderer.print(text, font, maxWidth);
  };
  b82.printCentered = function(text, width = b82.CONFIG.SCREEN_COLS, fontName = null) {
    b82.Core.preflight("b8.printCentered");
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("width", width);
    let font = fontName;
    if (null !== font) {
      b82.Utilities.checkString("fontName", fontName);
      font = b82.TextRenderer.getFontByName(fontName);
    }
    b82.TextRenderer.printCentered(text, width, font);
  };
  b82.printRight = function(text, width = b82.CONFIG.SCREEN_COLS, fontName = null) {
    b82.Core.preflight("b8.printRight");
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("width", width);
    let font = fontName;
    if (null !== font) {
      b82.Utilities.checkString("fontName", fontName);
      font = b82.TextRenderer.getFontByName(fontName);
    }
    b82.TextRenderer.printRight(text, width, font);
  };
  b82.drawText = function(x, y, text, fontName = null) {
    b82.Core.preflight("b8.drawText");
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkString("text", text);
    if (fontName) {
      b82.Utilities.checkString("fontName", fontName);
    }
    b82.TextRenderer.drawText(x, y, text, fontName);
  };
  b82.measure = function(text) {
    b82.Core.preflight("measure");
    b82.Utilities.checkString("text", text);
    return b82.TextRenderer.measure(text);
  };
  b82.printChar = function(charCode, numTimes = 1, fontName = null) {
    b82.Core.preflight("b8.printChar");
    charCode = b82.convChar(charCode);
    b82.Utilities.checkInt("charCode", charCode);
    b82.Utilities.checkInt("numTimes", numTimes);
    if (numTimes < 0) {
      b82.Utilities.fatal("[b8.printChar] numTimes must be a positive integer");
    }
    if (0 === numTimes) {
      return;
    }
    let font = fontName;
    if (null !== font) {
      b82.Utilities.checkString("fontName", fontName);
      font = b82.TextRenderer.getFontByName(fontName);
    }
    b82.TextRenderer.printChar(charCode, numTimes, font);
  };
  b82.printRect = function(widthCols, heightRows, charCode = 8) {
    b82.Core.preflight("b8.printRect");
    charCode = b82.convChar(charCode);
    b82.Utilities.checkNumber("widthCols", widthCols);
    b82.Utilities.checkNumber("heightRows", heightRows);
    b82.Utilities.checkNumber("charCode", charCode);
    b82.TextRenderer.printRect(widthCols, heightRows, charCode);
  };
  b82.printBox = function(widthCols, heightRows, fill = true, borderChar = b82.CONFIG.BORDER_CHAR) {
    b82.Core.preflight("b8.printBox");
    borderChar = b82.convChar(borderChar);
    b82.Utilities.checkNumber("widthCols", widthCols);
    b82.Utilities.checkNumber("heightRows", heightRows);
    b82.Utilities.checkBoolean("fill", fill);
    b82.TextRenderer.printBox(widthCols, heightRows, fill, borderChar);
  };
  b82.drawImage = function(x, y, image) {
    b82.Utilities.checkInstanceOf("image", image, HTMLImageElement);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Core.drawImage(image, x, y);
  };
  b82.drawImageRect = function(x, y, image, srcX, srcY, width, height) {
    b82.Utilities.checkInstanceOf("image", image, HTMLImageElement);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("srcX", srcX);
    b82.Utilities.checkNumber("srcY", srcY);
    b82.Utilities.checkNumber("width", width);
    b82.Utilities.checkNumber("height", height);
    b82.Core.drawImage(image, x, y, srcX, srcY, width, height);
  };
  b82.drawRect = function(x, y, width, height, lineWidth = 1) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("width", width);
    b82.Utilities.checkNumber("height", height);
    b82.Utilities.checkNumber("lineWidth", lineWidth);
    b82.Core.drawRect(x, y, width, height, lineWidth);
  };
  b82.fillRect = function(x, y, width, height) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("width", width);
    b82.Utilities.checkNumber("height", height);
    b82.Core.fillRect(x, y, width, height);
  };
  b82.playSound = function(sfx, volume = 1, loop = false) {
    b82.Utilities.checkInstanceOf("sfx", sfx, HTMLAudioElement);
    sfx.currentTime = 0;
    sfx.volume = volume;
    sfx.loop = loop;
    sfx.play();
  };
  b82.spr = function(ch, x, y, degrees = 0) {
    ch = b82.convChar(ch);
    b82.Utilities.checkNumber("ch", ch);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("degrees", degrees);
    b82.TextRenderer.sprRotated(ch, x, y, degrees);
  };
  b82.drawActor = function(ch, animation, offsetCol = 0, offsetRow = 0) {
    ch = b82.convChar(ch);
    b82.Utilities.checkInt("ch", ch);
    b82.Utilities.checkString("animation", animation);
    b82.Actors.draw(ch, animation, offsetCol, offsetRow);
  };
  b82.sprActor = function(ch, animation, x, y, startTime = null) {
    ch = b82.convChar(ch);
    b82.Utilities.checkInt("ch", ch);
    b82.Utilities.checkString("animation", animation);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    if (startTime !== null) b82.Utilities.checkNumber("startTime", startTime);
    return b82.Actors.spr(ch, animation, x, y, startTime);
  };
  b82.key = function(keyName) {
    b82.Core.preflight("b8.key");
    b82.Utilities.checkString("keyName", keyName);
    return b82.Input.keyHeld(keyName);
  };
  b82.keyp = function(keyName) {
    b82.Core.preflight("b8.keyp");
    b82.Utilities.checkString("keyName", keyName);
    return b82.Input.keyJustPressed(keyName);
  };
  b82.playSong = function(song) {
    b82.Utilities.checkString("song", song);
    b82.Sound.playSong(song);
  };
  b82.playSfx = function(sfx) {
    b82.Utilities.checkString("sfx", sfx);
    b82.Sfx.play(sfx);
  };
  b82.redefineColors = function(colors) {
    b82.Core.preflight("b8.redefineColors");
    b82.Utilities.checkArray("colors", colors);
    b82.Core.defineColors(colors);
  };
  b82.setFont = function(fontName) {
    b82.Core.preflight("b8.setFont");
    fontName = fontName || "default-thin";
    b82.Utilities.checkString("fontName", fontName);
    b82.TextRenderer.setFont(fontName);
  };
  b82.getFont = function() {
    b82.Core.preflight("b8.getFont");
    b82.TextRenderer.getFont();
  };
  b82.getFontByName = function(fontName) {
    b82.Utilities.checkString("fontName", fontName);
    return b82.TextRenderer.getFontByName(fontName);
  };
  b82.setTileFont = function(fontName) {
    b82.Core.preflight("b8.setTileFont");
    fontName = fontName || "tiles";
    b82.Utilities.checkString("fontName", fontName);
    b82.TextRenderer.setTileFont(fontName);
  };
  b82.convChar = function(charCode) {
    if (typeof charCode === "string" && charCode.length > 0) {
      return charCode.charCodeAt(0);
    }
    return charCode;
  };
  b82.stopSound = function(sfx) {
    b82.Utilities.checkInstanceOf("sfx", sfx, HTMLAudioElement);
    sfx.currentTime = 0;
    sfx.pause();
  };
  b82.getContext = function() {
    return b82.Core.getContext();
  };
  b82.saveScreen = function() {
    return b82.Core.saveScreen();
  };
  b82.screenShake = function(duration = 0.5) {
    b82.Utilities.checkNumber("duration", duration);
    return b82.Renderer.shakeScreen(duration);
  };
  b82.restoreScreen = function(screenData) {
    return b82.Core.restoreScreen(screenData);
  };
  b82.wrapText = function(text, maxWidth) {
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("maxWidth", maxWidth);
    return b82.TextRenderer.wrapText(text, maxWidth);
  };
  b82.speak = function(text, options = {}) {
    if (!window.speechSynthesis) return;
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkObject("options", options);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = options.pitch ?? 1;
    utterance.rate = options.rate ?? 1;
    utterance.volume = options.volume ?? 1;
    speechSynthesis.speak(utterance);
  };
  b82.reset = function() {
    b82.Core.resetAll();
  };
})(b8);
(function(b82) {
  b82._asyncActive = false;
  b82.Async = b82.Async || {};
  b82.Async = new Proxy(
    b82.Async,
    {
      get(target, prop, receiver) {
        const orig = Reflect.get(target, prop, receiver);
        if (typeof orig === "function") {
          return async function(...args) {
            let doWrap = !b82._asyncActive;
            if (doWrap) {
              b82._asyncActive = true;
              b82.Scene.pause();
            }
            try {
              b82.Core.preflight(`b8.Async.${prop}`);
              const result = await orig.apply(this, args);
              return result;
            } finally {
              if (doWrap) {
                b82.Scene.resume();
                b82._asyncActive = false;
              }
            }
          };
        }
        return orig;
      }
    }
  );
  b82.Async.key = async function() {
    return await b82.Input.readKeyAsync();
  };
  b82.Async.pointer = async function() {
    return await b82.Input.readPointerAsync();
  };
  b82.Async.readLine = async function(prompt2 = "Enter text:", initString = "", maxLen = -1, maxWidth = -1) {
    b82.Utilities.checkString("initString", initString);
    b82.Utilities.checkString("prompt", prompt2);
    b82.Utilities.checkNumber("maxLen", maxLen);
    b82.Utilities.checkNumber("maxWidth", maxWidth);
    return await b82.Input.readLine(prompt2, initString, maxLen, maxWidth);
  };
  b82.Async.menu = async function(choices, options = {}) {
    b82.Utilities.checkArray("choices", choices);
    b82.Utilities.checkObject("options", options);
    return await b82.Menu.display(choices, options);
  };
  b82.Async.dialog = async function(prompt2, choices = ["OK"], options = {}) {
    b82.Utilities.checkString("prompt", prompt2);
    b82.Utilities.checkArray("choices", choices);
    return b82.Async.menu(choices, { prompt: prompt2, center: true, ...options });
  };
  b82.Async.dialogTypewriter = async function(prompt2, choices = ["OK"], wrapWidth = -1, delay = 0.05, options = {}) {
    b82.Utilities.checkString("prompt", prompt2);
    b82.Utilities.checkArray("choices", choices);
    b82.Utilities.checkNumber("delay", delay);
    if (wrapWidth > 0) {
      prompt2 = b82.TextRenderer.wrapText(prompt2, wrapWidth);
    }
    return await b82.Async.menu(choices, { prompt: prompt2, typewriter: true, center: true, ...options });
  };
  b82.Async.typewriter = async function(text, wrapWidth = -1, delay = 0.035, fontName = null) {
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("wrapWidth", wrapWidth);
    b82.Utilities.checkNumber("delay", delay);
    let font = fontName;
    if (null !== font) {
      b82.Utilities.checkString("fontName", fontName);
      font = b82.TextRenderer.getFontByName(fontName);
    }
    await b82.TextRenderer.printTypewriter(text, wrapWidth, delay, font);
  };
  b82.Async.loadImage = async function(url) {
    b82.Utilities.checkString("url", url);
    return await b82.Core.loadImage(url);
  };
  b82.Async.loadSound = async function(url) {
    return new Promise(
      (resolve) => {
        const audio = new Audio();
        audio.oncanplaythrough = () => resolve(audio);
        audio.src = url;
        audio.load();
      }
    );
  };
  b82.Async.loadFont = async function(fontImageFile, tileSizeWidthMultiplier = 1, tileSizeHeightMultiplier = 1, options = {}) {
    b82.Utilities.checkString("fontImageFile", fontImageFile);
    b82.Utilities.checkNumber("tileSizeWidthMultiplier", tileSizeWidthMultiplier);
    b82.Utilities.checkNumber("tileSizeHeightMultiplier", tileSizeHeightMultiplier);
    b82.Utilities.checkObject("options", options);
    b82.Utilities.checkBoolean("options.multicolor", options.multicolor ?? false);
    const fontName = "FONT@" + b82.Utilities.makeUrlPretty(fontImageFile) + (options.multicolor ? "@multicolor" : "");
    await b82.TextRenderer.loadFontAsync(fontName, fontImageFile, tileSizeWidthMultiplier, tileSizeHeightMultiplier, options);
    return fontName;
  };
  b82.Async.wait = async function(seconds) {
    b82.Utilities.checkNumber("seconds", seconds);
    b82.Renderer.render();
    return await new Promise((resolve) => setTimeout(resolve, Math.round(seconds * 1e3)));
  };
  b82.Async.waitForContinue = async function() {
    while (true) {
      const key = await b82.Async.key();
      if (key.includes("Enter") || key.includes("ButtonA") || key.includes(" ")) break;
    }
  };
})(b8);
(function(b82) {
  b82.Hooks = {};
  const actions = {};
  const filters = {};
  function _add(store, hookName, callback, priority = 10) {
    if (!store[hookName]) store[hookName] = [];
    store[hookName].push({ callback, priority });
    store[hookName].sort((a, b) => a.priority - b.priority);
  }
  b82.Hooks.reset = function() {
    for (const key in actions) delete actions[key];
    for (const key in filters) delete filters[key];
  };
  b82.Hooks.addAction = function(hookName, callback, priority = 10) {
    _add(actions, hookName, callback, priority);
  };
  b82.Hooks.doAction = function(hookName, ...args) {
    if (!actions[hookName]) return;
    for (const { callback } of actions[hookName]) {
      callback(...args);
    }
  };
  b82.Hooks.addFilter = function(hookName, callback, priority = 10) {
    _add(filters, hookName, callback, priority);
  };
  b82.Hooks.applyFilters = function(hookName, value, ...args) {
    if (!filters[hookName]) return value;
    let result = value;
    for (const { callback } of filters[hookName]) {
      result = callback(result, ...args);
    }
    return result;
  };
  b82.Hooks.removeAction = function(hookName, callback) {
    actions[hookName] = (actions[hookName] || []).filter((h) => h.callback !== callback);
  };
  b82.Hooks.removeFilter = function(hookName, callback) {
    filters[hookName] = (filters[hookName] || []).filter((h) => h.callback !== callback);
  };
})(b8);
(function(b82) {
  b82.Joystick = {};
  let repeatIntervals = null;
  const VJOY_HTML = `
<div class="vjoy-options">
	<button id='vjoy-button-ter' class='vjoy-button'>Start</button>
	<button id='vjoy-button-screenshot' class='vjoy-button'>Snap</button>
</div>
<div class="vjoy-controls">
	<div class="vjoy-dpad">
	<button id='vjoy-button-up' class='vjoy-button'><span>U</span></button>
	<button id='vjoy-button-right' class='vjoy-button'><span>R</span></button>
	<button id='vjoy-button-left' class='vjoy-button'><span>L</span></button>
	<button id='vjoy-button-down' class='vjoy-button'><span>D</span></button>
	</div>
	<div class="vjoy-buttons">
	<button id='vjoy-button-pri' class='vjoy-button'><span>A</span></button>
	<button id='vjoy-button-sec' class='vjoy-button'><span>B</span></button>
	</div>
</div>`;
  const VJOY_CSS = `
:root {
	--b8-vjoy-button-color: #333;
	--b8-vjoy-button-size: 14vw;
	--b8-vjoy-button-dpad-size: calc(var(--b8-vjoy-button-size) * 2);
	--b8-console-radius: 2rem;
	--b8-border-radius: calc(var(--b8-vjoy-button-dpad-size) / 5);
}

.vjoy-container,
.vjoy-container * {
	box-sizing: border-box;
	user-select: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;
	touch-action: none;
}

.vjoy-container {
	position: relative;
	width: 100%;
	padding: 8vw 4vw 8vw 6vw;
	background: deeppink;
	border-radius: 0 0 var(--b8-console-radius) var(--b8-console-radius);
}

.vjoy-options {
	border-radius: 5rem;
	position: absolute;
	display: flex;
	gap: 2vw;
	align-items: center;
	padding: 2vw;
	border-radius: 2rem;
	background: inherit;
	top: -4vw;
	left: 50%;
	transform: translateX(-50%);
}

.vjoy-controls {
	display: flex;
	gap: 5vw;
	justify-content: space-between;
	align-items: center;
}

.vjoy-dpad {
	aspect-ratio: 1;
	max-width: 10rem;
	width: var(--b8-vjoy-button-dpad-size);
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-template-rows: 1fr 1fr;
	flex-wrap: wrap;
	transform: rotate(45deg);
	border-radius: var(--b8-border-radius);
	background:black;
	gap: 1px;
	border: 2px solid black;
}

.vjoy-dpad button {
	width: 100%;
	height: 100%;
	position: relative;
}
.vjoy-dpad button span {
	transform: rotate(-45deg);
}
.vjoy-dpad button:after {
	position: absolute;
	content: '';
	display: block;
	width: 100%;
	height: 100%;
	background: rgba(0,0,0,0);
	transform: rotate(-45deg);
}

#vjoy-button-up {
	border-radius: var(--b8-border-radius) 0 0 0;
}
#vjoy-button-down {
	border-radius: 0 0 var(--b8-border-radius) 0;
}
#vjoy-button-left {
	border-radius: 0 0 0 var(--b8-border-radius);
}
#vjoy-button-right {
	border-radius: 0 var(--b8-border-radius) 0 0;
}

#vjoy-button-up:after {
	transform: rotate(-45deg) translateY(-30%) scale(1.1);
}
#vjoy-button-down:after {
	transform: rotate(-45deg) translateY(30%) scale(1.1);
}
#vjoy-button-left:after {
	transform: rotate(-45deg) translateX(-30%) scale(1.1);
}
#vjoy-button-right:after {
	transform: rotate(-45deg) translateX(30%) scale(1.1);
}

.vjoy-buttons {
	display: flex;
	gap: 2vw;
	transform: rotate(-45deg);
	border: 0.8vw solid rgba(0,0,0,0.2);
	border-radius: calc( var(--b8-border-radius) + 1vw );
	padding: 1vw;
}

.vjoy-buttons button {
	width: var(--b8-vjoy-button-size);
	max-width: 5rem;
	max-height: 5rem;
	height: var(--b8-vjoy-button-size);
	border-radius: var(--b8-border-radius);
	touch-action: none;
	border: 2px solid black;
	position: relative;
}

.vjoy-buttons button:after {
	position: absolute;
	content: '';
	display: block;
	width: 100%;
	height: 100%;
	background: rgba(0,0,0,0);
	transform: scale(1.2);
}

.vjoy-buttons button span {
	transform: rotate(45deg);
}

.vjoy-button {
	background: var(--b8-vjoy-button-color) !important;
	border: none;
	font-family: arial, sans-serif;
	font-size: 12px;
	font-weight: 600;
	color: #aaa !important;
	user-select: none;
	touch-callout: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;
	text-shadow: 0 -2px 0 black;
	padding: 0;
	display: flex;
	justify-content: center;
	align-items: center;
	letter-spacing: 0.1em;
	text-transform: uppercase;
}

.vjoy-button:hover,
.vjoy-button:focus,
.vjoy-button:active {
	background: black;
	outline: none;
}

#vjoy-button-screenshot,
#vjoy-button-ter {
	width: calc(var(--b8-vjoy-button-size) * 1.4);
	padding: 1vw;
	border-radius: 1rem;
}
`;
  b82.Joystick.setup = function() {
    b82.Utilities.log("Setting up virtual joystick...");
    const styleEl = document.createElement("style");
    styleEl.setAttribute("type", "text/css");
    styleEl.innerText = VJOY_CSS;
    document.body.appendChild(styleEl);
    const container = document.createElement("div");
    container.className = "vjoy-container";
    container.innerHTML = VJOY_HTML;
    b82.Core.getBeepContainerEl().appendChild(container);
    setTimeout(b82.Joystick.continueSetup, 10);
  };
  b82.Joystick.continueSetup = function() {
    b82.Joystick.setUpButton("vjoy-button-up", "ArrowUp");
    b82.Joystick.setUpButton("vjoy-button-down", "ArrowDown");
    b82.Joystick.setUpButton("vjoy-button-left", "ArrowLeft");
    b82.Joystick.setUpButton("vjoy-button-right", "ArrowRight");
    b82.Joystick.setUpButton("vjoy-button-pri", "ButtonA");
    b82.Joystick.setUpButton("vjoy-button-sec", "ButtonB");
    b82.Joystick.setUpButton("vjoy-button-ter", "Enter");
    b82.Joystick.setUpButton("vjoy-button-screenshot", "0");
    document.body.addEventListener("touchstart", (e) => e.preventDefault());
  };
  b82.Joystick.setUpButton = function(buttonId, buttonKeyName) {
    const button = b82.Utilities.assert(
      document.getElementById(buttonId),
      "Could not find button ID " + buttonId
    );
    if (buttonKeyName === null) {
      button.style.display = "none";
      return;
    }
    ["pointerdown", "pointerstart"].forEach((eventName) => {
      button.addEventListener(
        eventName,
        (e) => {
          e.preventDefault();
          b82.Joystick.handleButtonEvent(buttonKeyName, true, e);
        },
        { passive: false }
      );
    });
    ["pointerout", "pointerup", "pointerleave"].forEach((eventName) => {
      button.addEventListener(
        eventName,
        (e) => b82.Joystick.handleButtonEvent(buttonKeyName, false, e)
      );
    });
    button.addEventListener(
      "pointermove",
      (e) => {
        e.preventDefault();
      },
      { passive: false }
    );
    button.addEventListener(
      "contextmenu",
      (e) => e.preventDefault()
    );
  };
  b82.Joystick.handleButtonEvent = function(buttonKeyName, down, evt) {
    evt.key = buttonKeyName;
    if (!repeatIntervals) {
      repeatIntervals = {};
    }
    if (down) {
      b82.Input.onKeyDown(evt);
      if (!repeatIntervals[buttonKeyName]) {
        repeatIntervals[buttonKeyName] = {};
        repeatIntervals[buttonKeyName].initialTimeout = setTimeout(
          function() {
            repeatIntervals[buttonKeyName].interval = setInterval(
              function() {
                b82.Input.onKeyDown(evt);
              },
              150
            );
          },
          150
        );
      }
    } else {
      if (repeatIntervals[buttonKeyName]) {
        if (repeatIntervals[buttonKeyName].initialTimeout) {
          clearTimeout(repeatIntervals[buttonKeyName].initialTimeout);
        }
        if (repeatIntervals[buttonKeyName].interval) {
          clearInterval(repeatIntervals[buttonKeyName].interval);
        }
        delete repeatIntervals[buttonKeyName];
      }
      b82.Input.onKeyUp(evt);
    }
    evt.preventDefault();
  };
})(b8);
(function(b82) {
  b82.Vfx = {};
  b82.Vfx.animations = {
    "fire": {
      frames: [0, 1, 2, 3],
      loop: true
    },
    "explosion": {
      frames: [6, 7, 8, 9, 10],
      fps: 8
    },
    "portal": {
      frames: [12, 13],
      loop: true
    },
    "cursor": {
      frames: [14, 15, 16, 15],
      loop: true,
      fps: 6
    },
    "swipe": {
      frames: [18, 19, 20, 20, 20, 21, 22],
      fps: 24
    },
    "skull": {
      frames: [24, 24, 24, 25, 26, 27, 28, 28, 29],
      fps: 12
    },
    "fire-small": {
      frames: [30, 31, 32, 33],
      loop: true
    },
    "fire-stand": {
      frames: [36, 37, 38, 39],
      loop: true
    },
    "shrink": {
      frames: [34, 35, 40, 41],
      fps: 18
    }
  };
  const outlineDirections = [
    [-1, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];
  for (const key in b82.Vfx.animations) {
    const anim = b82.Vfx.animations[key];
    if (anim.fps === void 0) anim.fps = 4;
    if (anim.loop === void 0) anim.loop = false;
  }
  const drawVfx = function(animation, x, y, startTime) {
    const font = b82.TextRenderer.curVfx_;
    const frame = b82.Animation.frame(animation, startTime);
    const direction = frame < 0 ? 1 : 0;
    b82.TextRenderer.spr(
      Math.abs(frame),
      x,
      y,
      font,
      direction || 0
    );
    b82.Core.drawState.cursorCol++;
  };
  const drawVfxOutline = function(animation, x, y, startTime) {
    const font = b82.TextRenderer.curVfx_;
    const frame = b82.Animation.frame(animation, startTime);
    const direction = frame < 0 ? 1 : 0;
    const currentFg = b82.Core.drawState.fgColor;
    const currentBg = b82.Core.drawState.bgColor;
    try {
      b82.Core.setColor(currentBg, -1);
      for (const dir of outlineDirections) {
        b82.TextRenderer.spr(
          Math.abs(frame),
          x + dir[0],
          y + dir[1],
          font,
          direction || 0
        );
      }
      b82.Core.setColor(currentFg, -1);
      b82.TextRenderer.spr(
        Math.abs(frame),
        x,
        y,
        font,
        direction || 0
      );
    } finally {
      b82.Core.setColor(currentFg, currentBg);
    }
    b82.Core.drawState.cursorCol++;
  };
  b82.Vfx.draw = function(animation, startTime, offsetCol = 0, offsetRow = 0) {
    if (startTime !== null) b82.Utilities.checkNumber("startTime", startTime);
    b82.Utilities.checkNumber("offsetCol", offsetCol);
    b82.Utilities.checkNumber("offsetRow", offsetRow);
    return b82.Vfx.spr(
      animation,
      startTime,
      (b82.Core.drawState.cursorCol + offsetCol) * b82.CONFIG.CHR_WIDTH,
      (b82.Core.drawState.cursorRow + offsetRow) * b82.CONFIG.CHR_HEIGHT
    );
  };
  b82.Vfx.drawOutline = function(animation, startTime, offsetCol = 0, offsetRow = 0) {
    if (startTime !== null) b82.Utilities.checkNumber("startTime", startTime);
    b82.Utilities.checkNumber("offsetCol", offsetCol);
    b82.Utilities.checkNumber("offsetRow", offsetRow);
    return b82.Vfx.sprOutline(
      animation,
      startTime,
      (b82.Core.drawState.cursorCol + offsetCol) * b82.CONFIG.CHR_WIDTH,
      (b82.Core.drawState.cursorRow + offsetRow) * b82.CONFIG.CHR_HEIGHT
    );
  };
  b82.Vfx.spr = function(animation, startTime, x, y) {
    if (startTime !== null) b82.Utilities.checkNumber("startTime", startTime);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    if (startTime > b82.Core.getNow()) return true;
    const anim = b82.Vfx.get(animation);
    if (!b82.Animation.shouldLoop(anim, startTime)) return false;
    drawVfx(
      anim,
      x,
      y,
      startTime
    );
    return true;
  };
  b82.Vfx.sprOutline = function(animation, startTime, x, y) {
    if (startTime !== null) b82.Utilities.checkNumber("startTime", startTime);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    if (startTime > b82.Core.getNow()) return true;
    const anim = b82.Vfx.get(animation);
    if (!b82.Animation.shouldLoop(anim, startTime)) return false;
    drawVfxOutline(
      anim,
      x,
      y,
      startTime
    );
    return true;
  };
  b82.Vfx.get = function(animation) {
    b82.Utilities.checkString("animation", animation);
    if (b82.Vfx.animations[animation] === void 0) {
      b82.Utilities.fatal("Invalid Vfx animation: " + animation);
    }
    return b82.Vfx.animations[animation];
  };
  b82.Vfx.shouldLoop = function(anim, startTime) {
    if (typeof anim === "string") {
      anim = b82.Vfx.get(anim);
    }
    b82.Utilities.checkObject("anim", anim);
    b82.Utilities.checkNumber("startTime", startTime);
    return b82.Animation.shouldLoop(anim, startTime);
  };
})(b8);
(function(b82) {
  b82.Utilities = {};
  b82.Utilities.fatal = function(errorMessage) {
    const error = errorMessage instanceof Error ? errorMessage : new Error(String(errorMessage));
    b82.Utilities.error("Fatal error: " + error.message);
    try {
      b82.Core.handleCrash(error);
    } catch (e) {
      b82.Utilities.error("Error in b8.Core.handleCrash: " + e + " while handling error " + error.message);
    }
    throw new Error(error);
  };
  b82.Utilities.assert = function(cond, msg) {
    if (!cond) {
      b82.Utilities.fatal(msg || "Assertion Failed");
    }
    return cond;
  };
  b82.Utilities.assertDebug = function(cond, msg) {
    if (!cond) {
      if (b82.CONFIG.DEBUG) {
        warn("DEBUG ASSERT failed: " + msg);
      } else {
        b82.Utilities.fatal(msg);
      }
    }
    return cond;
  };
  b82.Utilities.assertEquals = function(expected, actual, what) {
    if (expected !== actual) {
      b82.Utilities.fatal(`${what}: expected ${expected} but got ${actual}`);
    }
    return actual;
  };
  b82.Utilities.checkType = function(varName, varValue, varType) {
    b82.Utilities.assert(varName, "checkType: varName must be provided.");
    b82.Utilities.assert(varType, "checkType: varType must be provided.");
    b82.Utilities.assert(
      typeof varValue === varType,
      `${varName} should be of type ${varType} but was ${typeof varValue}: ${varValue}`
    );
    return varValue;
  };
  b82.Utilities.checkNumber = function(varName, varValue, optMin = void 0, optMax = void 0) {
    b82.Utilities.checkType(varName, varValue, "number");
    if (isNaN(varValue)) {
      b82.Utilities.fatal(`${varName} should be a number but is NaN`);
    }
    if (!isFinite(varValue)) {
      b82.Utilities.fatal(`${varName} should be a number but is infinite: ${varValue}`);
    }
    if (optMin !== void 0) {
      b82.Utilities.assert(varValue >= optMin, `${varName} should be >= ${optMin} but is ${varValue}`);
    }
    if (optMax !== void 0) {
      b82.Utilities.assert(varValue <= optMax, `${varName} should be <= ${optMax} but is ${varValue}`);
    }
    return varValue;
  };
  b82.Utilities.checkInt = function(varName, varValue, optMin, optMax) {
    b82.Utilities.checkNumber(varName, varValue, optMin, optMax);
    if (!Number.isInteger(varValue)) {
      b82.Utilities.fatal(`${varName} should be an integer but is ${varValue}`);
    }
    return varValue;
  };
  b82.Utilities.checkString = function(varName, varValue) {
    return b82.Utilities.checkType(varName, varValue, "string");
  };
  b82.Utilities.checkBoolean = function(varName, varValue) {
    return b82.Utilities.checkType(varName, varValue, "boolean");
  };
  b82.Utilities.checkFunction = function(varName, varValue) {
    if (varValue === null) {
      b82.Utilities.fatal(`${varName} should be a function, but was null`);
    }
    return b82.Utilities.checkType(varName, varValue, "function");
  };
  b82.Utilities.checkObject = function(varName, varValue) {
    if (varValue === null) {
      b82.Utilities.fatal(`${varName} should be an object, but was null`);
    }
    return b82.Utilities.checkType(varName, varValue, "object");
  };
  b82.Utilities.checkInstanceOf = function(varName, varValue, expectedClass) {
    b82.Utilities.assert(
      varValue instanceof expectedClass,
      `${varName} should be an instance of ${expectedClass.name} but was not, it's: ${varValue}`
    );
    return varValue;
  };
  b82.Utilities.checkIsSet = function(varName, varValue) {
    b82.Utilities.assert(
      varValue !== void 0 && varValue !== null,
      `${varName} should be set but was: ${varValue}`
    );
    return varValue;
  };
  b82.Utilities.checkArray = function(varName, varValue) {
    if (!Array.isArray(varValue)) {
      b82.Utilities.fatal(`${varName} should be an array, but was: ${varValue}`);
    }
    return varValue;
  };
  b82.Utilities.log = function(msg) {
    if (b82.CONFIG.DEBUG) {
      console.log(msg);
    }
  };
  b82.Utilities.warn = function(msg) {
    console.warn(msg);
  };
  b82.Utilities.error = function(msg) {
    console.error(msg);
  };
  b82.Utilities.makeColorTransparent = async function(img, color = [255, 0, 255], range = 5) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (Math.abs(r - color[0]) <= range && Math.abs(g - color[1]) <= range && Math.abs(b - color[2]) <= range) {
        data[i + 3] = 0;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas;
  };
  b82.Utilities.loadFileAsync = function(url) {
    return new Promise(
      (resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.addEventListener(
          "load",
          () => {
            if (xhr.status < 200 || xhr.status > 299) {
              reject("HTTP request finished with status " + xhr.status);
            } else {
              resolve(xhr.responseText);
            }
          }
        );
        xhr.addEventListener("error", (e) => reject(e));
        xhr.open("GET", url);
        xhr.send();
      }
    );
  };
  b82.Utilities.clamp = function(x, lo, hi) {
    return Math.min(Math.max(x, lo), hi);
  };
  b82.Utilities.clamp01 = function(x) {
    return b82.Utilities.clamp(x, 0, 1);
  };
  b82.Utilities.hexToRgb = function(hex) {
    hex = hex.replace("#", "");
    const bigint = parseInt(hex, 16);
    return {
      r: bigint >> 16 & 255,
      // Extract red
      g: bigint >> 8 & 255,
      // Extract green
      b: bigint & 255
      // Extract blue
    };
  };
  b82.Utilities.intersectIntervals = function(as, ae, bs, be, result = null) {
    b82.Utilities.checkNumber("as", as);
    b82.Utilities.checkNumber("ae", ae);
    b82.Utilities.checkNumber("bs", bs);
    b82.Utilities.checkNumber("be", be);
    if (result) {
      b82.Utilities.checkObject("result", result);
    }
    const start = Math.max(as, bs);
    const end = Math.min(ae, be);
    if (end >= start) {
      if (result) {
        result.start = start;
        result.end = end;
      }
      return true;
    }
    return false;
  };
  b82.Utilities.intersectRects = function(r1, r2, dx1 = 0, dy1 = 0, dx2 = 0, dy2 = 0, result = null) {
    b82.Utilities.checkObject("r1", r1);
    b82.Utilities.checkObject("r2", r2);
    b82.Utilities.checkNumber("r1.x", r1.x);
    b82.Utilities.checkNumber("r1.y", r1.y);
    b82.Utilities.checkNumber("r1.w", r1.w);
    b82.Utilities.checkNumber("r1.h", r1.h);
    b82.Utilities.checkNumber("r2.x", r2.x);
    b82.Utilities.checkNumber("r2.y", r2.y);
    b82.Utilities.checkNumber("r2.w", r2.w);
    b82.Utilities.checkNumber("r2.h", r2.h);
    b82.Utilities.checkNumber("dx1", dx1);
    b82.Utilities.checkNumber("dx2", dx2);
    b82.Utilities.checkNumber("dy1", dy1);
    b82.Utilities.checkNumber("dy2", dy2);
    if (result) {
      checkObject("result", result);
    }
    const xint = intersectRects_xint;
    const yint = intersectRects_yint;
    if (!b82.Utilities.intersectIntervals(
      r1.x + dx1,
      r1.x + dx1 + r1.w - 1,
      r2.x + dx2,
      r2.x + dx2 + r2.w - 1,
      xint
    )) {
      return false;
    }
    if (!b82.Utilities.intersectIntervals(
      r1.y + dy1,
      r1.y + dy1 + r1.h - 1,
      r2.y + dy2,
      r2.y + dy2 + r2.h - 1,
      yint
    )) {
      return false;
    }
    if (result) {
      result.x = xint.start;
      result.w = xint.end - xint.start + 1;
      result.y = yint.start;
      result.h = yint.end - yint.start + 1;
    }
    return true;
  };
  const intersectRects_xint = {};
  const intersectRects_yint = {};
  b82.Utilities.makeUrlPretty = function(uglyStr) {
    b82.Utilities.checkString("uglyStr", uglyStr);
    let str = uglyStr;
    str = str.toLowerCase();
    str = str.replace(/[\s/]+/g, "-");
    str = str.replace(/[^a-z0-9\-]+/g, "");
    str = str.replace(/-+/g, "-");
    str = str.replace(/^-+|-+$/g, "");
    return str;
  };
  b82.Utilities.deepMerge = function(...objects) {
    const isObject = (obj) => obj && typeof obj === "object";
    return objects.reduce(
      (prev, obj) => {
        Object.keys(obj).forEach(
          (key) => {
            const existingValue = prev[key];
            const newValue = obj[key];
            if (Array.isArray(existingValue) && Array.isArray(newValue)) {
              prev[key] = existingValue.concat(...newValue);
            } else if (isObject(existingValue) && isObject(newValue)) {
              prev[key] = b82.Utilities.deepMerge(existingValue, newValue);
            } else {
              prev[key] = newValue;
            }
          }
        );
        return prev;
      },
      {}
    );
  };
  b82.Utilities.deepMergeByIndex = function(...objects) {
    const isObject = (obj) => obj && typeof obj === "object";
    return objects.reduce(
      (prev, obj) => {
        Object.keys(obj).forEach(
          (key) => {
            const existingValue = prev[key];
            const newValue = obj[key];
            if (Array.isArray(existingValue) && Array.isArray(newValue)) {
              prev[key] = mergeArraysByIndex(existingValue, newValue);
            } else if (isObject(existingValue) && isObject(newValue)) {
              prev[key] = b82.Utilities.deepMergeByIndex(existingValue, newValue);
            } else {
              prev[key] = copyMergeValue_(newValue);
            }
          }
        );
        return prev;
      },
      {}
    );
  };
  b82.Utilities.padWithZeros = function(number, length) {
    b82.Utilities.checkNumber("number", number);
    b82.Utilities.checkInt("length", length);
    if (number < 0) {
      b82.Utilities.fatal("padWithZeros does not support negative numbers");
    }
    return number.toString().padStart(length, "0");
  };
  b82.Utilities.event = function(eventName, detail = {}, target = document) {
    b82.Utilities.checkString("eventName", eventName);
    b82.Utilities.checkObject("detail", detail);
    b82.Utilities.checkObject("target", target);
    eventName = `b8.${eventName}`;
    const event = new CustomEvent(eventName, { detail });
    target.dispatchEvent(event);
  };
  b82.Utilities.repeatArray = function(array, times) {
    b82.Utilities.checkArray("array", array);
    b82.Utilities.checkInt("times", times, 0);
    return Array(times).fill().flatMap(() => array);
  };
  b82.Utilities.downloadFile = function(filename = "", src = "") {
    b82.Utilities.checkString("filename", filename);
    b82.Utilities.checkString("src", src);
    const element = document.createElement("a");
    element.setAttribute("href", src);
    element.setAttribute("download", filename);
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };
  b82.Utilities.encodeData = function(data) {
    const cborString = CBOR.encode(data);
    const encodedString = btoa(String.fromCharCode.apply(null, new Uint8Array(cborString)));
    return encodedString;
  };
  b82.Utilities.decodeData = function(data) {
    const binaryString = atob(data);
    const byteArray = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      byteArray[i] = binaryString.charCodeAt(i);
    }
    const arrayBuffer = byteArray.buffer;
    return CBOR.decode(arrayBuffer);
  };
  function copyMergeValue_(value) {
    if (Array.isArray(value)) return value.map(copyMergeValue_);
    if (value && typeof value === "object") return b82.Utilities.deepMergeByIndex(value);
    return value;
  }
  function mergeArraysByIndex(target, incoming) {
    const merged = target.map(copyMergeValue_);
    for (let i = 0; i < incoming.length; i++) {
      merged[i] = copyMergeValue_(incoming[i]);
    }
    return merged;
  }
})(b8);
(function(b82) {
  b82.UI = {};
  b82.UI.region = function(opts = {}) {
    const rect = getCurrentRect_(opts);
    if (rect.disabled) return false;
    return consumeTapInRect_(rect);
  };
  b82.UI.textButton = function(opts = {}) {
    const col = b82.Core.drawState.cursorCol;
    const row = b82.Core.drawState.cursorRow;
    const width = opts.width ?? 1;
    const height = opts.height ?? 1;
    const label = opts.label ?? "";
    const style = opts.style ?? "plain";
    const disabled = !!opts.disabled;
    drawTextButton_(col, row, width, height, label, style, disabled);
    return b82.UI.region(
      {
        width,
        height,
        disabled
      }
    );
  };
  b82.UI.iconButton = function(opts = {}) {
    const col = b82.Core.drawState.cursorCol;
    const row = b82.Core.drawState.cursorRow;
    const width = opts.width ?? 1;
    const height = opts.height ?? 1;
    const icon = opts.icon ?? 0;
    const style = opts.style ?? "plain";
    const disabled = !!opts.disabled;
    drawIconButton_(col, row, width, height, icon, style, disabled);
    return b82.UI.region({
      width,
      height,
      disabled
    });
  };
  b82.UI.progressBar = function(length = 5, percent = 0) {
    const col = b82.col();
    const row = b82.row();
    const pixelWidth = length * b82.CONFIG.CHR_WIDTH;
    const oldFg = b82.Core.drawState.fgColor;
    const oldBg = b82.Core.drawState.bgColor;
    b82.color(oldBg);
    b82.fillRect(
      col * b82.CONFIG.CHR_WIDTH,
      row * b82.CONFIG.CHR_HEIGHT,
      pixelWidth,
      b82.CONFIG.CHR_HEIGHT
    );
    if (percent <= 0) return;
    if (percent > 1) percent = 1;
    const filledPixels = Math.round(pixelWidth * percent);
    b82.color(oldFg, oldBg);
    b82.fillRect(
      col * b82.CONFIG.CHR_WIDTH,
      row * b82.CONFIG.CHR_HEIGHT,
      filledPixels,
      b82.CONFIG.CHR_HEIGHT
    );
  };
  function getCurrentRect_(opts = {}) {
    return {
      col: b82.Core.drawState.cursorCol,
      row: b82.Core.drawState.cursorRow,
      width: opts.width ?? 1,
      height: opts.height ?? 1,
      disabled: !!opts.disabled
    };
  }
  function consumeTapInRect_(rect) {
    if (!b82.Input.hasTap()) return false;
    const tap = b82.Input.tapTile();
    const hit = tap.col >= rect.col && tap.col < rect.col + rect.width && tap.row >= rect.row && tap.row < rect.row + rect.height;
    if (!hit) return false;
    b82.Input.consumeTap();
    return true;
  }
  function drawButtonBase_(width, height, style = "plain") {
    const oldFg = b82.Core.drawState.fgColor;
    const oldBg = b82.Core.drawState.bgColor;
    b82.TextRenderer.printStyledBox(
      width,
      height,
      {
        style
      }
    );
    return { oldFg, oldBg };
  }
  function drawTextButton_(col, row, width, height, label, style, disabled) {
    const oldFg = b82.Core.drawState.fgColor;
    const oldBg = b82.Core.drawState.bgColor;
    drawButtonBase_(width, height, style);
    const labelSize = b82.TextRenderer.measure(label);
    const labelRow = row + height / 2 - labelSize.rows / 2;
    b82.locate(col, labelRow);
    if (disabled) {
      b82.color(8, oldBg);
    }
    b82.printCentered(label, width);
    b82.color(oldFg, oldBg);
    b82.locate(col, row);
  }
  function drawIconButton_(col, row, width, height, icon, style, disabled) {
    const oldFg = b82.Core.drawState.fgColor;
    const oldBg = b82.Core.drawState.bgColor;
    drawButtonBase_(width, height, style);
    const iconCol = col + width / 2 - 0.5;
    const iconRow = row + height / 2 - 0.5;
    b82.locate(iconCol, iconRow);
    if (disabled) {
      b82.color(8, -1);
    }
    b82.printChar(icon);
    b82.color(oldFg, oldBg);
    b82.locate(col, row);
  }
})(b8);
(function(b82) {
  b82.Tilemap = {};
  b82.Tilemap.MAP_CHAR = 0;
  b82.Tilemap.MAP_FG = 1;
  b82.Tilemap.MAP_BG = 2;
  b82.Tilemap.MAP_COLLISION = 3;
  b82.Tilemap.MAP_DATA = 4;
  b82.Tilemap.MAP_AUTOTILE_MASK = 5;
  b82.Tilemap.MAP_AUTOTILE = 6;
  b82.Tilemap.AUTOTILE_DIRECTION = Object.freeze({ N: 1, E: 2, S: 4, W: 8 });
  b82.Tilemap.hasAutotileConnection = function(tile, direction) {
    b82.Utilities.checkArray("tile", tile);
    b82.Utilities.checkInt("direction", direction, 1, 15);
    const mask = tile[b82.Tilemap.MAP_AUTOTILE_MASK];
    return mask !== null && mask !== void 0 && (mask & direction) === direction;
  };
  b82.Tilemap.hasAutotileEdge = function(tile, direction) {
    b82.Utilities.checkArray("tile", tile);
    b82.Utilities.checkInt("direction", direction, 1, 15);
    const mask = tile[b82.Tilemap.MAP_AUTOTILE_MASK];
    return mask !== null && mask !== void 0 && (mask & direction) === 0;
  };
  const WATER_TILES = [1, 188, 206];
  function autotileType_(value) {
    if (typeof value !== "string") return null;
    if (value.startsWith("auto:")) return value;
    if (value.startsWith("wall:")) return "auto:" + value.substring(5);
    return null;
  }
  const autotileSets = {
    "solid": {
      tiles: {
        0: 1,
        // wall_isolated.
        1: 1,
        // wall_end_bottom.
        2: 1,
        // wall_end_right.
        3: 36,
        // wall_corner_bottomLeft.
        4: 1,
        // wall_end_top.
        5: 1,
        // wall_vertical.
        6: 18,
        // wall_corner_topLeft.
        7: 1,
        // wall_t_right.
        8: 1,
        // wall_end_left.
        9: 37,
        // wall_corner_bottomRight.
        10: 1,
        // wall_horizontal.
        11: 1,
        // wall_t_bottom.
        12: 19,
        // wall_corner_topRight.
        13: 1,
        // wall_t_left.
        14: 1,
        // wall_t_top.
        15: 1
        // wall_cross.
      }
    },
    "rounded": {
      tiles: {
        0: 1,
        // wall_isolated.
        1: 42,
        // wall_end_bottom.
        2: 23,
        // wall_end_right.
        3: 36,
        // wall_corner_bottomLeft.
        4: 41,
        // wall_end_top.
        5: 1,
        // wall_vertical.
        6: 18,
        // wall_corner_topLeft.
        7: 1,
        // wall_t_right.
        8: 24,
        // wall_end_left.
        9: 37,
        // wall_corner_bottomRight.
        10: 1,
        // wall_horizontal.
        11: 1,
        // wall_t_bottom.
        12: 19,
        // wall_corner_topRight.
        13: 1,
        // wall_t_left.
        14: 1,
        // wall_t_top.
        15: 1
        // wall_cross.
      }
    },
    "half": {
      tiles: {
        0: 128,
        // wall_isolated.
        1: 75,
        // wall_end_bottom.
        2: 58,
        // wall_end_right.
        3: 93,
        // wall_corner_bottomLeft.
        4: 75,
        // wall_end_top.
        5: 75,
        // wall_vertical.
        6: 57,
        // wall_corner_topLeft.
        7: 129,
        // wall_t_right.
        8: 58,
        // wall_end_left.
        9: 95,
        // wall_corner_bottomRight.
        10: 58,
        // wall_horizontal.
        11: 111,
        // wall_t_bottom.
        12: 59,
        // wall_corner_topRight.
        13: 130,
        // wall_t_left.
        14: 112,
        // wall_t_top.
        15: 113
        // wall_cross.
      }
    },
    "half_rounded": {
      tiles: {
        0: 128,
        // wall_isolated.
        1: 148,
        // wall_end_bottom.
        2: 166,
        // wall_end_left.
        3: 93,
        // wall_corner_bottomLeft.
        4: 149,
        // wall_end_top.
        5: 75,
        // wall_vertical.
        6: 57,
        // wall_corner_topLeft.
        7: 129,
        // wall_t_right.
        8: 167,
        // wall_end_right.
        9: 95,
        // wall_corner_bottomRight.
        10: 58,
        // wall_horizontal.
        11: 111,
        // wall_t_bottom.
        12: 59,
        // wall_corner_topRight.
        13: 130,
        // wall_t_left.
        14: 112,
        // wall_t_top.
        15: 113
        // wall_cross.
      }
    },
    "pipe": {
      tiles: {
        0: 128,
        // wall_isolated.
        1: 148,
        // wall_end_bottom.
        2: 166,
        // wall_end_left.
        3: 93,
        // wall_corner_bottomLeft.
        4: 149,
        // wall_end_top.
        5: [75, 77],
        // wall_vertical.
        6: 57,
        // wall_corner_topLeft.
        7: 129,
        // wall_t_right.
        8: 167,
        // wall_end_right.
        9: 95,
        // wall_corner_bottomRight.
        10: [58, 94],
        // wall_horizontal.
        11: 111,
        // wall_t_bottom.
        12: 59,
        // wall_corner_topRight.
        13: 130,
        // wall_t_left.
        14: 112,
        // wall_t_top.
        15: [113, 131, 76]
        // wall_cross.
      }
    },
    "thin": {
      tiles: {
        0: 110,
        // wall_isolated.
        1: 173,
        // wall_end_bottom.
        2: 172,
        // wall_end_left.
        3: 164,
        // wall_corner_bottomLeft.
        4: 154,
        // wall_end_top.
        5: 72,
        // wall_vertical.
        6: 146,
        // wall_corner_topLeft.
        7: 126,
        // wall_t_right.
        8: 155,
        // wall_end_right.
        9: 165,
        // wall_corner_bottomRight.
        10: 55,
        // wall_horizontal.
        11: 108,
        // wall_t_bottom.
        12: 147,
        // wall_corner_topRight.
        13: 127,
        // wall_t_left.
        14: 109,
        // wall_t_top.
        15: 73
        // wall_cross.
      }
    },
    "barrier": {
      tiles: {
        0: 511,
        // wall_isolated.
        1: 493,
        // wall_end_bottom.
        2: 508,
        // wall_end_left.
        3: 490,
        // wall_corner_bottomLeft.
        4: 457,
        // wall_end_top.
        5: 475,
        // wall_vertical.
        6: 454,
        // wall_corner_topLeft.
        7: 472,
        // wall_t_right.
        8: 510,
        // wall_end_right.
        9: 492,
        // wall_corner_bottomRight.
        10: 509,
        // wall_horizontal.
        11: 491,
        // wall_t_bottom.
        12: 456,
        // wall_corner_topRight.
        13: 474,
        // wall_t_left.
        14: 455,
        // wall_t_top.
        15: 473
        // wall_cross.
      }
    },
    "water": {
      edgeMode: "connect",
      tiles: {
        0: 519,
        // wall_isolated.
        1: 532,
        // wall_end_bottom.
        2: 535,
        // wall_end_left.
        3: [36, 178],
        // wall_corner_bottomLeft.
        4: 514,
        // wall_end_top.
        5: WATER_TILES,
        // wall_vertical.
        6: [18, 160],
        // wall_corner_topLeft.
        7: WATER_TILES,
        // wall_t_right.
        8: 536,
        // wall_end_right.
        9: [37, 179],
        // wall_corner_bottomRight.
        10: WATER_TILES,
        // wall_horizontal.
        11: WATER_TILES,
        // wall_t_bottom.
        12: [19, 161],
        // wall_corner_topRight.
        13: WATER_TILES,
        // wall_t_left.
        14: WATER_TILES,
        // wall_t_top.
        15: WATER_TILES
        // wall_cross.
      }
    }
  };
  b82.Tilemap.save = function(tilemap) {
    b82.Utilities.checkArray("tilemap", tilemap);
    return b82.Utilities.encodeData(tilemap);
  };
  b82.Tilemap.load = function(data) {
    b82.Utilities.checkString("data", data);
    return b82.Utilities.decodeData(data);
  };
  const drawTilemap_ = function(tilemap, tileStartCol, tileStartRow, width, height, drawSprite, drawVfx, startDrawRow = null) {
    b82.Utilities.checkArray("tilemap", tilemap);
    b82.Utilities.checkInt("tileStartCol", tileStartCol);
    b82.Utilities.checkInt("tileStartRow", tileStartRow);
    if (!width) {
      width = tilemap[0].length;
    }
    if (!height) {
      height = tilemap.length;
    }
    b82.Utilities.checkInt("width", width);
    b82.Utilities.checkInt("height", height);
    for (let tileRow = tileStartRow; tileRow < tileStartRow + height; tileRow++) {
      if (startDrawRow) startDrawRow(tileRow - tileStartRow);
      for (let tileCol = tileStartCol; tileCol < tileStartCol + width; tileCol++) {
        if (!tilemap[tileRow] || tilemap[tileRow][tileCol] == null) continue;
        const tile = tilemap[tileRow][tileCol];
        if (!Array.isArray(tile) || tile.length < 3) continue;
        b82.color(
          tile[b82.Tilemap.MAP_FG],
          tile[b82.Tilemap.MAP_BG]
        );
        const tileChar = tile[b82.Tilemap.MAP_CHAR];
        const col = tileCol - tileStartCol;
        const row = tileRow - tileStartRow;
        if (typeof tileChar === "string" && tileChar.startsWith("vfx:")) {
          drawVfx(tileChar.substring(4), col, row);
          continue;
        }
        drawSprite(tileChar, col, row);
      }
    }
  };
  b82.Tilemap.draw = function(tilemap, tileStartCol = 0, tileStartRow = 0, width = null, height = null) {
    const startRow = b82.Core.drawState.cursorRow;
    const startCol = b82.Core.drawState.cursorCol;
    drawTilemap_(tilemap, tileStartCol, tileStartRow, width, height, function(tileChar, col, row) {
      b82.locate(startCol + col, startRow + row);
      b82.printChar(tileChar);
    }, function(animationName, col, row) {
      b82.locate(startCol + col, startRow + row);
      b82.Vfx.draw(animationName, b82.Core.startTime);
    }, function(row) {
      b82.locate(startCol, startRow + row);
    });
  };
  b82.Tilemap.drawAt = function(tilemap, x, y, tileStartCol = 0, tileStartRow = 0, width = null, height = null) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    drawTilemap_(tilemap, tileStartCol, tileStartRow, width, height, function(tileChar, col, row) {
      const tileX = x + col * b82.CONFIG.CHR_WIDTH;
      const tileY = y + row * b82.CONFIG.CHR_HEIGHT;
      b82.spr(tileChar, tileX, tileY);
    }, function(animationName, col, row) {
      const tileX = x + col * b82.CONFIG.CHR_WIDTH;
      const tileY = y + row * b82.CONFIG.CHR_HEIGHT;
      const cursorCol = b82.Core.drawState.cursorCol;
      const cursorRow = b82.Core.drawState.cursorRow;
      b82.Vfx.spr(animationName, b82.Core.startTime, tileX, tileY);
      b82.Core.drawState.cursorCol = cursorCol;
      b82.Core.drawState.cursorRow = cursorRow;
    });
  };
  b82.Tilemap.drawTile = function(tile, x, y) {
    b82.Utilities.checkArray("tile", tile);
    b82.Utilities.assert(tile.length >= 3, "drawTile requires a resolved tile with character, foreground and background.");
    b82.Tilemap.drawAt([[tile]], x, y, 0, 0, 1, 1);
  };
  b82.Tilemap.createEmptyTilemap = function(width, height) {
    let layout = [];
    for (let y = 0; y < height; y++) {
      layout[y] = [];
      for (let x = 0; x < width; x++) {
        layout[y][x] = b82.Tilemap.getDefaultTile();
      }
    }
    return layout;
  };
  b82.Tilemap.shift = function(tilemap, dx, dy) {
    b82.Utilities.checkArray("tilemap", tilemap);
    b82.Utilities.checkInt("dx", dx);
    b82.Utilities.checkInt("dy", dy);
    const width = tilemap[0]?.length ?? 0;
    const height = tilemap.length;
    const newTilemap = b82.Tilemap.createEmptyTilemap(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const newX = ((x + dx) % width + width) % width;
        const newY = ((y + dy) % height + height) % height;
        newTilemap[newY][newX] = [...tilemap[y][x]];
      }
    }
    refreshAutotiles_(newTilemap);
    return newTilemap;
  };
  b82.Tilemap.resize = function(tilemap, width, height) {
    b82.Utilities.checkArray("tilemap", tilemap);
    b82.Utilities.checkInt("width", width, 0);
    b82.Utilities.checkInt("height", height, 0);
    const newTilemap = b82.Tilemap.createEmptyTilemap(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (tilemap[y] && tilemap[y][x]) {
          newTilemap[y][x] = [...tilemap[y][x]];
        }
      }
    }
    refreshAutotiles_(newTilemap);
    return newTilemap;
  };
  b82.Tilemap.getDefaultTile = function() {
    return [
      0,
      // Tile
      15,
      // Fg
      0,
      // Bg
      false,
      // Collision
      {},
      // Data
      null,
      // Autotile mask: ordinary tiles have no autotile connectivity data.
      null
      // Autotile definition, retained for subsequent edits and serialization.
    ];
  };
  b82.Tilemap.setTile = function(tilemap, col, row, tile = null) {
    b82.Utilities.checkArray("tilemap", tilemap);
    b82.Utilities.checkInt("col", col);
    b82.Utilities.checkInt("row", row);
    if (!tile) {
      b82.Utilities.fatal("Tile data is required.");
    }
    if (!tilemap[row]) {
      b82.Utilities.fatal(`Row ${row} does not exist in the tilemap.`);
    }
    if (typeof tilemap[row][col] === "undefined") {
      b82.Utilities.fatal(`Column ${col} does not exist in row ${row} of the tilemap.`);
    }
    const oldType = autotileType_(tilemap[row][col]?.[b82.Tilemap.MAP_AUTOTILE]?.type);
    const newTile = b82.Tilemap.normaliseTile(tile);
    const newType = autotileType_(newTile[b82.Tilemap.MAP_AUTOTILE]?.type);
    if (newType && !autotileSets[newType.substring(5)]) {
      b82.Utilities.fatal("Autotile tile type not found: " + newType.substring(5));
    }
    tilemap[row][col] = newTile;
    if (!oldType && !newType) return;
    refreshAutotile_(tilemap, col, row, true);
    const visited = /* @__PURE__ */ new Set([newTile]);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const y = (row + dy + tilemap.length) % tilemap.length;
      const width = tilemap[y]?.length;
      if (!width) continue;
      const x = (col + dx + width) % width;
      const neighbour = tilemap[y][x];
      const autotile = neighbour?.[b82.Tilemap.MAP_AUTOTILE];
      if (!autotile || visited.has(neighbour)) continue;
      if ((x !== col + dx || y !== row + dy) && autotileSets[autotile.type.substring(5)].edgeMode !== "wrap") continue;
      const neighbourType = autotileType_(autotile.type);
      if (neighbourType !== oldType && neighbourType !== newType) continue;
      visited.add(neighbour);
      refreshAutotile_(tilemap, x, y);
    }
  };
  b82.Tilemap.normaliseTile = function(tile) {
    const newTile = b82.Tilemap.getDefaultTile();
    if (Array.isArray(tile)) {
      for (let i = 0; i < newTile.length; i++) {
        if (typeof tile[i] !== "undefined") {
          newTile[i] = tile[i];
        }
      }
      if (autotileType_(newTile[0])) {
        newTile[b82.Tilemap.MAP_AUTOTILE] = { type: autotileType_(newTile[0]), fg: newTile[1], bg: newTile[2] };
      }
      return newTile;
    }
    if (tile && typeof tile === "object") {
      if (typeof tile.t !== "undefined") newTile[0] = tile.t;
      if (typeof tile.fg !== "undefined") newTile[1] = tile.fg;
      if (typeof tile.bg !== "undefined") newTile[2] = tile.bg;
      if (typeof tile.coll !== "undefined") newTile[3] = !!tile.coll;
      if (typeof tile.data !== "undefined") newTile[4] = tile.data;
      if (typeof tile.autotileMask !== "undefined") newTile[b82.Tilemap.MAP_AUTOTILE_MASK] = tile.autotileMask;
      if (autotileType_(tile.t)) {
        newTile[b82.Tilemap.MAP_AUTOTILE] = { type: autotileType_(tile.t), fg: tile.fg ?? 15, bg: tile.bg ?? 0, colours: tile.colours ?? tile.colors ?? null };
      }
      return newTile;
    }
    return newTile;
  };
  function refreshAutotile_(tilemap, col, row, force = false) {
    const tile = tilemap[row][col];
    const autotile = tile?.[b82.Tilemap.MAP_AUTOTILE];
    if (!autotile) return;
    const selected = pickAutotile(col, row, tilemap, autotile.type, (cell) => autotileType_(cell?.[b82.Tilemap.MAP_AUTOTILE]?.type));
    if (!force && tile[b82.Tilemap.MAP_AUTOTILE_MASK] === selected.mask) return;
    const variant = autotile.colours?.[selected.mask];
    const values = [
      selected.tileId,
      resolveAutotileColour_("fg", autotile.fg, selected.colours, variant, autotile.cell),
      resolveAutotileColour_("bg", autotile.bg, selected.colours, variant, autotile.cell)
    ];
    for (let i = 0; i < values.length; i++) {
      tile[i] = Array.isArray(values[i]) ? b82.Random.pickWeighted(values[i]) : values[i];
    }
    tile[b82.Tilemap.MAP_AUTOTILE_MASK] = selected.mask;
  }
  function refreshAutotiles_(tilemap) {
    for (let row = 0; row < tilemap.length; row++) {
      for (let col = 0; col < tilemap[row].length; col++) {
        refreshAutotile_(tilemap, col, row);
      }
    }
  }
  b82.Tilemap.convertFromText = function(mapText, rules = []) {
    b82.Utilities.checkString("text", mapText);
    b82.Utilities.checkArray("rules", rules);
    const lines = mapText.split("\n");
    const filteredLines = lines.filter((line) => line !== "");
    if (filteredLines.length === 0) b82.Utilities.fatal("No valid lines found in the map text.");
    const map = filteredLines.map((row) => row.split(""));
    return rules.length ? b82.Tilemap.applyRules(map, rules) : map;
  };
  b82.Tilemap.applyRules = function(grid, rules) {
    b82.Utilities.checkArray("grid", grid);
    b82.Utilities.checkArray("rules", rules);
    for (const row of grid) b82.Utilities.checkArray("grid row", row);
    for (const rule of rules) validateTileRule_(rule);
    const result = grid.map((row) => row.slice());
    for (const rule of rules) {
      const height = rule.match.length;
      const width = rule.match[0].length;
      const changes = /* @__PURE__ */ new Map();
      for (let row = 0; row <= result.length - height; row++) {
        for (let col = 0; col <= result[row].length - width; col++) {
          if (!matchesTileRule_(result, col, row, rule.match)) continue;
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              const symbol = rule.replace[y][x];
              if (symbol === null) continue;
              const key = `${row + y},${col + x}`;
              const previous = changes.get(key);
              if (previous && previous.symbol !== symbol) {
                b82.Utilities.fatal(`Conflicting tile rule replacements at ${key}.`);
              }
              changes.set(key, { row: row + y, col: col + x, symbol });
            }
          }
        }
      }
      for (const change of changes.values()) {
        result[change.row][change.col] = change.symbol;
      }
    }
    return result;
  };
  function validateTileRule_(rule) {
    b82.Utilities.checkObject("rule", rule);
    const match = rule.match;
    const replace = rule.replace;
    b82.Utilities.checkArray("rule.match", match);
    b82.Utilities.checkArray("rule.replace", replace);
    const width = match[0]?.length;
    b82.Utilities.assert(
      match.length > 0 && width > 0 && replace.length === match.length,
      "Tile rules require nonempty match and replace grids of the same size."
    );
    for (const pattern of [match, replace]) {
      for (const row of pattern) {
        b82.Utilities.checkArray("rule row", row);
        b82.Utilities.assert(row.length === width, "Tile rule rows must have the same width.");
        for (const symbol of row) {
          b82.Utilities.assert(
            symbol === null || typeof symbol === "string",
            "Tile rule cells must be strings or null."
          );
        }
      }
    }
  }
  function matchesTileRule_(grid, col, row, pattern) {
    for (let y = 0; y < pattern.length; y++) {
      if (col + pattern[y].length > grid[row + y].length) return false;
      for (let x = 0; x < pattern[y].length; x++) {
        const symbol = pattern[y][x];
        if (symbol !== null && symbol !== grid[row + y][col + x]) return false;
      }
    }
    return true;
  }
  b82.Tilemap.validateTilemap = function(mapText) {
    b82.Utilities.checkString("text", mapText);
    const map = b82.Tilemap.load(mapText);
    if (!Array.isArray(map) || !Array.isArray(map[0])) {
      return false;
    }
    if (!Array.isArray(map[0][0]) || map[0][0].length <= 3) {
      return false;
    }
    return true;
  };
  b82.Tilemap.createFromArray = function(grid, tilePattern, defaultTilePattern = null, colourOverrides = null) {
    b82.Utilities.checkArray("grid", grid);
    b82.Utilities.checkObject("tilePattern", tilePattern);
    if (colourOverrides !== null) b82.Utilities.checkArray("colourOverrides", colourOverrides);
    if (defaultTilePattern !== null) {
      b82.Utilities.checkObject("defaultTilePattern", defaultTilePattern);
    }
    if (null === defaultTilePattern) {
      defaultTilePattern = b82.Tilemap.getDefaultTile();
    }
    defaultTilePattern = b82.Tilemap.normaliseTile(defaultTilePattern);
    const defaultType = defaultTilePattern[b82.Tilemap.MAP_AUTOTILE]?.type;
    const tilemap = [];
    b82.Random.setSeed(grid[0].join(""));
    for (let y = 0; y < grid.length; y++) {
      tilemap[y] = [];
      for (let x = 0; x < grid[y].length; x++) {
        tilemap[y][x] = [...defaultTilePattern];
        if (!tilePattern[grid[y][x]]) continue;
        const tile = tilePattern[grid[y][x]];
        let tileId = tile.t;
        let autotileMask = null;
        let autotileColours = null;
        if (autotileType_(tileId)) {
          const autotile = pickAutotile(x, y, grid, tileId, (cell2) => tilePattern[cell2] ? autotileType_(tilePattern[cell2].t) : defaultType);
          tileId = autotile.tileId;
          autotileMask = autotile.mask;
          autotileColours = autotile.colours;
        }
        if (Array.isArray(tileId)) {
          tileId = b82.Random.pickWeighted(tileId);
        }
        const baseFg = tile.fg ?? 15;
        const baseBg = tile.bg ?? 0;
        const colours = tile.colours ?? tile.colors;
        const variant = autotileMask === null ? void 0 : colours?.[autotileMask];
        const cell = colourOverrides?.[y]?.[x];
        let fg = resolveAutotileColour_("fg", baseFg, autotileColours, variant, cell);
        if (Array.isArray(fg)) {
          fg = b82.Random.pickWeighted(fg);
        }
        let bg = resolveAutotileColour_("bg", baseBg, autotileColours, variant, cell);
        if (Array.isArray(bg)) {
          bg = b82.Random.pickWeighted(bg);
        }
        tilemap[y][x] = [
          tileId,
          fg,
          bg,
          tile.coll || false,
          tile.data || {},
          autotileMask,
          autotileMask === null ? null : {
            type: autotileType_(tile.t),
            fg: baseFg,
            bg: baseBg,
            // Missing overrides inherit; explicit null resets to base colours.
            colours: colours ?? null,
            cell: cell === void 0 ? {} : cell
          }
        ];
      }
    }
    if (defaultType) refreshAutotiles_(tilemap);
    return tilemap;
  };
  function resolveAutotileColour_(channel, base, autotile, variant, cell) {
    let value = autotile?.[channel] ?? base;
    for (const override of [variant, cell]) {
      if (override === null) value = base;
      else if (override?.[channel] !== void 0) value = override[channel] ?? base;
    }
    return value;
  }
  b82.Tilemap.addAutotileSet = function(name, tileSet) {
    b82.Utilities.checkString("name", name);
    b82.Utilities.checkObject("tileSet", tileSet);
    if (autotileSets[name]) {
      b82.Utilities.fatal(`Autotile tile set with name ${name} already exists.`);
    }
    autotileSets[name] = normaliseAutotileSet(tileSet);
  };
  b82.Tilemap.getAutotileSet = function(name) {
    b82.Utilities.checkString("name", name);
    if (!autotileSets[name]) {
      b82.Utilities.fatal(`Autotile tile set with name ${name} does not exist.`);
    }
    return { ...autotileSets[name] };
  };
  function pickAutotile(col, row, grid, name = null, getType = (value) => value) {
    const tileType = name.substring(5);
    if (!autotileSets[tileType]) {
      b82.Utilities.fatal("Autotile tile type not found: " + tileType);
    }
    const autotileSet = autotileSets[tileType];
    const mask = computeBitmask(
      grid,
      col,
      row,
      autotileSet.edgeMode || "open",
      getType
    );
    return { tileId: autotileSet.tiles[mask], mask, colours: (autotileSet.colours ?? autotileSet.colors)?.[mask] };
  }
  ;
  function normaliseAutotileSet(tileSet) {
    if (!tileSet.tiles) {
      b82.Utilities.fatal("Autotile tile set must include a tiles object. eg { tiles: { 0: 1, 1: 2, ... } }");
    }
    const defaultTileSet = autotileSets["solid"];
    const normalisedTileSet = {
      edgeMode: tileSet.edgeMode || "open",
      // Keep one canonical spelling internally; accept both at the API boundary.
      colours: tileSet.colours ?? tileSet.colors,
      tiles: {}
    };
    for (let i = 0; i < 16; i++) {
      if (typeof tileSet.tiles[i] === "undefined") {
        normalisedTileSet.tiles[i] = defaultTileSet.tiles[i];
      } else {
        normalisedTileSet.tiles[i] = tileSet.tiles[i];
      }
    }
    return normalisedTileSet;
  }
  function computeBitmask(grid, col, row, edgeMode = "open", getType = (value) => value) {
    let bitmask = 0;
    const tileId = getType(grid[row][col]);
    if (matchesTile(grid, col, row - 1, tileId, edgeMode, getType)) bitmask += 1;
    if (matchesTile(grid, col + 1, row, tileId, edgeMode, getType)) bitmask += 2;
    if (matchesTile(grid, col, row + 1, tileId, edgeMode, getType)) bitmask += 4;
    if (matchesTile(grid, col - 1, row, tileId, edgeMode, getType)) bitmask += 8;
    return bitmask;
  }
  function matchesTile(grid, col, row, tileId, edgeMode, getType = (value) => value) {
    if (edgeMode === "wrap") {
      row = (row + grid.length) % grid.length;
      col = (col + grid[row].length) % grid[row].length;
    }
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
      if (edgeMode === "connect") {
        return true;
      }
      return false;
    }
    return getType(grid[row][col]) === tileId;
  }
})(b8);
(function(b82) {
  b82.TextRenderer = {};
  const charMap = [];
  const BOX_STYLES_ = {
    plain: {
      fill: true,
      borders: false,
      borderChar: null
    },
    border: {
      fill: true,
      borderChar: b82.CONFIG.BORDER_CHAR
    },
    round: {
      invertBorder: true,
      fill: true,
      borders: {
        NW: 18,
        NE: 19,
        SW: 36,
        SE: 37,
        V: 1,
        H: 1
      }
    }
  };
  b82.TextRenderer.fonts_ = {};
  b82.TextRenderer.curFont_ = null;
  b82.TextRenderer.curTiles_ = null;
  b82.TextRenderer.curVfx_ = null;
  b82.TextRenderer.prepareCharMap = function() {
    let charString = [...b82.CONFIG.CHRS];
    for (let i = 0; i < charString.length; i++) {
      charMap.push(charString[i].charCodeAt(0));
    }
  };
  b82.TextRenderer.initAsync = async function() {
    b82.Utilities.log("b8.TextRenderer init.");
    b82.TextRenderer.curFont_ = await b82.TextRenderer.loadFontAsync("default-thin", b82.CONFIG.FONT_DEFAULT, 0.5, 1);
    b82.TextRenderer.curTiles_ = await b82.TextRenderer.loadFontAsync("tiles", b82.CONFIG.FONT_TILES);
    b82.TextRenderer.curActors_ = await b82.TextRenderer.loadFontAsync("actors", b82.CONFIG.FONT_ACTORS);
    b82.TextRenderer.curVfx_ = await b82.TextRenderer.loadFontAsync("vfx", b82.CONFIG.FONT_VFX);
    b82.TextRenderer.prepareCharMap();
  };
  b82.TextRenderer.loadFontAsync = async function(fontName, fontImageFile, tileSizeWidthMultiplier = 1, tileSizeHeightMultiplier = 1, options = {}) {
    b82.Utilities.checkString("fontName", fontName);
    b82.Utilities.checkString("fontImageFile", fontImageFile);
    const font = new b82.TextRendererFont(fontName, fontImageFile, tileSizeWidthMultiplier, tileSizeHeightMultiplier, options);
    await font.initAsync();
    b82.TextRenderer.fonts_[fontName] = font;
    return font;
  };
  b82.TextRenderer.setFont = function(fontName) {
    const font = b82.TextRenderer.getFontByName(fontName);
    if (font) {
      b82.TextRenderer.curFont_ = font;
    }
  };
  b82.TextRenderer.getFont = function() {
    return b82.TextRenderer.curFont_;
  };
  b82.TextRenderer.setTileFont = function(fontName) {
    const font = b82.TextRenderer.getFontByName(fontName);
    if (font) {
      b82.TextRenderer.curTiles_ = font;
    }
  };
  b82.TextRenderer.getFontByName = function(fontName) {
    b82.Utilities.checkString("fontName", fontName);
    const font = b82.TextRenderer.fonts_[fontName];
    if (!font) {
      b82.Utilities.fatal(`setFont(): font not found: ${fontName}`);
      return;
    }
    return font;
  };
  b82.TextRenderer.print = function(text, font = null, maxWidth = -1) {
    b82.TextRenderer.printFont_ = font || b82.TextRenderer.curFont_;
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("maxWidth", maxWidth);
    if (font !== null) b82.Utilities.checkObject("font", font);
    text = b82.TextRenderer.wrapText(text, maxWidth, font);
    let col = b82.Core.drawState.cursorCol;
    let row = b82.Core.drawState.cursorRow;
    b82.TextRenderer.origFgColor_ = b82.Core.drawState.fgColor;
    b82.TextRenderer.origBgColor_ = b82.Core.drawState.bgColor;
    b82.TextRenderer.origFont_ = b82.TextRenderer.printFont_;
    const colInc = b82.TextRenderer.printFont_.getCharColCount();
    const rowInc = b82.TextRenderer.printFont_.getCharRowCount();
    const initialCol = col;
    for (let i = 0; i < text.length; i++) {
      i = processEscapeSeq_(text, i);
      const ch = text.charCodeAt(i);
      if (ch === 10) {
        col = initialCol;
        row += rowInc;
      } else {
        const chIndex = charMap.indexOf(ch);
        if (chIndex >= 0) {
          put_(
            chIndex,
            col,
            row,
            b82.Core.drawState.fgColor,
            b82.Core.drawState.bgColor,
            b82.TextRenderer.printFont_
          );
          col += colInc;
        }
      }
    }
    b82.Core.drawState.cursorCol = col;
    b82.Core.drawState.cursorRow = row;
    b82.Core.drawState.fgColor = b82.TextRenderer.origFgColor_;
    b82.Core.drawState.bgColor = b82.TextRenderer.origBgColor_;
    b82.Renderer.markDirty();
  };
  b82.TextRenderer.printTypewriter = async function(text, maxWidth = -1, delay = 0.05, font = null) {
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("maxWidth", maxWidth);
    b82.Utilities.checkNumber("delay", delay);
    const startCol = b82.col();
    const startRow = b82.row();
    text = b82.TextRenderer.wrapText(text, maxWidth);
    for (let i = 0; i <= text.length; i++) {
      if (b82.CONFIG.PRINT_ESCAPE_START && text.substring(i, i + b82.CONFIG.PRINT_ESCAPE_START.length) === b82.CONFIG.PRINT_ESCAPE_START) {
        const endPos = text.indexOf(b82.CONFIG.PRINT_ESCAPE_END, i + b82.CONFIG.PRINT_ESCAPE_START.length);
        if (endPos >= 0) {
          i = endPos + b82.CONFIG.PRINT_ESCAPE_END.length;
        }
      }
      const c2 = text.charCodeAt(i);
      b82.Core.setCursorLocation(startCol, startRow);
      b82.TextRenderer.print(text.substring(0, i), font);
      if (c2 !== 32) {
        await b82.Async.wait(delay);
      }
    }
  };
  b82.TextRenderer.printCentered = function(text, width, font = null) {
    b82.TextRenderer.printFont_ = font || b82.TextRenderer.curFont_;
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("width", width);
    if (!text) {
      return;
    }
    const col = b82.Core.drawState.cursorCol;
    const rowInc = b82.TextRenderer.printFont_.getCharRowCount();
    text = text.split("\n");
    if (text[text.length - 1] === "") text.pop();
    for (let i = 0; i < text.length; i++) {
      const textWidth = b82.TextRenderer.measure(text[i]).cols;
      const tempCol = col + (width - textWidth) / 2;
      b82.Core.drawState.cursorCol = tempCol;
      b82.TextRenderer.print(text[i], font, width);
      b82.Core.drawState.cursorRow += rowInc;
    }
    b82.Core.drawState.cursorCol = col;
  };
  b82.TextRenderer.printRight = function(text, width, font = null) {
    b82.TextRenderer.printFont_ = font || b82.TextRenderer.curFont_;
    b82.Utilities.checkString("text", text);
    b82.Utilities.checkNumber("width", width);
    if (!text) {
      return;
    }
    const col = b82.Core.drawState.cursorCol;
    const rowInc = b82.TextRenderer.printFont_.getCharRowCount();
    text = b82.TextRenderer.wrapText(text, width);
    text = text.split("\n");
    if (text[text.length - 1] === "") text.pop();
    for (let i = 0; i < text.length; i++) {
      let textWidth = b82.TextRenderer.measure(text[i]).cols;
      const tempCol = col + width - textWidth;
      b82.Core.drawState.cursorCol = tempCol;
      b82.TextRenderer.print(text[i], font, width);
      b82.Core.drawState.cursorRow += rowInc;
    }
    b82.Core.drawState.cursorCol = col;
  };
  b82.TextRenderer.printChar = function(ch, n, font = null) {
    if (n === void 0 || isNaN(n)) {
      n = 1;
    }
    b82.Utilities.checkNumber("ch", ch);
    b82.Utilities.checkNumber("n", n);
    if (b82.Core.drawState.cursorCol < 0 || b82.Core.drawState.cursorRow < 0 || b82.Core.drawState.cursorCol >= b82.CONFIG.SCREEN_COLS || b82.Core.drawState.cursorRow >= b82.CONFIG.SCREEN_ROWS) {
      return;
    }
    while (n-- > 0) {
      put_(
        ch,
        b82.Core.drawState.cursorCol,
        b82.Core.drawState.cursorRow,
        b82.Core.drawState.fgColor,
        b82.Core.drawState.bgColor,
        font
      );
      b82.Core.drawState.cursorCol++;
    }
    b82.Renderer.markDirty();
  };
  b82.TextRenderer.spr = function(ch, x, y, font = null, direction = 0) {
    b82.Utilities.checkNumber("ch", ch);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkInt("direction", direction);
    if (font !== null) b82.Utilities.checkObject("font", font);
    putxy_(
      ch,
      x,
      y,
      b82.Core.drawState.fgColor,
      b82.Core.drawState.bgColor,
      font,
      direction
    );
  };
  b82.TextRenderer.sprRotated = function(ch, x, y, degrees) {
    const font = b82.TextRenderer.curTiles_;
    const width = font.getCharWidth();
    const height = font.getCharHeight();
    const ctx = b82.Core.offCtx;
    if (degrees % 360 === 0) {
      b82.TextRenderer.spr(ch, x, y);
      return;
    }
    ctx.save();
    try {
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(x) + width / 2, Math.round(y) + height / 2);
      ctx.rotate(degrees % 360 * Math.PI / 180);
      ctx.translate(-width / 2, -height / 2);
      b82.TextRenderer.spr(ch, 0, 0);
    } finally {
      ctx.restore();
    }
  };
  b82.TextRenderer.drawText = function(x, y, text, fontName) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkString("text", text);
    if (fontName) {
      b82.Utilities.checkString("fontName", fontName);
    }
    const x0 = x;
    const font = fontName ? b82.TextRenderer.fonts_[fontName] || b82.TextRenderer.curFont_ : b82.TextRenderer.curFont_;
    if (!font) {
      b82.Utilities.warn(`Requested font '${fontName}' not found: not drawing text.`);
      return;
    }
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      if (ch === 10) {
        x = x0;
        y += font.getCharHeight();
      } else {
        const chIndex = charMap.indexOf(ch);
        if (chIndex < 0) {
          continue;
        }
        putxy_(
          chIndex,
          x,
          y,
          b82.Core.drawState.fgColor,
          b82.Core.drawState.bgColor,
          font
        );
        x += font.getCharWidth();
      }
    }
  };
  b82.TextRenderer.measure = function(text, font = null) {
    b82.Utilities.checkString("text", text);
    font = font || b82.TextRenderer.curFont_;
    if ("" === text) {
      return { cols: 0, rows: 0 };
    }
    let rows = 1;
    let thisLineWidth = 0;
    let cols = 0;
    for (let i = 0; i < text.length; i++) {
      i = processEscapeSeq_(text, i, true);
      const ch = text.charCodeAt(i);
      if (ch === 10) {
        rows++;
        thisLineWidth = 0;
      } else {
        ++thisLineWidth;
        cols = Math.max(cols, thisLineWidth);
      }
    }
    cols = cols * font.getCharColCount();
    rows = rows * font.getCharRowCount();
    return { cols, rows };
  };
  b82.TextRenderer.printRect = function(width, height, ch) {
    b82.Utilities.checkNumber("width", width);
    b82.Utilities.checkNumber("height", height);
    b82.Utilities.checkNumber("ch", ch);
    const startCol = b82.Core.drawState.cursorCol;
    const startRow = b82.Core.drawState.cursorRow;
    for (let i = 0; i < height; i++) {
      b82.Core.drawState.cursorCol = startCol;
      b82.Core.drawState.cursorRow = startRow + i;
      b82.TextRenderer.printChar(ch, width);
    }
    b82.Core.drawState.cursorCol = startCol;
    b82.Core.drawState.cursorRow = startRow;
  };
  b82.TextRenderer.printBox = function(width, height, fill = true, borderChar = b82.CONFIG.BORDER_CHAR) {
    b82.Utilities.checkNumber("width", width);
    b82.Utilities.checkNumber("height", height);
    b82.Utilities.checkBoolean("fill", fill);
    const borders = resolveBorders_(borderChar);
    b82.TextRenderer.drawBox(width, height, fill, borders);
  };
  b82.TextRenderer.drawBox = function(width, height, fill = true, borders = {}, fillChar = 0, options = {}) {
    const startCol = b82.Core.drawState.cursorCol;
    const startRow = b82.Core.drawState.cursorRow;
    const oldFg = b82.Core.drawState.fgColor;
    const oldBg = b82.Core.drawState.bgColor;
    const borderFg = options.invertBorder ? oldBg : oldFg;
    const borderBg = options.invertBorder ? oldFg : oldBg;
    const fillFg = options.invertFill ? oldBg : oldFg;
    const fillBg = options.invertFill ? oldFg : oldBg;
    const north = borders.N ?? borders.H;
    const south = borders.S ?? borders.H;
    const east = borders.E ?? borders.V;
    const west = borders.W ?? borders.V;
    for (let i = 0; i < height; i++) {
      b82.Core.drawState.cursorCol = startCol;
      b82.Core.drawState.cursorRow = startRow + i;
      if (i === 0) {
        b82.color(borderFg, borderBg);
        b82.TextRenderer.printChar(borders.NW);
        b82.TextRenderer.printChar(north, width - 2);
        b82.TextRenderer.printChar(borders.NE);
      } else if (i === height - 1) {
        b82.color(borderFg, borderBg);
        b82.TextRenderer.printChar(borders.SW);
        b82.TextRenderer.printChar(south, width - 2);
        b82.TextRenderer.printChar(borders.SE);
      } else {
        b82.color(borderFg, borderBg);
        b82.TextRenderer.printChar(west);
        if (fill && width > 2) {
          b82.color(fillFg, fillBg);
          b82.TextRenderer.printChar(fillChar, width - 2);
        } else {
          b82.Core.drawState.cursorCol += width - 2;
        }
        b82.color(borderFg, borderBg);
        b82.TextRenderer.printChar(east);
      }
    }
    b82.color(oldFg, oldBg);
    b82.Core.drawState.cursorCol = startCol;
    b82.Core.drawState.cursorRow = startRow;
  };
  b82.TextRenderer.printStyledBox = function(width, height, options = {}) {
    const style = resolveBoxStyle_(options.style || "plain");
    const fill = options.fill ?? style.fill;
    const fillChar = options.fillChar ?? style.fillChar;
    const borders = options.borders ?? style.borders;
    const invertBorder = options.invertBorder ?? style.invertBorder;
    const invertFill = options.invertFill ?? style.invertFill;
    if (borders === false || borders == null) {
      b82.TextRenderer.printRect(width, height, fillChar);
      return;
    }
    b82.TextRenderer.drawBox(
      width,
      height,
      fill,
      resolveBorders_(borders),
      fillChar,
      {
        invertBorder,
        invertFill
      }
    );
  };
  b82.TextRenderer.wrapText = function(text, maxWidth, font = null) {
    font = font || b82.TextRenderer.curFont_;
    if (maxWidth <= 0) return text;
    const lines = text.split("\n");
    const wrappedLines = [];
    for (const line of lines) {
      const words = line.split(" ");
      let wrappedLine = "";
      for (const word of words) {
        const lineWidth = b82.TextRenderer.measure((wrappedLine + word).trim()).cols;
        if (lineWidth > maxWidth) {
          wrappedLines.push(wrappedLine.trim());
          wrappedLine = "";
        }
        wrappedLine += word + " ";
      }
      wrappedLines.push(wrappedLine.trim());
    }
    return wrappedLines.join("\n");
  };
  const put_ = function(ch, col, row, fgColor, bgColor, font = null, direction = 0) {
    const x = Math.round(col * b82.CONFIG.CHR_WIDTH);
    const y = Math.round(row * b82.CONFIG.CHR_HEIGHT);
    putxy_(ch, x, y, fgColor, bgColor, font, direction);
  };
  const putxy_ = function(ch, x, y, fgColor, bgColor, font = null, direction = 0) {
    font = font || b82.TextRenderer.curTiles_;
    const colCount = font.getColCount();
    const chrW = font.getCharWidth();
    const chrH = font.getCharHeight();
    const fontRow = Math.floor(ch / colCount);
    const fontCol = ch % colCount;
    x = Math.round(x);
    y = Math.round(y);
    if (!font.multicolor_ && bgColor >= 0) {
      b82.Core.offCtx.fillStyle = b82.Core.getColorHex(bgColor);
      b82.Core.offCtx.fillRect(x, y, chrW, chrH);
    }
    if (!font.multicolor_ && b82.CONFIG.SCREEN_COLORS === 1 && bgColor === fgColor) {
      return;
    }
    if (direction > 0) b82.Core.offCtx.save();
    try {
      if (direction > 0) {
        const flipH = (direction & 1) !== 0;
        const flipV = (direction & 2) !== 0;
        const translateX = flipH ? chrW : 0;
        const translateY = flipV ? chrH : 0;
        b82.Core.offCtx.translate(x + translateX, y + translateY);
        const scaleX = flipH ? -1 : 1;
        const scaleY = flipV ? -1 : 1;
        b82.Core.offCtx.scale(scaleX, scaleY);
        x = 0;
        y = 0;
      }
      const color = font.multicolor_ ? 0 : b82.Utilities.clamp(fgColor, 0, b82.CONFIG.COLORS.length - 1);
      const img = font.getImageForColor(color);
      b82.Core.offCtx.drawImage(
        img,
        fontCol * chrW,
        fontRow * chrH,
        chrW,
        chrH,
        x,
        y,
        chrW,
        chrH
      );
    } finally {
      if (direction > 0) b82.Core.offCtx.restore();
    }
    b82.Renderer.markDirty();
  };
  const processEscapeSeq_ = function(text, startPos, pretend = false) {
    const startSeq = b82.CONFIG.PRINT_ESCAPE_START;
    const endSeq = b82.CONFIG.PRINT_ESCAPE_END;
    if (!startSeq || !endSeq) {
      return startPos;
    }
    if (text.substring(startPos, startPos + startSeq.length) != startSeq) {
      return startPos;
    }
    const endPos = text.indexOf(endSeq, startPos + startSeq.length);
    if (!pretend) {
      const command = text.substring(startPos + startSeq.length, endPos);
      runEscapeCommand_(command);
    }
    return endPos + endSeq.length;
  };
  const runEscapeCommand_ = function(command) {
    if (command.indexOf(",") > 0) {
      const parts = command.split(",");
      for (const part of parts) runEscapeCommand_(part);
      return;
    }
    command = command.trim();
    if (command === "") {
      return;
    }
    const verb = command[0].toLowerCase();
    const arg = command.substring(1);
    const argNum = 1 * arg;
    switch (verb) {
      // Set foreground color.
      case "f":
      case "c":
        b82.Core.drawState.fgColor = arg !== "" ? argNum : b82.TextRenderer.origFgColor_;
        break;
      // Set background color.
      case "b":
        b82.Core.drawState.bgColor = arg !== "" ? argNum : b82.TextRenderer.origBgColor_;
        break;
      // Change font.
      case "t":
        b82.TextRenderer.printFont_ = b82.TextRenderer.getFontByName(arg);
        break;
      // Reset state.
      case "z":
        b82.Core.drawState.fgColor = b82.TextRenderer.origFgColor_;
        b82.Core.drawState.bgColor = b82.TextRenderer.origBgColor_;
        b82.TextRenderer.printFont_ = b82.TextRenderer.origFont_ || b82.TextRenderer.fonts_["default"];
        break;
      default:
        b82.Utilities.warn("Unknown b8 print escape command: " + command);
    }
  };
  b82.TextRenderer.regenColors = function() {
    Object.values(b82.TextRenderer.fonts_).forEach((f) => f.regenColors());
  };
  function resolveBorders_(border) {
    if (typeof border === "number") {
      b82.Utilities.checkInt("border", border);
      return fromBorderChar_(border);
    }
    b82.Utilities.checkObject("border", border);
    b82.Utilities.assert(!Array.isArray(border), "Border definitions must be objects, not arrays.");
    return border;
  }
  function fromBorderChar_(borderChar) {
    const colCount = b82.TextRenderer.curTiles_.getColCount();
    return {
      NW: borderChar,
      NE: borderChar + 2,
      SW: borderChar + colCount + colCount,
      SE: borderChar + colCount + colCount + 2,
      V: borderChar + colCount,
      H: borderChar + 1
    };
  }
  function resolveBoxStyle_(styleName) {
    const style = BOX_STYLES_[styleName] || BOX_STYLES_.plain;
    return {
      fill: style.fill ?? true,
      fillChar: style.fillChar ?? 0,
      invertBorder: !!style.invertBorder,
      invertFill: !!style.invertFill,
      borders: style.borders ?? (style.borderChar != null ? resolveBorders_(style.borderChar) : null)
    };
  }
})(b8);
(function(b82) {
  b82.Textmode = {};
  b82.Textmode.load = async function(data) {
    return b82.Tilemap.load(data);
  };
  b82.Textmode.draw = async function(tilemap, tileXOffset = 0, tileYOffset = 0, width = null, height = null) {
    return b82.Tilemap.draw(tilemap, tileXOffset, tileYOffset, width, height);
  };
})(b8);
(function(b82) {
  b82.TextRendererFont = class {
    /**
     * Constructs a font. NOTE: after construction, you must call await initAsync() to
     * initialize the font.
     *
     * @param {string} fontName - The name of the font.
     * @param {string} fontImageFile - The URL of the image file for the font.
     * @param {number} [tileWidthMultiplier=1] - The tile width multiplier for the font.
     * @param {number} [tileHeightMultiplier=1] - The tile height multiplier for the font.
     * @param {Object} [options={}] - Font loading options.
     * @param {boolean} [options.multicolor=false] - Use one palette-matched image with its original alpha transparency.
     */
    constructor(fontName, fontImageFile, tileWidthMultiplier = 1, tileHeightMultiplier = 1, options = {}) {
      b82.Utilities.checkString("fontName", fontName);
      b82.Utilities.checkString("fontImageFile", fontImageFile);
      b82.Utilities.checkObject("options", options);
      b82.Utilities.checkBoolean("options.multicolor", options.multicolor ?? false);
      this.fontName_ = fontName;
      this.fontImageFile_ = fontImageFile;
      this.origImg_ = null;
      this.multicolor_ = options.multicolor ?? false;
      this.chrImages_ = [];
      this.imageWidth_ = 0;
      this.imageHeight_ = 0;
      this.colCount_ = 0;
      this.rowCount_ = 0;
      this.charWidth_ = 0;
      this.charHeight_ = 0;
      this.charColCount_ = 0;
      this.charRowCount_ = 0;
      this.tileWidthMultiplier_ = tileWidthMultiplier;
      this.tileHeightMultiplier_ = tileHeightMultiplier;
    }
    /**
     * Sets up this font from an image containing a regular grid of frames.
     * Frame size is the engine character size multiplied by the supplied size
     * multipliers; the image dimensions determine its row and column counts.
     *
     * @returns {Promise<void>}
     */
    async initAsync() {
      this.origImg_ = await b82.Image.loadImageAsync(this.fontImageFile_);
      const imageCharWidth = b82.CONFIG.CHR_WIDTH * this.tileWidthMultiplier_;
      const imageCharHeight = b82.CONFIG.CHR_HEIGHT * this.tileHeightMultiplier_;
      b82.Utilities.assert(
        this.origImg_.width % imageCharWidth === 0 && this.origImg_.height % imageCharHeight === 0,
        `Font ${this.fontName_}: image ${this.fontImageFile_} has dimensions ${this.origImg_.width}x${this.origImg_.height}.`
      );
      if (!this.multicolor_) {
        this.origImg_ = await b82.Utilities.makeColorTransparent(this.origImg_);
      }
      this.charWidth_ = imageCharWidth;
      this.charHeight_ = imageCharHeight;
      this.imageWidth_ = this.origImg_.width;
      this.imageHeight_ = this.origImg_.height;
      this.colCount_ = this.imageWidth_ / this.charWidth_;
      this.rowCount_ = this.imageHeight_ / this.charHeight_;
      this.charColCount_ = this.tileWidthMultiplier_;
      this.charRowCount_ = this.tileHeightMultiplier_;
      await this.regenColors();
    }
    /**
     * Returns the character width of the font.
     *
     * @returns {number} The width of each character in pixels.
     */
    getCharWidth() {
      return this.charWidth_;
    }
    /**
     * Returns the character height of the font.
     *
     * @returns {number} The height of each character in pixels.
     */
    getCharHeight() {
      return this.charHeight_;
    }
    /**
     * Returns the character width of the font.
     *
     * @returns {number} The width of each character in pixels.
     */
    getCharColCount() {
      return this.charColCount_;
    }
    /**
     * Returns the character height of the font.
     *
     * @returns {number} The height of each character in pixels.
     */
    getCharRowCount() {
      return this.charRowCount_;
    }
    /**
     * Returns the number of rows in the font image.
     *
     * @returns {number} The number of rows in the font image.
     */
    getRowCount() {
      return this.rowCount_;
    }
    /**
     * Returns the number of columns in the font image.
     *
     * @returns {number} The number of columns in the font image.
     */
    getColCount() {
      return this.colCount_;
    }
    /**
     * Returns the image for a given color number, or the single multicolour image.
     *
     * @param {number} colorNumber - The color number.
     * @returns {HTMLCanvasElement} The image for the specified color.
     */
    getImageForColor(colorNumber) {
      return this.chrImages_[this.multicolor_ ? 0 : colorNumber];
    }
    /**
     * Regenerates the color text images.
     *
     * @returns {Promise<void>}
     */
    async regenColors() {
      if (this.multicolor_) {
        const canvas = document.createElement("canvas");
        canvas.width = this.origImg_.width;
        canvas.height = this.origImg_.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(this.origImg_, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const lookup = b82.Image.generateColorLookupTable(b82.CONFIG.COLORS);
        b82.Image.quantiseImageData(pixels, lookup);
        ctx.putImageData(pixels, 0, 0);
        this.chrImages_ = [canvas];
        return;
      }
      this.chrImages_ = [];
      for (let c2 = 0; c2 < b82.CONFIG.COLORS.length; c2++) {
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = this.origImg_.width;
        tempCanvas.height = this.origImg_.height;
        const ctx = tempCanvas.getContext("2d");
        ctx.clearRect(0, 0, this.origImg_.width, this.origImg_.height);
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(this.origImg_, 0, 0, this.origImg_.width, this.origImg_.height);
        ctx.globalCompositeOperation = "source-in";
        ctx.fillStyle = b82.CONFIG.COLORS[c2];
        ctx.fillRect(0, 0, this.origImg_.width, this.origImg_.height);
        if (b82.CONFIG.SCREEN_COLORS === 2) {
          ctx.globalCompositeOperation = "multiply";
          ctx.drawImage(this.origImg_, 0, 0, this.origImg_.width, this.origImg_.height);
        }
        this.chrImages_.push(tempCanvas);
      }
    }
  };
})(b8);
(function(b82) {
  b82.State = b82.State || {};
  let STORAGE_KEY = "";
  document.addEventListener(
    "b8.initComplete",
    function() {
      setStorageKey();
    },
    { once: true }
  );
  function setStorageKey() {
    STORAGE_KEY = `b8.${b82.Utilities.makeUrlPretty(b82.CONFIG.NAME)}.state`;
  }
  function createProxy(target) {
    return new Proxy(
      target,
      {
        /**
         * Get trap for the Proxy.
         * Intercepts property access on the state object.
         *
         * @param {Object} obj - The original object being proxied.
         * @param {string} prop - The property being accessed.
         * @returns {*} - The value of the accessed property.
         */
        get(obj, prop) {
          const value = obj[prop];
          if (typeof value === "object" && value !== null) {
            return createProxy(value);
          }
          return value;
        },
        /**
         * Set trap for the Proxy.
         * Intercepts property updates on the state object.
         *
         * @param {Object} obj - The original object being proxied.
         * @param {string} prop - The property being updated.
         * @param {*} value - The new value to assign to the property.
         * @returns {boolean} - Returns true to indicate the operation was successful.
         */
        set(obj, prop, value) {
          obj[prop] = value;
          b82.Utilities.event("stateChange", { prop, value });
          return true;
        }
      }
    );
  }
  b82.State.save = function(key = STORAGE_KEY) {
    const encoded = b82.Utilities.encodeData(
      {
        time: Date.now(),
        data: b82.data
      }
    );
    localStorage.setItem(key, encoded);
    b82.State.lastSave = Date.now();
  };
  b82.State.reset = function() {
    setStorageKey();
    b82.data = null;
    b82.State.init({});
  };
  b82.State.load = function(key = STORAGE_KEY) {
    const b64 = localStorage.getItem(key);
    if (!b64) {
      b82.Utilities.log("No state found for the given key.");
      return;
    }
    const rawState = b82.Utilities.decodeData(b64);
    if (rawState.data) {
      b82.data = createProxy(rawState.data);
    }
    if (rawState.time) {
      b82.State.lastSave = rawState.time;
    }
  };
  b82.State.init = function(defaults) {
    if (!b82.data) {
      b82.data = createProxy({});
    }
    if (localStorage.getItem(STORAGE_KEY)) {
      b82.State.load();
    }
    b82.data = createProxy(b82.Utilities.deepMergeByIndex(defaults, b82.data));
    b82.Utilities.log("State initialized:", b82.data);
  };
  b82.State.clear = function(key = STORAGE_KEY) {
    b82.Utilities.log("Clearing state...");
    localStorage.removeItem(key);
    b82.data = createProxy({});
  };
})(b8);
(function(b82) {
  b82.Sfx = {};
  b82.Sfx.library = {
    "fx/action/drag": [, 0, 293.6648, 0.1, , , 4, 6, 32, , , , , 1, 1.4, 0.1, , 0.7, 0.1],
    "fx/break/001": [2.1, , 339, 0.02, 0.07, 0.09, 4, 0.2, -7, , , , 0.05, 1, , 0.1, 0.16, 0.45, 0.02, 0.03],
    "fx/break/002": [1.5, , 157, 0.16, , 0, , 0.35, -24, 28, , , , 0.1, , 0.6, , 0.19, 0.01],
    "fx/break/003": [2, , 180, 0.05, 0.03, 0.04, , 2.42, 0.6, , , , , , , , 0.15, 0.39, 0.04],
    "fx/fight/dodge": [1.2, 0.3, 150, 0.05, , 0.05, , , -1, , , , , 4, , , , , 0.02],
    "fx/fight/hit": [5, , 185, , , , 3, 1.6, -7, , , , , , , 0.2, 0.19, 0.1, , 0.38, 985],
    "fx/robot/001": [1.13, , 172, 0.04, 0.18, 0.09, , 0.06, -38, -2.6, -99, , , , 35, , 0.08],
    "fx/robot/002": [1.42, , 61, 0.01, 0.02, 0, 1, 0.21, , , 816, 0.01, 0.05, , -40, , 0.05, 0.71, 0.11],
    "fx/robot/003": [0.9, , 164, 0.04, 0.03, 0.14, , 0.8, 46, 66, , , , , , , , 0.71, 0.08, , 217],
    "fx/robot/004": [, 0.02, 1638, , 0.05, 0.17, 1, , , , 490, 0.09, , , , 0.1, 0.05, 0.5, 0.03],
    "fx/sci-fi/radioactive": [1, 0, 130, 0.02, 0.9, 0.39, 2, 0.8, , , , , 0.13, 0.2, , 0.1, , 0.93, 0.06, 0.28],
    "fx/sci-fi/robot": [1, 0, 847, 0.02, 0.3, 0.9, 1, 1.67, , , -294, 0.04, 0.13, , , , 0.1],
    "fx/sci-fi/teleport": [1, , 85, 0.08, 0.1, 0.01, 1, 4, , -11, 1, 0.07, , 0.1, 101, , 0.05, 0.68, 0.4, 0.12, 1],
    "fx/sci-fi/warp": [3, 0, 713, 0.16, 0.09, 0.24, , 0.6, -29, -16, , , 0.09, 0.5, , , 0.23, 0.75, 0.15, 0.48],
    "fx/sci-fi/beam": [1, 0, 662, 0.82, 0.11, 0.33, 1, 0, , -0.2, , , , 1.2, , 0.26, 0.01],
    "fx/sci-fi/hover": [2, 0, 262.63, 0.1, 0.12, 0.3, 0, 2.4, -0.1, 0, 0, 0, 0.24, 0, 0, 0.1, 0.05, 0.98, 0.07, 0.17, 0],
    "fx/thud/001": [1.5, , 90, , 0.01, 0.03, 4, , , , , , , 9, 50, 0.2, , 0.2, 0.01],
    "fx/thud/002": [1, , 129, 0.01, , 0.15, , , , , , , , 5],
    "fx/machine/buzz": [1, 0, 130.8128, 0.1, 0.1, 0.34, 3, 1.88, , , , , , , , 0.1, , 0.5, 0.04],
    "fx/machine/hum": [1, 0, 63, , 1, , 1, 1.5, , , , , , , , 3.69, 0.08],
    "fx/machine/humm": [1, , 110, 0.03, 0.25, 0.15, 2, 1.32, , , , , 0.07, , -0.1, , 0.11, 0.77],
    "fx/machine/warp": [2, , 128, , 0.12, 0.26, , 4.7, , -1, -62, 0.06, 0.07, , 52, , , 0.66, 0.08],
    "fx/noise/001": [1.27, , 390, 0.01, 0.04, 0.02, 4, 0.71, 4.8, , , , , , , , 0.01, 0.6, 0.06],
    "fx/noise/002": [0.4, , 60, , 0.01, 0, 4, 0.55, 62, 89, -88, 0.06, , , 173, 0.6, , , 0.05],
    "fx/noise/003": [0.2, , 523.2511, 0.1, 3, 3, 4, 0, , , 2250, , 0.04, , 10, 0.01, , 0.82, 1, , 30],
    "fx/random/tone": [2, 0.8, 999, , , , 1, 2, , , , , 1, , , 0.1, 0.2],
    "fx/swoosh/001": [1, , 1500, 0.02, , 0.02, 4, 0.68, 5, , , , 0.01, 0.7, 136, , , , , 0.11],
    "fx/swoosh/002": [1.2, , 585, , 0.02, 0.16, 4, 0.25, , , , , , , , , , 0.55, 0.03],
    "fx/swoosh/003": [0.2, , 836, 0.11, , 0, 4, 0.91, 13, , , , 0.09, 0.1, -39, , , 0.06, 0.07],
    "fx/swoosh/004": [1.2, , 9220, 0.01, , , , 5, , , , , , 9],
    "fx/swoosh/005": [1.5, 0, 150, 0.05, , 0.05, , 1.3, , , , , , 3],
    "fx/swoosh/006": [2, , 12, , , 8e-3, , 1.2, 23, -7, , , 0.05, 0.4, , , 0.15, 0.82, 0.03, 0.28],
    "fx/vehicle/engine": [1.2, 0, 25, 0.05, 0.3, 0.5, 3, 9, -0.01, , , , , , 13, 0.1, 0.2],
    "fx/vehicle/carhorn": [1.8, 0, 250, 0.02, 0.02, 0.2, 2, 2, , , , , 0.02, , , 0.02, 0.01, , , 0.1],
    "fx/vehicle/horn": [2, , 688, 0.02, 0.01, 7e-3, 1, 2.6, , , , , 0.01, , 85, , 0.01, 0.85, 0.03, 0.11, -818],
    "fx/vehicle/truckhorn": [1.5, , 1376, 0.02, 0.01, 7e-3, 1, 2.6, , , , , 0.01, , 85, , 0.01, 0.85, 0.8, 0.11, -818],
    "fx/vehicle/siren": [1.3, 0, 960, , 1, 0.01, , 0.8, -0.01, , -190, 0.5, , 0.05, , , 1],
    "fx/vehicle/submarine": [1.2, 0, 1975, 0.08, 0.56, 0.02, , , -0.4, , -322, 0.56, 0.41, , , , 0.25],
    "fx/vehicle/rocket": [1.5, 0, 941, 0.8, , 0.8, 4, 0.74, -222, , , , , 0.8, , 1],
    "game/coin/001": [1.2, 0, 1675, , 0.06, 0.24, 1, 1.82, , , 837, 0.06],
    "game/coin/002": [1.2, 0, 523.2511, 0.01, 0.06, 0.3, 1, 1.82, , , 837, 0.06],
    "game/coin/003": [0.6, 0, 1874, , 0.01, 0.25, 2, 0.76, , , 622, 0.1],
    "game/coin/004": [1, 0, 277, 0.03, 0.04, 0.06, 1, 1.8, 1, , 140, 0.06, 0.04, , , 0.1, , 0.99, 0.03],
    "game/collect/001": [1.1, 0, 450, , 0.01, 0.13, , 2.7, , -9.5, 500, 0.08, , , , , , 0.89],
    "game/collect/002": [1.05, , 10, 0.08, 0.07, 0.24, 2, 1.03, , , -374, 0.04, 0.09, , , , , 0.72, 0.15, 0.18],
    "game/die/001": [1.5, 0, 537, 0.02, 0.02, 0.22, 1, 1.59, -6.98, 4.97],
    "game/die/002": [1, , 321, 0.01, 0.06, 0.06, 1, 3.8, , -49, , , , 0.3, , , , 0.79, 0.09],
    "game/die/003": [1, 0, 344, 0.01, 0.02, 0.28, 1, 1.4, , , 50, , , , 0.3, 0.2, 0.15, 0.6, 0.06],
    "game/die/004": [0.5, 0, 43, 0.01, , 1, 2, , , , , , , , , 0.02, 0.01],
    "game/jump/001": [1, 0.1, 75, 0.03, 0.08, 0.17, 1, 1.88, 7.83, , , , , 0.4],
    "game/jump/002": [1.2, , 311, 0.03, 0.05, 0.05, , 2.2, , 9, , , 0.02, , 2.7, , , 0.97, 0.05, , 101],
    "game/jump/003": [1.5, , 65, 0.04, 0.1, 0.13, 1, 1.5, , -31, , , , 0.3, , , , 0.99, 0.03],
    "game/jump/004": [, 0, 500, , 0.01, 0.13, , 0.2, 1.7, , -400],
    "game/jump/005": [1, , 341, , 0.14, 0.23, 1, 1.01, 0.9, , -132, 0.03, , 0.1, , 0.1, , 0.52, 0.22],
    "game/jump/006": [0.7, , 1496, 0.09, 0.09, 0.01, 3, 0.14, , , -870, , , , 3.2, 0.2, , 0.31, 0.02],
    "game/powerup/001": [, , 188, 0.03, 0.09, 0.12, 1, 2.4, , 95, , , , , , , , 0.63, 0.08],
    "game/powerup/002": [0.8, 0, 413, 0.03, 0.05, 0.05, , 1.8, , 19, 177, 0.05, , , , , , 0.83, 0.02],
    "game/powerup/003": [0.5, , 643, , 0.1, 0.12, 1, 0.1, , 99, , , , , , , , 0.6, 0.02, , -732],
    "game/powerup/004": [1.18, , 143, 0.05, 0.08, 0.06, , 0.09, 25, 4.1, , , , , , , 0.01, 0.52, 0.09],
    "game/powerup/005": [1, , 18, 0.01, 0.01, 0.21, 1, 0.49, 9.9, , , , , , , , 0.04, 0.95, 0.02],
    "game/powerup/006": [0.5, , 426, 0.01, , 0.05, , 2.54, 49, , 9, 0.1, , , , , , 0.46, 0.15],
    "game/powerup/007": [1, , 158, 0.09, 0.18, 0.03, , 2.53, 11, -58, 63, 0.02, 0.01, 0.5, , , , 0.16],
    "game/powerup/008": [1.2, 0, 539, 0, 0.04, 0.29, 1, 1.92, , , 567, 0.02, 0.02, , , , 0.04],
    "instrument/bass/001": [2, 0, 65, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/bass/002": [2, 0, 73, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/bass/003": [2, 0, 82, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/bass/004": [2, 0, 87, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/bass/005": [2, 0, 97, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/bass/006": [2, 0, 110, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/bass/007": [2, 0, 123, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/bass/008": [2, 0, 130, 0.01, 0.08, 0.2, , 2.6, , , , , , 0.1, , , , 0.61, 0.02, , -1686],
    "instrument/drum/001": [1.5, 0, 86, , , , , 0.7, , , , 0.5, , 6.7, 1, 0.05],
    "instrument/drum/002": [0.7, 0, 270, , , 0.12, 3, 1.65, -2, , , , , 4.5, , 0.02],
    "tone/beep/001": [2, 0, 130, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/beep/002": [2, 0, 146, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/beep/003": [2, 0, 164, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/beep/004": [2, 0, 174, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/beep/005": [2, 0, 195, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/beep/006": [2, 0, 220, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/beep/007": [2, 0, 246, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/beep/008": [2, 0, 261, , 0.1, , 1, 1.5, , , , , , , , 0.1, 0.01],
    "tone/bell/001": [2, 0, 999, , , , , 1.5, , 0.3, -99, 0.1, 1.63, , , 0.11, 0.22],
    "tone/bell/002": [, 0, 1600, 0.13, 0.52, 0.61, 1, 1.1, , , , , , 0.1, , 0.14],
    "tone/bell/random": [2, 0.1, 999, , , , , 1.5, , 0.3, -99, 0.1, 1.63, , , 0.11, 0.22],
    "tone/blip/001": [5, 0, 130, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/blip/002": [3, 0, 146, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/blip/003": [3, 0, 164, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/blip/004": [3, 0, 174, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/blip/005": [3, 0, 195, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/blip/006": [3, 0, 220, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/blip/007": [3, 0, 246, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/blip/008": [3, 0, 261, 0.02, 0.03, 0.02, , 2.8, , , , , , , , , , 0.7, 0.02],
    "tone/bloop/001": [1, , 110, 0.02, , 0.09, 1, 0.61, , , 556, 0.12, , , , 0.3, , , 0.02],
    "tone/bloop/002": [1, 0, 521.25, , 0.02, 0.03, 2, 0, , 0.1, 700, 0.01, , , 1, 0.1],
    "tone/bloop/003": [1.12, , 73, , 0.02, 0.11, 2, 1.18, , -0.1, , , , , , 0.3, , 0.55, 0.05, 0.23],
    "tone/bloop/004": [0.5, , 1368, 0.09, , 0, , 1.11, -76, 9.1, -490, , , , , , , 0.56],
    "tone/bloop/005": [2.03, , 413, , , 0.24, 2, 0.12, , , , , 0.11, , 317, 0.1, 0.13, , , 0.01],
    "tone/bloop/006": [, 0, , 0.01, 0.02, 0.09, , 0.6, 17, -3, , , 0.1, , , , , 0.76, 0.08],
    "tone/bloop/007": [0.3, , 10, 0.06, , 0, 2, 2.3, , , 621, , , , , , , , 0.21, 0.26],
    "tone/bloop/008": [1.5, 0.05, 24, 0.01, 0.02, 0.01, 1, 3.9, -33, 0, 0, 0, 0, 0, 355, 0, 0, 0.65, 0, 0, 0],
    "tone/bloop/009": [2, 0.05, 226, 0, 0.08, 0.13, 0, 3.1, 0, 0, 0, 0, 0, 0, 0, 0.1, 0.02, 0.76, 0.04, 0, 105],
    "tone/bloop/010": [4, 0, 224, 0.02, 0.02, 0.08, 1, 1.7, -13.9, , , , , , 6.7],
    "tone/bloop/011": [1, , 283, 0.02, , 0.11, , 0.38, , , , , 0.07, , , 0.1, 0.08, 0.63, 0.02],
    "tone/bloop/012": [1, 0, 288, 0.05, 0.01, , , 2, -10, , , , , , , , , 0.5, 0.1],
    "tone/bloop/013": [2, 0, 700, 0.01, , 0, , , , , , , , , , , , 0.1, 0.01],
    "tone/bloop/014": [2.21, , 107, 0.02, 0.04, 0.07, , 2.22, 2, 0.9, , , , 0.4, , 0.5, 0.15, 0.42, 0.04],
    "tone/bloop/015": [0.6, 0, 2200, , , 0.04, 3, 2, , , 800, 0.02, , 4.8, , 0.01, 0.1],
    "tone/jingle/001": [1.4, , 183, 0.07, 0.13, 0.34, , 3.3, , , 35, 0.06, 0.07, , , , 0.13, 0.95, 0.27, 0.11],
    "tone/jingle/002": [0.8, , 208, 0.02, 0.21, 0.13, 3, 0.2, , , 40, 0.06, 0.1, , , , , 0.91, 0.2, 0.27],
    "tone/jingle/003": [0.9, , 56, 0.15, 0.46, 0.08, , 1.6, -2, , -137, 0.01, 0.06, , , , 0.09, 0.77, 0.37, 0.13],
    "tone/jingle/004": [0.6, , 269, 0.03, 0.17, 0.41, , 0.2, , 1, 239, 0.08, 0.04, , , , , 0.72, 0.19, 0.43, -720],
    "tone/jingle/005": [1.3, 0, 130.81, 0.32, 0.35, 0.5, 3, 5.2, 0, 1, 50, 0, 0.14, 0, 0, 0, 0, 0.37, 0.04, 0.24, 0],
    "tone/jingle/006": [1, , 525, 0.18, 0.28, 0.17, 1, 1.24, 8.3, -9.7, -151, 0.03, 0.06, , , , , 0.93, 0.02, 0.14],
    "tone/jingle/007": [0.6, , 934, 0.12, 0.38, 0.93, 1, 0.27, , 0.4, -434, 0.08, 0.2, 0.1, , 0.1, 0.17, 0.55, 1, 0.46],
    "tone/jingle/008": [1.4, 0, 20, 0.04, , 0.6, , 1.31, , , -990, 0.06, 0.17, , , 0.04, 0.07],
    "tone/jingle/009": [1.2, 0, 80, 0.3, 0.4, 0.7, 2, 0.1, -0.73, 3.42, -430, 0.09, 0.17, , , , 0.19],
    "tone/jingle/010": [0.5, , 392, 0.06, 0.22, 0.5, 1, 1.85, -0.1, -0.9, 61, 0.05, 0.07, , , 0.1, , 0.96, 0.12],
    "tone/jingle/011": [0.5, , 146, 0.04, 0.23, 0.46, , 0.56, , -3.7, 658, 0.02, 0.15, 0.1, , , , 0.82, 0.13, 0.2],
    "tone/jingle/012": [1, , 284, 0.08, 0.2, 0.25, 1, 3, , , 50, 0.09, 0.06, , , , , 0.6, 0.28, 0.03, -1391],
    "tone/jingle/013": [1.5, , 430, 0.02, 0.12, 0.5, , 0.89, , -3.6, -133, 0.07, 0.13, , , 0.1, , 0.83, 0.23, 0.26],
    "tone/jingle/014": [0.4, , 22, 0.08, 0.22, 0.02, 1, 0.52, -4.2, -9.8, , , 0.14, , -18, 0.2, , , 0.05],
    "tone/jingle/015": [, , 193, 0.04, 0.27, 0.42, 1, 1.71, 2.8, 4.9, , , 0.1, 0.2, , 0.1, , 0.55, 0.27, 0.47],
    "tone/jingle/016": [1.1, , 250, 0.07, 0.24, 0.26, , 2, , 164, 211, 0.07, 0.08, , , 0.1, , 0.75, 0.12, 0.09, 115],
    "tone/jingle/017": [, , 103, 0.04, 0.11, 0.43, 1, 0.77, , , 57, 0.19, 0.05, , , 0.1, , 0.68, 0.24],
    "ui/click/001": [1.5, 0, 900, , 0.01, 0, 1, , -10, , -31, 0.02, , , , , , 1.2, , 0.16, -1448],
    "ui/click/002": [2.5, , 783, , 0.03, 0.02, 1, 2, , , 940, 0.03, , , , , 0.2, 0.6, , 0.06],
    "ui/click/003": [1.5, 0.01, 300, , , 0.02, 3, 0.22, , , -9, 0.2, , , , , , 0.5],
    "ui/click/004": [1, 0, 685, 0.01, 0.03, 0.17, 1, 1.4, , , , , , , , , , 0.63, 0.01, , 420],
    "ui/click/005": [6, , 205, , 0.02, 0, , 1.03, , , , , , , , , 0.12, 0.32],
    "weapon/explode/001": [1.5, 0, 333, 0.01, 0, 0.9, 4, 1.9, , , , , , 0.5, , 0.6],
    "weapon/explode/002": [1.1, 0, 418, 0, 0.02, 0.2, 4, 1.15, -8.5, , , , , 0.7, , 0.1],
    "weapon/explode/003": [1.2, 0, 82, 0.02, , 0.2, 4, 4, , , , , , 0.8, , 0.2, , 0.8, 0.09],
    "weapon/explode/004": [2, 0.2, 72, 0.01, 0.01, 0.2, 4, , , , , , , 1, , 0.5, 0.1, 0.5, 0.02],
    "weapon/explode/005": [2, , 1e3, 0.02, , 0.2, 1, 3, 0.1, , , , , 1, -30, 0.5, , 0.5],
    "weapon/explode/006": [1, , 485, 0.02, 0.2, 0.2, 4, 0.11, -3, 0.1, , , 0.05, 1.1, , 0.4, , 0.57, 0.5],
    "weapon/explode/007": [0.8, , 372, 0.02, 0.02, 0.5, 4, 2.29, 0.2, , , , , 0.6, , 0.6, , 0.7, 0.04, 0.19],
    "weapon/explode/008": [1.05, , 591, 0.03, 0.13, 0.51, 4, 3.02, 0.6, 0.1, , , 0.04, 1.6, , 1, , 0.46, 0.13],
    "weapon/explode/009": [1.99, , 770, 0.03, 0.19, 0.35, , 0.26, , , , , , 2, -50, 0.1, 0.27, 0.48, 0.06],
    "weapon/explode/010": [1.5, , 98, 0.08, 0.18, 0.02, 2, 2.47, 36, 0.5, , , 0.04, 0.1, , 0.9, 0.44, , 0.04],
    "weapon/explode/011": [1, , 400, , 0.03, 0.21, 3, 0.85, 0.5, , , , , 1.8, , 0.5, , 0.97, 0.05],
    "weapon/explode/012": [1, , 485, 0.02, 0.07, 0.03, 4, 0.11, -3, 0.1, , , 0.05, 1.1, , 0.4, , 0.57, 0.09],
    "weapon/explode/013": [, , 30, 0.09, 0.12, 0.35, 4, 3, 4, , , , , 1.3, , 0.6, , 0.36, 0.21],
    "weapon/lazer/001": [1.5, 0, 515, 0.05, 0.07, 0.09, 1, 2.8, , , 302, 0.06, 0.1, , 3.5, 0.1, 0.08, 0.75, 0.04],
    "weapon/lazer/002": [, 0, 925, 0.04, 0.3, 0.6, 1, 0.3, , 6.27, -184, 0.09, 0.17],
    "weapon/lazer/003": [1, , 375, 0.01, 0.06, , 2, 2.3, 18, -10, , , , , 18, , , 0.56, 0.14],
    "weapon/lazer/004": [0.5, , 2e3, , 0.05, 0, , 1.11, -17, , 197, 0.01, , 0.2, , , , , 0.16],
    "weapon/lazer/005": [0.9, , 752, 0.03, 0.01, 0.02, , 1.4, , , -10, 0.01, , , 3.4, , , 0.68, 0.03, , 106],
    "weapon/lazer/006": [1.9, , 221, 0.01, 0.05, 0.06, 1, 3.9, -2, , 116, 0.05, , , , , , 0.65, 0.02, , 452],
    "weapon/lazer/007": [1, , 659, 0.01, 0.04, , 1, 0.4, , -75, 179, 0.06, , , 0.2, , , 0.57],
    "world/footstep/001": [1.1, 0.05, 157, 0.03, 0.04, 0.04, 4, 4.9, 78, -13, 0, 0, 0.07, 0, 0, 0, 0, 0.91, 0.02, 0.33, 0],
    "world/footstep/002": [0.1, 1, 300, 0.05, 0.1, 0.05, 4, 0.2, -100, , -50, 0.07, , 0.5, , 0.4, , , , 0.05],
    "world/footstep/003": [3, , 5, , 0.06, 0.01, 2, 2.25, -19, -79, 409, 0.01, , , 6.6, , 0.2, 0.57, , 0.8],
    "world/nature/frog": [0.5, , 160, 0.03, 0.03, 0.02, , 1.52, -23, 93, 662, 0.02, , , , 0.1, , , 0.07, 0.01],
    "world/nature/dolphin": [0.5, 0, 448, 0.01, 0.1, 0.3, 3, 0.39, -0.5, , , , , , 0.2, 0.1, 0.08],
    "world/nature/whale": [1.2, 0, 1306, 0.8, 0.08, 0.02, 1, , , , , , 0.48, , -0.1, 0.11, 0.25],
    "world/nature/mouse": [1.2, 0, 1e3, 0.02, , 0.01, 2, , 18, , 475, 0.01, 0.01],
    "world/nature/small-dog": [1, , 759, 0.01, , 0.01, 1, 0.97, 15, , , , , , 3.1, , , 0.76, 0.04],
    "world/nature/tweet": [0.7, , 1305, , , 0.03, 1, 0.75, , 23, 694, 0.01, , , 3.9, , , , 0.01],
    "world/water/splash": [2, , 94, 0.07, 0.1, 0.33, 4, 0.6, 1, , , , , 0.1, 1, 0.1, 0.1, 0.45, 0.15],
    "world/water/wave": [1, 0, 40, 0.5, , 1.5, , 11, , , , , , 199],
    "world/water/pop": [1, 0, 103, , 0.02, 0.06, , 1.24, -18, 4.4, , , , 0.7, , 0.1, , 0.95, 0.03],
    "world/weather/thunder": [1.2, 0, 471, , 0.09, 0.47, 4, 1.06, -6.7, , , , , 0.9, 61, 0.1, , 0.82, 0.09, 0.13]
  };
  b82.Sfx.play = function(sfx = "") {
    if (!sfx) return;
    b82.Utilities.checkString("sfx", sfx);
    if (!b82.Sfx.library[sfx]) {
      b82.Utilities.fatal(`SFX ${sfx} not found.`);
    }
    b82.Sfx.playFromArray(b82.Sfx.library[sfx]);
  };
  b82.Sfx.playFromArray = function(sfxArray = []) {
    b82.Utilities.checkArray("sfxArray", sfxArray);
    zzfx(...sfxArray);
  };
  b82.Sfx.add = function(sfxName, sfxArray) {
    b82.Utilities.checkString("sfxName", sfxName);
    b82.Utilities.checkArray("sfxArray", sfxArray);
    b82.Sfx.library[sfxName] = sfxArray;
  };
  b82.Sfx.get = function() {
    return Object.keys(b82.Sfx.library);
  };
})(b8);
(function(b82) {
  b82.Scene = {};
  let activeScene = null;
  const sceneList = {};
  b82.Scene.add = function(name, gameObject = null, frameRate = 30) {
    b82.Utilities.checkString("name", name);
    if (gameObject !== null) {
      b82.Utilities.checkObject("gameObject", gameObject);
    }
    b82.Utilities.checkInt("frameRate", frameRate);
    gameObject = gameObject || {};
    const init = gameObject.init || null;
    const update = gameObject.update || null;
    const render = gameObject.render || null;
    sceneList[name] = { init, update, render, frameRate };
  };
  b82.Scene.reset = function() {
    for (const key in sceneList) {
      if (Object.prototype.hasOwnProperty.call(sceneList, key)) {
        delete sceneList[key];
      }
    }
    activeScene = null;
  };
  b82.Scene.set = function(name) {
    b82.Utilities.checkString("name", name);
    if (!sceneList[name]) {
      b82.Utilities.fatal(`Scene "${name}" does not exist.`);
    }
    b82.Core.stopFrame();
    activeScene = name;
    if (b82.Input && typeof b82.Input.onEndFrame === "function") {
      b82.Input.onEndFrame();
    }
    const currentScene = sceneList[name];
    if (currentScene.init) {
      currentScene.init();
    }
    if (activeScene !== name) {
      return;
    }
    if (currentScene.update || currentScene.render) {
      b82.frame(currentScene.render, currentScene.update, currentScene.frameRate);
    }
  };
  b82.Scene.pause = function() {
    b82.frame(null);
  };
  b82.Scene.resume = function() {
    if (!activeScene) {
      return;
    }
    const currentScene = sceneList[activeScene];
    if (currentScene.update || currentScene.render) {
      b82.frame(
        currentScene.render || (() => {
        }),
        currentScene.update || (() => {
        }),
        currentScene.frameRate || 30
      );
    }
  };
  b82.Scene.get = function() {
    return activeScene;
  };
  b82.Scene.getAll = function() {
    return sceneList;
  };
})(b8);
(function(b82) {
  b82.Renderer = {};
  let dirty = false;
  let screenshakeDuration = 0;
  let vignetteGradient = null;
  let scanPattern = null;
  const initCrt = () => {
    if (!b82.Core.realCtx) {
      setTimeout(initCrt, 10);
      return;
    }
    if (!vignetteGradient) {
      vignetteGradient = b82.Core.realCtx.createRadialGradient(
        b82.Core.realCanvas.width / 2,
        b82.Core.realCanvas.height / 2,
        Math.max(b82.Core.realCanvas.width, b82.Core.realCanvas.height) * 0.4,
        b82.Core.realCanvas.width / 2,
        b82.Core.realCanvas.height / 2,
        Math.max(b82.Core.realCanvas.width, b82.Core.realCanvas.height) * 0.9
      );
      vignetteGradient.addColorStop(0, "rgba(255,255,255,0)");
      vignetteGradient.addColorStop(0.7, "rgba(0,0,0,0.5)");
      vignetteGradient.addColorStop(1, "rgba(0,0,0,1)");
    }
    if (!scanPattern) {
      const pat = new OffscreenCanvas(1, 2);
      const patCtx = pat.getContext("2d");
      patCtx.fillStyle = "rgba(0,0,0,0.15)";
      patCtx.fillRect(0, 1, 1, 1);
      patCtx.fillStyle = "rgba(255,255,255,0.0)";
      patCtx.fillRect(0, 0, 1, 1);
      scanPattern = b82.Core.realCtx.createPattern(pat, "repeat");
    }
  };
  document.addEventListener("b8.initComplete", initCrt);
  b82.Renderer.render = function() {
    if (b82.Core.crashed) return;
    b82.Core.realCtx.imageSmoothingEnabled = false;
    let x = 0;
    let y = 0;
    if (screenshakeDuration > 0) {
      let amount = screenshakeDuration * b82.CONFIG.CHR_WIDTH;
      x = Math.round(Math.random() * amount - amount / 2);
      y = Math.round(Math.random() * amount - amount / 2);
      x = b82.Utilities.clamp(x, -6, 6);
      y = b82.Utilities.clamp(y, -6, 6);
      screenshakeDuration -= b82.Core.deltaTime;
    }
    b82.Core.realCtx.globalCompositeOperation = "source-over";
    b82.Core.realCtx.clearRect(
      0,
      0,
      b82.Core.realCanvas.width,
      b82.Core.realCanvas.height
    );
    b82.Core.realCtx.drawImage(
      b82.Core.offCanvas,
      x,
      y,
      b82.Core.realCanvas.width,
      b82.Core.realCanvas.height
    );
    dirty = false;
    b82.CursorRenderer.draw(b82.Core.realCtx);
    applyScanlines();
    applyVignette();
  };
  b82.Renderer.reset = function() {
    dirty = false;
    screenshakeDuration = 0;
  };
  const applyVignette = () => {
    if (!vignetteGradient) return;
    if (!b82.CONFIG.CRT_ENABLE) return;
    b82.Core.realCtx.save();
    b82.Core.realCtx.globalCompositeOperation = "multiply";
    b82.Core.realCtx.fillStyle = vignetteGradient;
    b82.Core.realCtx.fillRect(0, 0, b82.Core.realCanvas.width, b82.Core.realCanvas.height);
    b82.Core.realCtx.restore();
  };
  const applyScanlines = () => {
    if (!scanPattern) return;
    if (!b82.CONFIG.CRT_ENABLE) return;
    b82.Core.realCtx.save();
    b82.Core.realCtx.globalCompositeOperation = "soft-light";
    b82.Core.realCtx.fillStyle = scanPattern;
    b82.Core.realCtx.fillRect(0, 0, b82.Core.realCanvas.width, b82.Core.realCanvas.height);
    b82.Core.realCtx.restore();
  };
  b82.Renderer.shakeScreen = function(durationSeconds = 0.25) {
    b82.Utilities.checkNumber("duration", durationSeconds);
    if (durationSeconds <= 0) {
      b82.Utilities.warn(`Screenshake duration must be positive. Currently: ${durationSeconds}`);
      return false;
    }
    screenshakeDuration = durationSeconds;
    return true;
  };
  b82.Renderer.markDirty = function() {
    if (dirty) {
      return;
    }
    dirty = true;
    setTimeout(b82.Renderer.render, 1);
  };
})(b8);
(function(b82) {
  b82.Random = {};
  let randomSeed = null;
  b82.Random.setSeed = function(seed = null) {
    if (seed === null) seed = Date.now();
    if (typeof seed === "string") {
      seed = seed.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
    }
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    seed >>>= 0;
    randomSeed = seed;
    for (let i = 0; i < 10; i++) {
      b82.Random.num();
    }
  };
  b82.Random.getSeed = function() {
    return randomSeed;
  };
  b82.Random.num = function() {
    const a = 1664525;
    const c2 = 1013904223;
    const m = 4294967296;
    randomSeed = (randomSeed * a + c2) % m;
    return randomSeed / m;
  };
  b82.Random.range = function(min = 0, max = 1) {
    b82.Utilities.checkNumber("min", min);
    b82.Utilities.checkNumber("max", max);
    if (max <= min) {
      const tmp = max;
      max = min;
      min = tmp;
    }
    return min + b82.Random.num() * (max - min);
  };
  b82.Random.int = function(min, max) {
    b82.Utilities.checkInt("min", min);
    b82.Utilities.checkInt("max", max);
    const randomValue = b82.Random.range(min, max);
    return Math.round(randomValue);
  };
  b82.Random.pick = function(array) {
    b82.Utilities.checkArray("array", array);
    const index = b82.Random.int(0, array.length - 1);
    return array[index];
  };
  const weightedArrayCache = /* @__PURE__ */ new Map();
  b82.Random.pickWeighted = function(array, decayFactor = 0.2) {
    b82.Utilities.checkArray("array", array);
    const cacheKey = JSON.stringify(array) + `|${decayFactor}`;
    let weightedArray = weightedArrayCache.get(cacheKey);
    if (!weightedArray) {
      weightedArray = b82.Random.weightedArray(array, decayFactor);
      weightedArrayCache.set(cacheKey, weightedArray);
    }
    return b82.Random.pick(weightedArray);
  };
  b82.Random.shuffleArray = function(array) {
    b82.Utilities.checkArray("array", array);
    array = array.slice();
    for (let i = 0; i < array.length; i++) {
      const j = b82.Random.int(0, array.length - 1);
      const tmp = array[i];
      array[i] = array[j];
      array[j] = tmp;
    }
    return array;
  };
  b82.Random.chance = function(probability) {
    b82.Utilities.checkNumber("probability", probability);
    return b82.Random.num() <= probability / 100;
  };
  b82.Random.weightedArray = function(array, decayFactor = 0.2) {
    b82.Utilities.checkArray("array", array);
    const weightedArray = [];
    for (let i = 0; i < array.length; i++) {
      const count = Math.pow(decayFactor, i) * 10;
      for (let j = 0; j < count; j++) {
        weightedArray.push(array[i]);
      }
    }
    return weightedArray;
  };
  b82.Random.coord2D = function(x, y, seed) {
    let h = 2166136261 ^ seed;
    h = Math.imul(h ^ x, 16777619);
    h = Math.imul(h ^ y, 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 2246822507);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  b82.Random.smooth2D = function(x, y, seed = 0, freq = 1) {
    x *= freq;
    y *= freq;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const v00 = b82.Random.coord2D(ix, iy, seed);
    const v10 = b82.Random.coord2D(ix + 1, iy, seed);
    const v01 = b82.Random.coord2D(ix, iy + 1, seed);
    const v11 = b82.Random.coord2D(ix + 1, iy + 1, seed);
    const u = b82.Math.fade(fx);
    const v = b82.Math.fade(fy);
    const i1 = b82.Math.lerp(v00, v10, u);
    const i2 = b82.Math.lerp(v01, v11, u);
    return b82.Math.lerp(i1, i2, v);
  };
  b82.Random.reset = function() {
    randomSeed = null;
    weightedArrayCache.clear();
    b82.Random.setSeed();
  };
})(b8);
(function(b82) {
  b82.Path = {};
  b82.Path.AnimationMode = {
    LOOP: "loop",
    PINGPONG: "pingpong",
    ONCE: "once"
  };
  const movementMap = {
    U: { dx: 0, dy: -1 },
    D: { dx: 0, dy: 1 },
    L: { dx: -1, dy: 0 },
    R: { dx: 1, dy: 0 }
  };
  b82.Path.parseCode = function(code, startCol = 0, startRow = 0, initialDir = "D") {
    b82.Utilities.checkString("code", code);
    b82.Utilities.checkNumber("startRow", startRow);
    b82.Utilities.checkNumber("startCol", startCol);
    b82.Utilities.checkString("initialDir", initialDir);
    if (initialDir.length !== 1 || !"UDLR".includes(initialDir)) {
      b82.Utilities.fatal("Path.parseCode: initialDir must be one of U, D, L, R");
    }
    let col = startCol;
    let row = startRow;
    let currentDir = initialDir;
    const steps = [];
    const cleaned = _normalizeCode(code);
    let i = 0;
    while (i < cleaned.length) {
      const cmd = cleaned[i];
      if ("UDLR".includes(cmd)) {
        i++;
        const { count, index } = _parseNumber(cleaned, i);
        i = index;
        for (let n = 0; n < count; n++) {
          currentDir = cmd;
          col += movementMap[cmd].dx;
          row += movementMap[cmd].dy;
          _pushStep(steps, col, row, cmd);
        }
        continue;
      }
      if (cmd === "P") {
        i++;
        const { count, index } = _parseNumber(cleaned, i);
        i = index;
        _pushStep(steps, col, row, currentDir, count);
        continue;
      }
      if (cmd === "F") {
        i++;
        const faceDir = cleaned[i];
        if (!"UDLR".includes(faceDir)) {
          b82.Utilities.fatal("F must be followed by U/D/L/R, got: " + faceDir);
        }
        i++;
        const { count, index } = _parseNumber(cleaned, i);
        i = index;
        if (count > 0) currentDir = faceDir;
        _pushStep(steps, col, row, cmd + faceDir, count);
        continue;
      }
      b82.Utilities.fatal(`Invalid path command: ${cmd} in path code: ${code}`);
    }
    return steps;
  };
  b82.Path.validPathSyntax = function(path) {
    if (typeof path !== "string") return false;
    return /^(?:[UDLRP]\d*|F[UDLR]\d*)+$/.test(_normalizeCode(path));
  };
  function _normalizeCode(code) {
    return code.replace(/\s+/g, "").toUpperCase();
  }
  function _parseNumber(cleaned, i) {
    let numStr = "";
    while (i < cleaned.length && /[0-9]/.test(cleaned[i])) {
      numStr += cleaned[i++];
    }
    return { count: numStr ? parseInt(numStr, 10) : 1, index: i };
  }
  function _pushStep(steps, col, row, dir = null, count = 1) {
    for (let n = 0; n < count; n++) {
      steps.push(
        {
          col,
          row,
          dir
        }
      );
    }
  }
})(b8);
(function(b82) {
  b82.Passcodes = {};
  b82.Passcodes.codeLength = 4;
  b82.Passcodes.getCode = function(id) {
    b82.Utilities.checkIsSet("id", id);
    const combined = id + b82.CONFIG.PASSKEY;
    let hash = hashString(combined);
    hash = hash.replace(/[^a-zA-Z]/g, "");
    hash = hash.toUpperCase();
    return hash.substring(0, b82.Passcodes.codeLength);
  };
  b82.Passcodes.listCodes = function(count) {
    for (let l = 0; l < count; l++) {
      const levelCode = b82.Passcodes.getCode(l);
      console.log(`Level ${l + 1} Code: ${levelCode}`);
    }
  };
  b82.Passcodes.checkCode = function(id, code) {
    b82.Utilities.checkIsSet("id", id);
    b82.Utilities.checkString("code", code);
    const generatedCode = b82.Passcodes.getCode(id);
    return generatedCode === code;
  };
  b82.Passcodes.getId = function(code) {
    b82.Utilities.checkString("code", code);
    code = code.toUpperCase();
    for (c = 1; c < 999; c++) {
      if (b82.Passcodes.checkCode(c, code)) {
        return c;
      }
    }
    return null;
  };
  b82.Passcodes.input = async function() {
    const message = "Enter code:";
    const width = message.length + 2 + 2;
    const height = 6;
    let xPosition = Math.round((b82.CONFIG.SCREEN_COLS - width) / 2);
    let yPosition = Math.round((b82.CONFIG.SCREEN_ROWS - height) / 2);
    b82.Core.setCursorLocation(xPosition, yPosition);
    b82.TextRenderer.printBox(width, height);
    b82.Core.setCursorLocation(xPosition + 2, yPosition + 2);
    const passcode = await b82.Async.readLine(message, "", b82.Passcodes.codeLength);
    const value = b82.Passcodes.getId(passcode);
    return value;
  };
  function hashString(input) {
    input = btoa(input);
    let hash = 0;
    let result = "";
    for (let i = 0; i < input.length; i++) {
      hash = (hash << 5) - hash + input.charCodeAt(i);
      hash = hash & hash;
    }
    for (let j = 0; j < 5; j++) {
      hash = (hash << 5) - hash + b82.CONFIG.PASSKEY.charCodeAt(j % b82.CONFIG.PASSKEY.length);
      result += Math.abs(hash).toString(36);
    }
    return result;
  }
})(b8);
(function(b82) {
  b82.Particles = {};
  let particles_ = [];
  b82.Particles.add = function(x, y, props) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkObject("props", props);
    const defaults = {
      x,
      y,
      vx: 0,
      vy: 0,
      life: 1,
      size: 1,
      color: 15,
      gravity: 0
    };
    const newParticle = Object.assign({}, defaults, props);
    if (Array.isArray(newParticle.color)) {
      newParticle.color = b82.Random.pick(newParticle.color);
    }
    if (Array.isArray(newParticle.size)) {
      newParticle.size = b82.Random.pick(newParticle.size);
    }
    particles_.push(newParticle);
  };
  b82.Particles.reset = function() {
    b82.Particles.clearAll();
  };
  b82.Particles.createExplosion = function(x, y, count = 10, props = {}) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("count", count);
    b82.Utilities.checkObject("props", props);
    const defaults = {
      size: 1,
      color: b82.Core.drawState.fgColor,
      life: 2,
      speed: 25,
      gravity: 0
    };
    const newExplosion = Object.assign({}, defaults, props);
    for (let i = 0; i < count; i++) {
      const angle = b82.Random.range(0, Math.PI * 2);
      const speed = b82.Random.range(newExplosion.speed / 2, newExplosion.speed);
      b82.Particles.add(
        x,
        y,
        {
          size: newExplosion.size,
          color: newExplosion.color,
          life: newExplosion.life,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: newExplosion.gravity
        }
      );
    }
  };
  b82.Particles.update = function(dt) {
    for (let i = particles_.length - 1; i >= 0; i--) {
      const p = particles_[i];
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        particles_.splice(i, 1);
      }
    }
  };
  b82.Particles.render = function() {
    for (let i = 0; i < particles_.length; i++) {
      const p = particles_[i];
      const center = p.size / 2;
      b82.Core.offCtx.fillStyle = b82.Core.getColorHex(p.color);
      b82.Core.offCtx.fillRect(Math.round(p.x - center), Math.round(p.y - center), Math.round(p.size), Math.round(p.size));
    }
  };
  b82.Particles.clearAll = function() {
    particles_ = [];
  };
  b82.Particles.getParticles = function() {
    return [...particles_];
  };
  b82.Particles.setParticles = function(particles) {
    b82.Utilities.checkArray("particles", particles);
    particles_ = particles;
  };
})(b8);
(function(b82) {
  let timeHidden = 0;
  let isHidden = false;
  function sleep() {
    if (isHidden) return;
    isHidden = true;
    timeHidden = Date.now();
    b82.Utilities.event("pageVisibility.sleep");
  }
  ;
  function wake() {
    if (!isHidden) return;
    isHidden = false;
    if (timeHidden === 0) return;
    const timeAsleep = Date.now() - timeHidden;
    b82.Utilities.log("Time asleep:", (timeAsleep / 1e3).toFixed(3));
    b82.Utilities.event("pageVisibility.wake", { time: timeAsleep });
    timeHidden = 0;
  }
  document.addEventListener(
    "visibilitychange",
    function() {
      if (document.hidden) {
        sleep();
      } else {
        wake();
      }
    }
  );
  window.addEventListener("blur", () => sleep());
  window.addEventListener("focus", () => wake());
})(b8);
(function(b82) {
  b82.Music = {};
  const p1Alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const SONG_STYLES = {
    calm: {
      tempo: [50, 70, 100],
      hold: [110, 120, 130, 140],
      noteCount: [64, 96, 128],
      chordLength: [8, 16],
      channels: ["bass", "chords", "melody"],
      melodyDensity: 2,
      melodyNotes: [0, 0, 2],
      chordDensity: 1,
      bassInterval: [8, 16],
      arpChance: 10,
      drumDensity: [0]
    },
    arcade: {
      tempo: [170, 200, 240],
      hold: [50, 60, 70, 80],
      noteCount: [48, 64, 96],
      chordLength: [4, 8],
      chordDensity: 4,
      channels: ["bass", "arp", "melody", "drums"],
      melodyDensity: 5,
      melodyNotes: [0, 0, 1, 2, 2],
      bassInterval: [4, 8],
      arpChance: 50,
      drumDensity: [2, 3]
    },
    busy: {
      tempo: [180, 200, 220],
      hold: [60, 70, 80],
      noteCount: [64, 96],
      chordLength: [4, 8],
      channels: ["bass", "chords", "arp", "melody", "drums"],
      melodyDensity: 6,
      melodyNotes: [0, 1, 2, 2, 3],
      chordDensity: 7,
      bassInterval: [2, 4],
      arpChance: 40,
      drumDensity: [2, 3]
    },
    menu: {
      tempo: [60, 70],
      hold: [140, 160, 180],
      noteCount: [64, 96, 128],
      chordLength: [16, 32],
      channels: ["bass", "chords"],
      melodyDensity: 1,
      melodyNotes: [0],
      chordDensity: 1,
      bassInterval: [16],
      arpChance: 0,
      drumDensity: [0]
    },
    adventure: {
      tempo: [70, 85, 100],
      hold: [120, 150, 180],
      noteCount: [128, 160, 192],
      chordLength: [16, 32],
      chordDensity: 1,
      channels: ["bass", "chords", "melody"],
      melodyDensity: 3,
      melodyNotes: [0, 1, 2, 2, 3],
      bassInterval: [8, 16],
      arpChance: 5,
      drumDensity: [0]
    },
    puzzle: {
      tempo: [130, 150, 170],
      hold: [70, 80, 90],
      noteCount: [80, 96, 128],
      chordLength: [4, 8],
      channels: ["bass", "arp", "melody", "drums"],
      melodyDensity: 5,
      melodyNotes: [0, 1, 2, 3],
      chordDensity: 7,
      bassInterval: [4, 8],
      arpChance: 90,
      drumDensity: [1, 2]
    },
    shooter: {
      tempo: [175, 200, 225],
      hold: [30, 40, 50, 60],
      noteCount: [48, 64],
      chordLength: [2],
      channels: ["bass", "arp", "counter", "drums"],
      melodyDensity: 9,
      melodyNotes: [1, 2, 2, 3, 3],
      chordDensity: 9,
      bassInterval: [2],
      arpChance: 95,
      drumDensity: [4, 5]
    },
    triumphant: {
      tempo: [100, 120, 140],
      hold: [80, 90, 100],
      noteCount: [64, 96],
      chordLength: [8, 16],
      channels: ["bass", "chords", "melody", "drums"],
      melodyDensity: 5,
      melodyNotes: [0, 0, 1, 2, 2],
      // strong chord tones
      chordDensity: 8,
      bassInterval: [4, 8],
      arpChance: 10,
      drumDensity: [2, 3]
    },
    mysterious: {
      tempo: [60, 75, 90],
      hold: [130, 150, 170],
      noteCount: [96, 128, 160],
      chordLength: [16, 32],
      channels: ["bass", "chords", "melody"],
      melodyDensity: 2,
      melodyNotes: [0, 1, 2, 3],
      chordDensity: 2,
      bassInterval: [8, 16],
      arpChance: 15,
      drumDensity: [0]
    },
    stealth: {
      tempo: [85, 100, 115],
      hold: [90, 110, 130],
      noteCount: [64, 96, 128],
      chordLength: [8, 16],
      channels: ["bass", "chords", "counter"],
      melodyDensity: 2,
      melodyNotes: [0, 1, 2],
      chordDensity: 2,
      bassInterval: [8, 8, 16],
      arpChance: 20,
      drumDensity: [0, 1]
    },
    dreamy: {
      tempo: [70, 90, 110],
      hold: [110, 130, 150],
      noteCount: [96, 128, 160],
      chordLength: [8, 16, 32],
      channels: ["bass", "chords", "counter", "melody"],
      melodyDensity: 3,
      melodyNotes: [0, 1, 2, 2, 3],
      chordDensity: 2,
      bassInterval: [8, 16],
      arpChance: 25,
      drumDensity: [0]
    },
    tense: {
      tempo: [120, 140, 160],
      hold: [70, 80, 90],
      noteCount: [80, 96, 128],
      chordLength: [4, 8],
      channels: ["bass", "arp", "melody", "drums"],
      melodyDensity: 5,
      melodyNotes: [0, 1, 2, 3],
      chordDensity: 6,
      bassInterval: [4, 8],
      arpChance: 70,
      drumDensity: [1, 2]
    },
    march: {
      tempo: [95, 110, 125],
      hold: [70, 80, 90, 100],
      noteCount: [64, 96, 128],
      chordLength: [8, 16],
      channels: ["bass", "chords", "melody", "drums"],
      melodyDensity: 3,
      melodyNotes: [0, 0, 1, 2],
      chordDensity: 4,
      bassInterval: [4, 8],
      arpChance: 5,
      drumDensity: [2, 3]
    },
    exploration: {
      tempo: [80, 95, 110],
      hold: [100, 120, 140],
      noteCount: [96, 128, 160],
      chordLength: [8, 16, 32],
      channels: ["bass", "chords", "melody"],
      melodyDensity: 3,
      melodyNotes: [0, 1, 2, 2, 3],
      chordDensity: 2,
      bassInterval: [8, 16],
      arpChance: 10,
      drumDensity: [0, 1]
    }
  };
  const PROGRESSIONS = [
    ["I", "V", "VIm", "IV"],
    ["I", "VIm", "IV", "V"],
    ["VIm", "IV", "I", "V"],
    ["I", "IV", "V", "I"],
    ["I", "IIm", "V", "I"]
  ];
  const chordMap = {
    I: ["C4", "E4", "G4", "B4"],
    IIIm: ["E4", "G4", "B4", "D5"],
    VIm: ["A3", "C4", "E4", "G4"],
    IV: ["F4", "A4", "C5", "E5"],
    IIm: ["D4", "F4", "A4", "C5"],
    V: ["G3", "B3", "D4", "F4"],
    VIIm: ["B3", "D4", "F4", "A4"]
  };
  const TONAL_PALETTES = {
    major: {
      scaleIntervals: [0, 2, 4, 5, 7, 9, 11],
      chordMap
    },
    naturalMinor: {
      scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
      chordMap: {
        I: ["C4", "Eb4", "G4", "Bb4"],
        IIIm: ["Eb4", "G4", "Bb4", "D5"],
        VIm: ["Ab3", "C4", "Eb4", "G4"],
        IV: ["F4", "Ab4", "C5", "Eb5"],
        IIm: ["D4", "F4", "Ab4", "C5"],
        V: ["G3", "Bb3", "D4", "F4"],
        VIIm: ["Bb3", "D4", "F4", "Ab4"]
      }
    },
    dorian: {
      scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
      chordMap: {
        I: ["C4", "Eb4", "G4", "Bb4"],
        IIIm: ["Eb4", "G4", "Bb4", "D5"],
        VIm: ["A3", "C4", "Eb4", "G4"],
        IV: ["F4", "A4", "C5", "Eb5"],
        IIm: ["D4", "F4", "A4", "C5"],
        V: ["G3", "Bb3", "D4", "F4"],
        VIIm: ["Bb3", "D4", "F4", "A4"]
      }
    },
    mixolydian: {
      scaleIntervals: [0, 2, 4, 5, 7, 9, 10],
      chordMap: {
        I: ["C4", "E4", "G4", "Bb4"],
        IIIm: ["E4", "G4", "Bb4", "D5"],
        VIm: ["A3", "C4", "E4", "G4"],
        IV: ["F4", "A4", "C5", "E5"],
        IIm: ["D4", "F4", "A4", "C5"],
        V: ["G3", "Bb3", "D4", "F4"],
        VIIm: ["Bb3", "D4", "F4", "A4"]
      }
    },
    pentatonic: {
      scaleIntervals: [0, 2, 4, 7, 9],
      chordMap
    }
  };
  const keyShift = {
    C: 0,
    D: 2,
    Eb: 3,
    F: 5,
    G: 7,
    A: 9,
    Bb: 10
  };
  const instrumentOptions = [0, 1, 2, 3, 4, 5];
  const drumOptions = [6, 7];
  const SONG_PLAN_OPTIONS = {
    sectionForms: [
      ["A", "A_PRIME"],
      ["A", "B"],
      ["A", "B", "A"],
      ["A", "B", "A_PRIME"],
      ["A", "B", "C"],
      ["A", "A_PRIME", "B", "A"],
      ["A", "A_PRIME", "B", "C"],
      ["A", "B", "A_PRIME", "C"],
      ["A", "B", "A", "C"],
      ["A", "B", "C", "A"],
      ["A", "B", "A_PRIME", "B", "C"],
      ["A", "A_PRIME", "B", "A_PRIME", "C"]
    ],
    contours: ["rise", "fall", "arch", "wave", "hover", "stair"],
    cadenceTarget: ["root", "root", "third", "fifth"],
    // Major remains the common home base, while the other palettes provide
    // predictable but noticeably different moods for some seeds.
    palettes: ["major", "major", "major", "naturalMinor", "dorian", "mixolydian", "pentatonic"],
    arrangements: [
      {
        name: "build",
        roles: {
          A: ["bass", "chords"],
          A_PRIME: ["bass", "chords", "melody"],
          B: ["bass", "chords", "arp", "melody"],
          C: ["bass", "chords", "arp", "melody", "counter", "drums"]
        }
      },
      {
        name: "wave",
        roles: {
          A: ["bass", "chords", "melody"],
          A_PRIME: ["bass", "chords", "arp", "melody"],
          B: ["bass", "chords", "counter"],
          C: ["bass", "chords", "arp", "melody", "counter", "drums"]
        }
      },
      {
        name: "spotlight",
        roles: {
          A: ["bass", "chords", "counter"],
          A_PRIME: ["bass", "chords", "melody"],
          B: ["bass", "chords", "arp", "melody", "drums"],
          C: ["bass", "chords", "arp", "melody", "counter", "drums"]
        }
      }
    ]
  };
  const RHYTHM_TEMPLATE_PATTERNS = {
    bass: {
      fast: ["x.x.x.x.", "x.xx.x.x.", "xx.xx.x."],
      medium: ["x...x...", "x.x.x...", "x..xx..."],
      slow: ["x...x...", "x.....x.", "x...x..x"]
    },
    drums: {
      light: ["x...x...", "x.....x."],
      medium: ["x...x...", "x..xx..x", "x.x.x..."],
      heavy: ["x.x.x.x.", "x.xx.x.x."]
    },
    arp: {
      normal: ["xxxxxxxx", "x.x.x.x.", "xx.xxx.x"],
      busy: ["xxxxxxxx", "x.xx.x.xx", "xx.xxx.x"]
    },
    chords: {
      light: ["x...x...", "x.x.x.x.", "x..xx..x"],
      dense: ["x.x.x.x.", "x..xx.x.", "xx..xx.."]
    },
    counter: {
      light: ["x..x.x..", ".x.x.x.x", "x.x..x.."],
      dense: ["x.xx.x.x", ".x.xx.x.", "x.x.x.x."]
    },
    melody: {
      sparse: ["x...x...", "x..x....", "x.....x."],
      normal: ["x.x.x...", "x..xx.x.", "x.x..x.x"],
      dense: ["x.xxx.x.", "xx.xx.xx", "x.x.xx.x"]
    }
  };
  let currentSong = null;
  b82.Music.generate = function(options) {
    if (options && typeof options.seed !== "undefined") {
      b82.Random.setSeed(options.seed);
    }
    var styleName = options && options.style ? options.style : b82.Random.pick(Object.keys(SONG_STYLES));
    var style = SONG_STYLES[styleName] || SONG_STYLES.arcade;
    const defaultOptions = {
      seed: b82.Random.int(1e4, 99999),
      style: styleName,
      noteCount: b82.Random.pick(style.noteCount || [32, 48, 64]),
      channelCount: style.channels.length,
      tempo: b82.Random.pick(style.tempo),
      hold: b82.Random.pick(style.hold)
    };
    const opts = Object.assign({}, defaultOptions, options);
    b82.Music.currentSongProperties = opts;
    b82.Random.setSeed(opts.seed);
    var songPlan = createSongPlan(opts.noteCount);
    var progressionContext = generateChordProgression(opts.noteCount, style, songPlan);
    var roles = style.channels.slice(0, opts.channelCount);
    var parts = roles.map(
      function(role) {
        return generatePartByRole(role, opts.noteCount, progressionContext, style);
      }
    );
    if (opts.tempo !== null) {
      var tempoStr = String(opts.tempo);
      if (opts.hold !== null) {
        tempoStr += "." + String(opts.hold);
      }
      parts[0] = tempoStr + "\n" + parts[0];
    }
    return parts.join("\n");
  };
  b82.Music.play = function(song) {
    p1(song);
    if (song) {
      currentSong = song;
    }
  };
  b82.Music.stop = function(clearCurrentSong = true) {
    b82.Utilities.checkBoolean("clearCurrentSong", clearCurrentSong);
    if (clearCurrentSong) currentSong = null;
    b82.Music.play("");
  };
  b82.Music.pause = function() {
    if (b82.Music.isPlaying()) {
      b82.Music.stop(false);
    }
  };
  b82.Music.resume = function() {
    if (currentSong && !b82.Music.isPlaying()) {
      b82.Music.play(currentSong);
    }
  };
  b82.Music.setVolume = function(volume) {
    b82.Utilities.checkNumber("volume", volume);
    p1.setVolume(volume);
  };
  b82.Music.setTempo = function(tempo) {
    b82.Utilities.checkInt("tempo", tempo);
    if (tempo < 50) {
      tempo = 50;
    }
    p1.setTempo(tempo);
  };
  b82.Music.isPlaying = function() {
    return p1.isPlaying();
  };
  b82.Music.getStyleKeys = function() {
    return Object.keys(SONG_STYLES);
  };
  b82.Music.reset = function() {
    b82.Music.stop();
  };
  document.addEventListener("b8.pageVisibility.wake", b82.Music.resume);
  document.addEventListener("b8.pageVisibility.sleep", b82.Music.pause);
  function noteToMidi(note) {
    var regex = /^([A-Ga-g])([#b]?)(\d)$/;
    var match = note.match(regex);
    if (!match) return null;
    var letter = match[1].toUpperCase();
    var accidental = match[2];
    var octave = parseInt(match[3], 10);
    var semitones = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter];
    if (accidental === "#") {
      semitones += 1;
    } else if (accidental === "b") {
      semitones -= 1;
    }
    return (octave + 1) * 12 + semitones;
  }
  function noteToP1(note) {
    let midi = noteToMidi(note);
    if (midi === null) return "?";
    midi = b82.Utilities.clamp(midi, 36, 87);
    return p1Alphabet.charAt(midi - 36);
  }
  function midiToNote(midi) {
    var octave = Math.floor(midi / 12) - 1;
    var index = (midi % 12 + 12) % 12;
    var noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    return noteNames[index] + octave;
  }
  function compressNotes(arr) {
    if (arr.length === 0) return "";
    var result = arr[0];
    for (var i = 1; i < arr.length; i++) {
      if (arr[i] === arr[i - 1] && arr[i] !== " " && arr[i] !== "|") {
        result += "-";
      } else {
        result += arr[i];
      }
    }
    return result;
  }
  function times(n, fn) {
    var result = [];
    for (var i = 0; i < n; i++) {
      result.push(fn(i));
    }
    return result;
  }
  function getChordNotes(key, roman, tonalPalette) {
    const paletteChordMap = tonalPalette && tonalPalette.chordMap ? tonalPalette.chordMap : chordMap;
    const base = paletteChordMap[roman] || paletteChordMap.I;
    const shift = keyShift[key] || 0;
    return base.map(
      function(note) {
        return transpose(note, shift);
      }
    );
  }
  function transpose(note, shift) {
    var midi = noteToMidi(note);
    if (midi === null) {
      return note;
    }
    return midiToNote(midi + shift);
  }
  function getBarLength() {
    return 8;
  }
  function getStepStrength(stepIndex) {
    var stepInBar = stepIndex % getBarLength();
    if (stepInBar === 0) return 0;
    if (stepInBar === 4) return 1;
    if (stepInBar === 2 || stepInBar === 6) return 2;
    return 3;
  }
  function createSongPlan(noteCount) {
    var totalBars = Math.max(1, Math.ceil(noteCount / getBarLength()));
    var sectionForm = pickSectionForm(totalBars);
    return {
      sectionForm,
      phraseBarCount: getPhraseBarCount(totalBars, sectionForm),
      contour: b82.Random.pick(SONG_PLAN_OPTIONS.contours),
      cadenceTarget: b82.Random.pick(SONG_PLAN_OPTIONS.cadenceTarget),
      tonalPaletteName: b82.Random.pick(SONG_PLAN_OPTIONS.palettes),
      arrangement: b82.Random.pick(SONG_PLAN_OPTIONS.arrangements)
    };
  }
  function getPhraseBarCount(totalBars, sectionForm) {
    var barsPerSection = Math.max(2, Math.floor(totalBars / sectionForm.length));
    if (barsPerSection >= 8) return 8;
    if (barsPerSection >= 4) return 4;
    return 2;
  }
  function pickSectionForm(totalBars) {
    var phraseCapacity = Math.max(1, Math.floor(totalBars / 2));
    var availableForms = SONG_PLAN_OPTIONS.sectionForms.filter(
      function(form) {
        return form.length <= phraseCapacity;
      }
    );
    if (availableForms.length === 0) {
      availableForms = [["A", "B"]];
    }
    if (phraseCapacity >= 4) {
      availableForms = availableForms.filter(
        function(form) {
          return form.length >= 3;
        }
      );
    }
    if (availableForms.length === 0) {
      availableForms = SONG_PLAN_OPTIONS.sectionForms.filter(
        function(form) {
          return form.length <= phraseCapacity;
        }
      );
    }
    return b82.Random.pick(availableForms);
  }
  function generateChordProgression(noteCount, style, songPlan) {
    var keys = ["C", "D", "Eb", "F", "G", "A", "Bb"];
    var key = b82.Random.pick(keys);
    var progression = b82.Random.pick(PROGRESSIONS).slice();
    var chordLength = b82.Random.pick(style.chordLength || [4, 8, 8, 16]);
    var barLength = getBarLength();
    var phraseLength = barLength * songPlan.phraseBarCount;
    var tonalPalette = TONAL_PALETTES[songPlan.tonalPaletteName] || TONAL_PALETTES.major;
    var scale = buildScaleMidi(key, tonalPalette.scaleIntervals, 36, 87);
    var chordSequence = [];
    var steps = [];
    for (var i = 0; i < noteCount; i++) {
      var phraseIndex = Math.floor(i / phraseLength);
      var sectionName = getSectionName(songPlan, phraseIndex);
      var activeProgression = getSectionProgression(progression, sectionName);
      var activeChordLength = chordLength;
      var sectionStepIndex = i % phraseLength;
      var sequenceIndex = Math.floor(sectionStepIndex / activeChordLength) % activeProgression.length;
      var roman = activeProgression[sequenceIndex];
      var chordNotes = getChordNotes(key, roman, tonalPalette);
      var chordMidi = toMidiList(chordNotes);
      chordSequence.push(roman);
      steps.push({
        index: i,
        key,
        tonalPaletteName: songPlan.tonalPaletteName,
        scale,
        roman,
        sectionName,
        chordNotes,
        chordMidi,
        chordStart: sectionStepIndex % activeChordLength === 0,
        chordEnd: (sectionStepIndex + 1) % activeChordLength === 0 || i === noteCount - 1,
        barStart: i % barLength === 0,
        phraseStart: i % phraseLength === 0,
        phraseEnd: (i + 1) % phraseLength === 0 || i === noteCount - 1,
        stepStrength: getStepStrength(i)
      });
    }
    return {
      key,
      scale,
      chordLength,
      barLength,
      phraseLength,
      songPlan,
      progression: chordSequence,
      steps
    };
  }
  function generatePartByRole(role, noteCount, progressionContext, style) {
    switch (role) {
      case "bass":
        return generateBassNote(noteCount, progressionContext, style);
      case "drums":
        return generateDrumNote(noteCount, progressionContext, style);
      case "arp":
      case "chords":
        return generateChordNote(role, noteCount, progressionContext, style);
      case "counter":
      case "melody":
      default:
        return generateMelodyNote(role, noteCount, progressionContext, style);
    }
  }
  function generateBassNote(noteCount, progressionContext, style) {
    var notes = [b82.Random.pick(instrumentOptions), "|"];
    var pattern = getPartPattern("bass", noteCount, progressionContext, style);
    for (var i = 0; i < noteCount; i++) {
      var step = progressionContext.steps[i];
      if (!pattern[i] || !isRoleActiveInSection("bass", step.sectionName, progressionContext.songPlan)) {
        notes.push(" ");
        continue;
      }
      var rootMidi = normalizeMidiToOctave(step.chordMidi[0], 2);
      var fifthMidi = normalizeMidiToOctave(step.chordMidi[2] || step.chordMidi[0], 2);
      var selectedMidi = step.stepStrength > 0 ? fifthMidi : rootMidi;
      if (step.chordEnd && i < noteCount - 1) {
        var nextRoot = normalizeMidiToOctave(
          progressionContext.steps[i + 1].chordMidi[0],
          2
        );
        selectedMidi = moveOneStepToward(rootMidi, nextRoot, progressionContext.scale);
      }
      notes.push(noteToP1(midiToNote(selectedMidi)));
    }
    notes.push("|");
    return compressNotes(notes);
  }
  function generateMelodyNote(role, noteCount, progressionContext, style) {
    var notes = [b82.Random.pick(instrumentOptions), "|"];
    var pattern = getPartPattern(role, noteCount, progressionContext, style);
    var phraseLength = progressionContext.phraseLength;
    var targetOctave = getRoleTargetOctave(role);
    var previousMidi = null;
    for (var i = 0; i < noteCount; i++) {
      var step = progressionContext.steps[i];
      if (!pattern[i] || !isRoleActiveInSection(role, step.sectionName, progressionContext.songPlan)) {
        notes.push(" ");
        continue;
      }
      var contourTarget = getContourTargetMidi(
        step,
        progressionContext.scale,
        targetOctave,
        progressionContext.songPlan,
        i % phraseLength,
        phraseLength
      );
      var selectedMidi = getMelodyStepMidi(
        step,
        previousMidi,
        contourTarget,
        progressionContext.scale,
        targetOctave,
        progressionContext.songPlan
      );
      previousMidi = selectedMidi;
      notes.push(noteToP1(midiToNote(selectedMidi)));
    }
    notes.push("|");
    return compressNotes(notes);
  }
  function generateChordNote(role, noteCount, progressionContext, style) {
    var notes = [b82.Random.pick(instrumentOptions), "|"];
    var harmonicRole = role;
    var isArpeggio = harmonicRole === "arp";
    var pattern = getPartPattern(harmonicRole, noteCount, progressionContext, style);
    for (var i = 0; i < noteCount; i++) {
      var step = progressionContext.steps[i];
      if (!pattern[i] || !isRoleActiveInSection(harmonicRole, step.sectionName, progressionContext.songPlan)) {
        notes.push(" ");
        continue;
      }
      var targetOctave = getRoleTargetOctave(harmonicRole);
      var chordIndex = 0;
      if (isArpeggio) {
        chordIndex = [0, 1, 2, 1, 3, 2, 1, 2][i % 8];
      } else {
        chordIndex = step.chordStart ? 0 : step.stepStrength <= 1 ? 1 : 2;
      }
      var selectedMidi = normalizeMidiToOctave(
        step.chordMidi[chordIndex % step.chordMidi.length],
        targetOctave
      );
      notes.push(noteToP1(midiToNote(selectedMidi)));
    }
    notes.push("|");
    return compressNotes(notes);
  }
  function generateDrumNote(noteCount, progressionContext, style) {
    var notes = [b82.Random.pick(drumOptions), "|"];
    var pattern = getPartPattern("drums", noteCount, progressionContext, style);
    var drumHit = noteToP1("C4");
    for (var i = 0; i < noteCount; i++) {
      var step = progressionContext.steps[i];
      var shouldPlay = pattern[i] && isRoleActiveInSection(
        "drums",
        step.sectionName,
        progressionContext.songPlan
      );
      notes.push(shouldPlay ? drumHit : " ");
    }
    notes.push("|");
    return compressNotes(notes);
  }
  function isRoleActiveInSection(role, sectionName, songPlan) {
    var roles = songPlan.arrangement.roles[sectionName] || songPlan.arrangement.roles.A;
    return roles.indexOf(role) !== -1;
  }
  function createRolePattern(role, noteCount, style, songPlan, phraseLength) {
    var templates = getRoleTemplates(role, style);
    var barLength = getBarLength();
    var pattern = [];
    for (var start = 0; start < noteCount; start += phraseLength) {
      var phraseIndex = Math.floor(start / phraseLength);
      var sectionName = getSectionName(songPlan, phraseIndex);
      var phrasePattern = [];
      var baseTemplate = pickSectionTemplate(templates, sectionName);
      var barCount = Math.max(1, Math.ceil(phraseLength / barLength));
      for (var barIndex = 0; barIndex < barCount; barIndex++) {
        var barPattern = barIndex === 0 ? baseTemplate.slice() : mutateBarPattern(phrasePattern.slice(-barLength), role, style, sectionName);
        phrasePattern = phrasePattern.concat(barPattern);
      }
      pattern = pattern.concat(phrasePattern);
    }
    pattern = pattern.slice(0, noteCount);
    if (pattern.length > 0) {
      pattern[0] = true;
      if (role !== "drums") {
        pattern[pattern.length - 1] = true;
      }
    }
    return pattern;
  }
  function getPartPattern(role, noteCount, progressionContext, style) {
    return createRolePattern(
      role,
      noteCount,
      style,
      progressionContext.songPlan,
      progressionContext.phraseLength
    );
  }
  function parseRhythmTemplates(patterns) {
    return patterns.map(parseRhythmPattern);
  }
  function parseRhythmPattern(pattern) {
    return pattern.split("").map(
      function(char) {
        return char === "x";
      }
    );
  }
  function getRoleTemplates(role, style) {
    var templateRole = RHYTHM_TEMPLATE_PATTERNS[role] ? role : "melody";
    var templateFamily = getRhythmTemplateFamily(templateRole, style);
    return parseRhythmTemplates(
      RHYTHM_TEMPLATE_PATTERNS[templateRole][templateFamily]
    );
  }
  function getRhythmTemplateFamily(role, style) {
    switch (role) {
      case "bass":
        var fastestBass = Math.min.apply(null, style.bassInterval || [4, 8]);
        return fastestBass <= 2 ? "fast" : fastestBass <= 4 ? "medium" : "slow";
      case "drums":
        var drumDensity = b82.Random.pick(style.drumDensity || [1, 2, 3]);
        return drumDensity >= 4 ? "heavy" : drumDensity >= 2 ? "medium" : "light";
      case "arp":
        return (style.arpChance || 0) >= 80 ? "busy" : "normal";
      case "chords":
        return (style.chordDensity || 0) >= 6 ? "dense" : "light";
      case "counter":
        return (style.melodyDensity || 0) >= 6 ? "dense" : "light";
      case "melody":
      default:
        if ((style.melodyDensity || 0) <= 2) return "sparse";
        return (style.melodyDensity || 0) >= 7 ? "dense" : "normal";
    }
  }
  function getRoleTargetOctave(role) {
    var defaults = {
      bass: 2,
      drums: 4,
      arp: 4,
      chords: 5,
      counter: 4,
      melody: 5
    };
    return defaults[role] || 5;
  }
  function mutateBarPattern(pattern, role, style, sectionName) {
    var result = pattern.slice();
    var candidateIndexes = role === "drums" ? [2, 3, 5, 6, 7] : [1, 2, 3, 5, 6, 7];
    var changeCount = role === "arp" ? 1 : b82.Random.int(0, 1);
    if (role === "melody" && (style.melodyDensity || 0) >= 7) {
      changeCount = 1;
    }
    if (role === "chords" && (style.chordDensity || 0) >= 6) {
      changeCount = 1;
    }
    if (sectionName === "B" || sectionName === "A_PRIME") {
      changeCount += 1;
    }
    for (var i = 0; i < changeCount; i++) {
      var index = candidateIndexes[b82.Random.int(0, candidateIndexes.length - 1)];
      result[index] = !result[index];
    }
    result[0] = pattern[0];
    return result;
  }
  function pickSectionTemplate(templates, sectionName) {
    var templateIndex = b82.Random.int(0, templates.length - 1);
    if (sectionName === "B") {
      templateIndex = (templateIndex + 1) % templates.length;
    } else if (sectionName === "A_PRIME") {
      templateIndex = (templateIndex + templates.length - 1) % templates.length;
    }
    return templates[templateIndex];
  }
  function getSectionName(songPlan, phraseIndex) {
    return songPlan.sectionForm[phraseIndex % songPlan.sectionForm.length];
  }
  function getSectionProgression(progression, sectionName) {
    if (sectionName === "B") {
      return rotateArray(progression, 1);
    }
    if (sectionName === "C") {
      var contrasted = rotateArray(progression, 2);
      contrasted[0] = "VIm";
      contrasted[contrasted.length - 1] = "V";
      return contrasted;
    }
    if (sectionName === "A_PRIME") {
      var varied = progression.slice();
      varied[varied.length - 2] = "V";
      return varied;
    }
    return progression;
  }
  function rotateArray(values, amount) {
    var result = [];
    for (var i = 0; i < values.length; i++) {
      result.push(values[(i + amount) % values.length]);
    }
    return result;
  }
  function buildScaleMidi(key, scaleIntervals, minMidi, maxMidi) {
    var tonic = keyShift[key] || 0;
    var pitchClasses = scaleIntervals.map(
      function(value) {
        return (value + tonic) % 12;
      }
    );
    var scale = [];
    for (var midi = minMidi; midi <= maxMidi; midi++) {
      if (pitchClasses.indexOf((midi % 12 + 12) % 12) !== -1) {
        scale.push(midi);
      }
    }
    return scale;
  }
  function toMidiList(notes) {
    return notes.map(noteToMidi).filter(
      function(midi) {
        return midi !== null;
      }
    );
  }
  function normalizeMidiToOctave(midi, octave) {
    var target = (octave + 1) * 12;
    var pitchClass = (midi % 12 + 12) % 12;
    return target + pitchClass;
  }
  function moveOneStepToward(currentMidi, targetMidi, scale) {
    var orderedScale = scale.slice().sort(
      function(a, b) {
        return a - b;
      }
    );
    var currentIndex = findNearestIndex(orderedScale, currentMidi);
    var targetIndex = findNearestIndex(orderedScale, targetMidi);
    if (currentIndex === targetIndex) {
      return orderedScale[currentIndex];
    }
    return orderedScale[currentIndex + (targetIndex > currentIndex ? 1 : -1)];
  }
  function findNearestIndex(values, target) {
    var nearestIndex = 0;
    var nearestDistance = Infinity;
    for (var i = 0; i < values.length; i++) {
      var distance = Math.abs(values[i] - target);
      if (distance < nearestDistance) {
        nearestIndex = i;
        nearestDistance = distance;
      }
    }
    return nearestIndex;
  }
  function getContourTargetMidi(step, scale, targetOctave, songPlan, phraseStep, phraseLength) {
    var anchorMidi = normalizeMidiToOctave(step.chordMidi[0], targetOctave);
    var ratio = phraseLength <= 1 ? 0 : phraseStep / (phraseLength - 1);
    var degreeOffset = 0;
    switch (songPlan.contour) {
      case "rise":
        degreeOffset = Math.round(ratio * 4);
        break;
      case "fall":
        degreeOffset = Math.round((1 - ratio) * 4);
        break;
      case "arch":
        degreeOffset = Math.round((1 - Math.abs(0.5 - ratio) * 2) * 4);
        break;
      case "wave":
        degreeOffset = Math.round(Math.sin(ratio * Math.PI * 2) * 2) + 2;
        break;
      case "stair":
        degreeOffset = Math.floor(ratio * 5);
        break;
      case "hover":
      default:
        degreeOffset = phraseStep % 2 === 0 ? 1 : 2;
        break;
    }
    return findScaleNoteByDegreeOffset(scale, anchorMidi, degreeOffset);
  }
  function getMelodyStepMidi(step, previousMidi, contourTarget, scale, targetOctave, songPlan) {
    if (step.phraseEnd) {
      return getCadenceMidi(step, targetOctave, songPlan);
    }
    if (previousMidi === null || step.barStart) {
      return getNearestChordMidi(step, contourTarget, targetOctave);
    }
    return moveOneStepToward(previousMidi, contourTarget, scale);
  }
  function getNearestChordMidi(step, targetMidi, targetOctave) {
    var nearestMidi = normalizeMidiToOctave(step.chordMidi[0], targetOctave);
    for (var i = 1; i < step.chordMidi.length; i++) {
      var candidate = normalizeMidiToOctave(step.chordMidi[i], targetOctave);
      if (Math.abs(candidate - targetMidi) < Math.abs(nearestMidi - targetMidi)) {
        nearestMidi = candidate;
      }
    }
    return nearestMidi;
  }
  function getCadenceMidi(step, targetOctave, songPlan) {
    var chordIndex = 0;
    if (songPlan.cadenceTarget === "third") {
      chordIndex = 1;
    } else if (songPlan.cadenceTarget === "fifth") {
      chordIndex = 2;
    }
    return normalizeMidiToOctave(
      step.chordMidi[chordIndex] || step.chordMidi[0],
      targetOctave
    );
  }
  function findScaleNoteByDegreeOffset(scale, anchorMidi, degreeOffset) {
    var orderedScale = scale.slice().sort(
      function(a, b) {
        return a - b;
      }
    );
    var anchorIndex = findNearestIndex(orderedScale, anchorMidi);
    var targetIndex = b82.Utilities.clamp(
      anchorIndex + degreeOffset,
      0,
      orderedScale.length - 1
    );
    return orderedScale[targetIndex];
  }
  function moveByScaleDegrees(scale, midi, degreeOffset) {
    if (degreeOffset === 0) {
      return midi;
    }
    var orderedScale = scale.slice().sort(
      function(a, b) {
        return a - b;
      }
    );
    var anchorIndex = findNearestIndex(orderedScale, midi);
    var targetIndex = anchorIndex + degreeOffset;
    if (targetIndex < 0 || targetIndex >= orderedScale.length) {
      return null;
    }
    return orderedScale[targetIndex];
  }
  function getNearbyScaleCandidates(scale, midi, minDegrees, maxDegrees) {
    var candidates = [];
    for (var degrees = minDegrees; degrees <= maxDegrees; degrees++) {
      candidates.push(moveByScaleDegrees(scale, midi, degrees));
      candidates.push(moveByScaleDegrees(scale, midi, -degrees));
    }
    return candidates.filter(
      function(candidate) {
        return candidate !== null;
      }
    );
  }
  function chooseCandidateMidi(candidates, previousMidi, options) {
    if (!candidates || candidates.length === 0) {
      return null;
    }
    options = options || {};
    var preferredMidi = typeof options.prefer === "number" ? options.prefer : null;
    var maxLeap = typeof options.maxLeap === "number" ? options.maxLeap : 7;
    var preferMotion = options.preferMotion === true;
    var avoidRepeat = options.avoidRepeat === true;
    var explorationChance = typeof options.explorationChance === "number" ? options.explorationChance : 0;
    var bestScore = -Infinity;
    var bestCandidates = [];
    var scoredCandidates = [];
    for (var i = 0; i < candidates.length; i++) {
      var candidate = candidates[i];
      var score = 0;
      if (previousMidi !== null) {
        var leap = Math.abs(candidate - previousMidi);
        score -= leap;
        if (leap === 0) {
          score -= avoidRepeat ? 4 : 1;
        } else if (leap <= 2) {
          score += 5;
        } else if (leap <= 4) {
          score += 2;
        } else if (leap > maxLeap) {
          score -= 8;
        }
        if (preferMotion && leap > 0 && leap <= 2) {
          score += 2;
        }
      }
      if (preferredMidi !== null) {
        score -= Math.abs(candidate - preferredMidi) * (preferMotion ? 0.35 : 0.75);
      }
      score += b82.Random.int(0, 2) * 0.25;
      scoredCandidates.push({ candidate, score });
      if (score > bestScore) {
        bestScore = score;
        bestCandidates = [candidate];
      } else if (score === bestScore) {
        bestCandidates.push(candidate);
      }
    }
    if (explorationChance > 0 && b82.Random.chance(explorationChance)) {
      var nearBestCandidates = scoredCandidates.filter(
        function(entry) {
          return entry.score >= bestScore - 2;
        }
      ).map(
        function(entry) {
          return entry.candidate;
        }
      );
      if (nearBestCandidates.length > 0) {
        return b82.Random.pick(uniqueNumbers(nearBestCandidates));
      }
    }
    return b82.Random.pick(bestCandidates);
  }
})(b8);
(function(b82) {
  b82.Menu = {};
  b82.Menu.display = async function(choices, options) {
    options = options || {};
    b82.Utilities.checkArray("choices", choices);
    b82.Utilities.checkObject("options", options);
    const customBorders = options.borders ?? options.borderChar;
    options = Object.assign(
      {
        title: "",
        prompt: "",
        selBgColor: b82.Core.drawState.fgColor,
        selFgColor: b82.Core.drawState.bgColor,
        border: true,
        style: "border",
        borderChar: b82.CONFIG.BORDER_CHAR,
        center: false,
        centerH: false,
        centerV: false,
        padding: 1,
        selIndex: 0,
        typewriter: false
      },
      options
    );
    let startCol = b82.Core.drawState.cursorCol;
    let startRow = b82.Core.drawState.cursorRow;
    options.prompt = b82.wrapText(options.prompt, b82.CONFIG.SCREEN_COLS - 2 * options.padding - 2 * (options.border ? 1 : 0));
    const promptSize = b82.TextRenderer.measure(options.prompt);
    const prompt01 = options.prompt ? 1 : 0;
    const border01 = options.border ? 1 : 0;
    let choicesCols = 0;
    const choicesRows = choices.length;
    choices.forEach(
      (choice) => {
        choicesCols = Math.ceil(Math.max(choicesCols, b82.TextRenderer.measure(choice).cols));
      }
    );
    let totalCols = Math.ceil(Math.max(promptSize.cols, choicesCols)) + 2 * options.padding + 2 * border01;
    totalCols = Math.min(totalCols, b82.CONFIG.SCREEN_COLS);
    const totalRows = prompt01 * (promptSize.rows + 1) + choicesRows + 2 * options.padding + 2 * border01;
    if (options.centerH || options.center) {
      startCol = Math.round((b82.CONFIG.SCREEN_COLS - totalCols) / 2);
    }
    if (options.centerV || options.center) {
      startRow = Math.round((b82.CONFIG.SCREEN_ROWS - totalRows) / 2);
    }
    b82.Core.drawState.cursorCol = startCol;
    b82.Core.drawState.cursorRow = startRow;
    if (options.style) {
      b82.TextRenderer.printStyledBox(
        totalCols,
        totalRows,
        {
          style: options.style,
          fill: true,
          borders: options.border ? customBorders : false
        }
      );
    }
    if (!options.style && options.border) {
      b82.TextRenderer.printBox(totalCols, totalRows, true, options.borders ?? options.borderChar);
    }
    if (options.title) {
      const t = " " + options.title + " ";
      b82.Core.drawState.cursorCol = startCol + 1;
      b82.TextRenderer.print(t);
    }
    if (options.prompt) {
      b82.Core.drawState.cursorCol = promptSize.cols <= totalCols ? startCol + border01 + options.padding : startCol + Math.round((totalCols - promptSize.cols) / 2);
      b82.Core.drawState.cursorRow = startRow + border01 + options.padding;
      if (options.typewriter) {
        await b82.Async.typewriter(options.prompt);
      } else {
        b82.TextRenderer.print(options.prompt);
      }
    }
    let selIndex = options.selIndex;
    while (true) {
      b82.Core.drawState.cursorRow = startRow + border01 + options.padding + prompt01 * (promptSize.rows + 1);
      if (promptSize.cols <= choicesCols) {
        b82.Core.drawState.cursorCol = startCol + border01 + options.padding;
      } else {
        b82.Core.drawState.cursorCol = startCol + (totalCols - choicesCols) / 2;
      }
      printChoices(choices, selIndex, options);
      const k = await b82.Input.readKeyAsync();
      if (k.includes("ArrowUp")) {
        selIndex = selIndex > 0 ? selIndex - 1 : choices.length - 1;
        if (choices.length > 1) b82.Sfx.play(b82.CONFIG.SFX.MENU_UP);
      } else if (k.includes("ArrowDown")) {
        selIndex = (selIndex + 1) % choices.length;
        if (choices.length > 1) b82.Sfx.play(b82.CONFIG.SFX.MENU_DOWN);
      } else if (k.includes("Enter") || k.includes("ButtonA") || k.includes("ButtonB") || k.includes(" ")) {
        b82.Sfx.play(b82.CONFIG.SFX.MENU_SELECT);
        return selIndex;
      }
    }
  };
  const printChoices = function(choices, selIndex, options) {
    const origBg = b82.Core.drawState.bgColor;
    const origFg = b82.Core.drawState.fgColor;
    for (let i = 0; i < choices.length; i++) {
      const isSel = i === selIndex;
      b82.Core.setColor(isSel ? options.selFgColor : origFg, isSel ? options.selBgColor : origBg);
      b82.TextRenderer.print(choices[i] + "\n");
    }
    b82.Core.setColor(origFg, origBg);
  };
})(b8);
(function(b82) {
  b82.Math = {};
  b82.Math.dist2D = function(x0, y0, x1, y1) {
    b82.Utilities.checkNumber("x0", x0);
    b82.Utilities.checkNumber("y0", y0);
    b82.Utilities.checkNumber("x1", x1);
    b82.Utilities.checkNumber("y1", y1);
    const dx = x0 - x1;
    const dy = y0 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  };
  b82.Math.dist2d = b82.Math.dist2D;
  b82.Math.distManhattan = function(a, b) {
    return Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
  };
  b82.Math.lerp = function(a, b, t) {
    return a + (b - a) * t;
  };
  b82.Math.fade = function(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
  b82.Math.smoothstep = function(t) {
    return t * t * (3 - 2 * t);
  };
  function fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
})(b8);
(function(b82) {
  b82.Inventory = {};
  document.addEventListener(
    "b8.initComplete",
    () => {
      b82.Inventory.init();
    },
    { once: true }
  );
  b82.Inventory.init = function() {
    var _a, _b, _c;
    if (!b82.data) b82.State.init({});
    (_a = b82.data).inventory ?? (_a.inventory = {});
    (_b = b82.data.inventory).counts ?? (_b.counts = {});
    (_c = b82.data.inventory).flags ?? (_c.flags = {});
  };
  b82.Inventory.reset = function() {
    b82.data.inventory = {
      counts: {},
      flags: {}
    };
  };
  b82.Inventory.getCount = function(id) {
    return b82.data.inventory.counts[id] ?? 0;
  };
  b82.Inventory.add = function(id, amount = 1, max = Infinity) {
    const current = b82.Inventory.getCount(id);
    b82.data.inventory.counts[id] = Math.min(current + amount, max);
  };
  b82.Inventory.remove = function(id, amount = 1) {
    const current = b82.Inventory.getCount(id);
    b82.data.inventory.counts[id] = Math.max(current - amount, 0);
  };
  b82.Inventory.has = function(id, amount = 1) {
    return b82.Inventory.getCount(id) >= amount;
  };
  b82.Inventory.setFlag = function(flag, value = true) {
    b82.data.inventory.flags[flag] = value;
  };
  b82.Inventory.getFlag = function(flag) {
    b82.Utilities.checkString("flag", flag);
    return !!b82.data.inventory.flags[flag];
  };
  b82.Inventory.filter = function(match) {
    const out = [];
    const counts = b82.data.inventory.counts;
    const isRegex = match instanceof RegExp;
    const regex = isRegex ? new RegExp(match.source, match.flags) : null;
    if (!isRegex) b82.Utilities.checkString("match", match);
    for (const id in counts) {
      if (!Object.hasOwn(counts, id)) continue;
      const count = counts[id];
      if (count <= 0) continue;
      if (regex) regex.lastIndex = 0;
      if (isRegex && regex.test(id) || // Test each ID independently.
      !isRegex && id.includes(match)) {
        out.push({ id, count });
      }
    }
    return out;
  };
})(b8);
(function(b82) {
  b82.Intro = {};
  const bgIntro = `mBmYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29oMBBACDAAMEgwADBIMBBACDAQQAgwADBIMAAwSDAQQAgwEEAIMBBACDAw8EgwMPBIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAhwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2mCyHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaDAQQAgwADBIMAAwSDAAMEgwEEAIMYegMEgxiZAwSDAQQAgwEEAIMBBACDAwMEgwMDBIMBBACDAQQAgxgpAwSDGCkDBIMBBACDAQQAgwEEAIMBBACHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29oMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDFwMEgwEDBIMYlw8DgxgYAwSDAQQAgwEEAIMBBACHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocRAwT0oPb2hxEDBPSg9vaYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxEDBPSg9vaHEQME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29oMPBQSDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAhwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxkB5QME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocRAwT0oPb2hxEDBPSg9vaYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29oMBBACDAQQAgwEEAIMYcgMEgxg9AwSDGD0DBIMYPQMEgxg9AwSDGD0DBIMYPQMEgxg9AwSDGD0DBIMYPQMEgxg9AwSDGD0DBIMYcwMEgxgdBQSDAQQAgxEDBIMRAwSHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29oMBBACDAQQAgwEEAIMYTgMEgxicBA+DEw8EgwAPBIMBDwSDGGEED4MADwSDAQ8EgxhhBA+DAA8EgxicBA+DEw8EgxhQAwSDGCsFBIMBBACDEQMEgxEDBIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29pgshwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2gwEEAIMBBACDAQQAgxhOAwSDAQ8EgximBA+DAA8EgwEPBIMYYQQPgwAPBIMDBA+DGGEED4MADwSDGK4ED4MYJQ8EgxhQAwSDGCsFBIMBBACDAQQAgwEEAIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29pgshwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxgpAwT0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29oMBBACDEQMEgxEDBIMYTgMEgxiuBA+DGCUPBIMADwSDAwQPgwEPBIMADwSDAQ8EgwEPBIMADwSDAwQPgwAPBIMYUAMEgxgrAQSDAQQAgwEEAIMBBACHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHFwME9KD29ocBAwT0oPb2hxgYAwT0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaDAQQAgxEDBIMRAwSDGE4DBIMBBACDAQQAgwAPBIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgxhQAwSDGCsBBIMBBACDAQQAgwEEAIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxEDBPSg9vaHEQME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29pgshwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2gwEEAIMBBACDAQQAgxhOAwSDAQoEgxgsBAqDAQoEgwEEAIMDBAqDAQQAgwEKBIMYKAoEgwEKBIMBBACDAQoEgxhQAwSDGCsFBIMQBQSDAQQAgwEEAIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxEDBPSg9vaHEQME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29pgshwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxEDBPSg9vaHEQME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2gwEEAIMYKQMEgwEEAIMYTgMEgwEKBIMBCgSDAQoEgwEEAIMBCgSDAQQAgwEKBIMDBAqDAwQKgwEEAIMBCgSDGFADBIMYKwUEgwEEAIMBBACDAQQAhwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxiaAwT0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29pgshwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxEDBPSg9vaHEQME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocXAwT0oPb2gxiXDwODGJcPA4MYGAMEgxhOAwSDAwQKgxgsCgSDAQoEgwEEAIMBCgSDAQQAgwEKBIMYKAQKgwEKBIMBBACDAwQKgxhQAwSDGCsBBIMBBACDAQQAgwMDBIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocYSAME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29oMBBACDAQQAgwEEAIMYhAMEgxhhAwSDGGEDBIMYYQMEgxhhAwSDGGEDBIMYYQMEgxhhAwSDGGEDBIMYYQMEgxhhAwSDGGEDBIMYhQMEgxgrBQSDAQQAgwEEAIMBBACHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHGH4DBPSg9vaHGDcDBPSg9vaHGDcDBPSg9vaHGJsDBPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2mCyHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaDAQQAgwEEAIMBBACDGC4FBIMYGQQFgxgZBAWDGBkEAYMYGQQBgxgZBAWDGBkEBYMYGQQFgxgZBAGDGBkEBYMYGQQBgxgZBAWDGBkEBYMYLwUEgwEEAIMBBACDGKwDBIcYNwME9KD29ocYNwME9KD29ocYNwME9KD29ocYXAME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaYLIcRAwT0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHGDYDBPSg9vaHGDcDBPSg9vaHGDcDBPSg9vaHGDcDBPSg9vaDGDcDBIMYNwMEgxg4AwSDAQQAgwEEAIMBBACDAQQAgwEEBIMBBASDAQQEgwEEBIMBBASDAQQAgwEEAIMBBACDAQQAgxkB5QMEgwEEAIMBBACDAQQAhwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2mCyHEQME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxhIAwT0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2gwEEAIMBBACDGEoDBIMBBACDAQQAgwAFBIMABQSDAAUEgwAFBIMDAwSDAwMEgwMDBIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAhwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2mCyHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHGKwDBPSg9vaHGDcDBPSg9vaHGFwDBPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaDAA8EgwEEAIMYWgMEgxg3AwSDGJsDBIMBBACDAQQAgwEEAIMBBACDAw8EgwMDBIMDAwSDAAUEgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29pgshwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2gxgcCgSDGB0KBIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAQQAgxgpAwSDAQQAgwEEAIMBBACHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaYLIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocYdAME9KD29ocYhgME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2gxguCgSDGC8KBIMBBACDAQQAgwEEAIMBBACDAQQAgwEEAIMYKQMEgxgpAwSDAQQAgwEEAIMBBACDAQQAgwEEAIMXAwSDAQMEgxgYAwSDAAMEgwEEAIcYdAME9KD29ocYhgME9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2mCyHFgUE9KD29ocYKAUE9KD29ocYdAME9KD29ocBBAD0oPb2hwEEAPSg9vaHDQUE9KD29ocBBAD0oPb2hwEEAPSg9vaHFgME9KD29ocYKAME9KD29ocBBAD0oPb2hwEEAPSg9vaDAQQAgwEEAIMBBACDAA8EgwADBIMAAwSDAQQAgxcDBIMCAwSDAQMEgxgYAwSDAQQAgwEEAIMBBACDAQQAgwEEAIMBBACDAAMEgwADBIMYdAMEhwEEAPSg9vaHAQQA9KD29ocQAwT0oPb2hwEEAPSg9vaHAQQA9KD29ocBBAD0oPb2hxh0AwT0oPb2hxiGAwT0oPb2hwEEAPSg9vaHAQQA9KD29ocWBQT0oPb2hxgoBQT0oPb2mCyHAAEF9KD29ocAAQX0oPb2hxgoBQT0oPb2hxYFBPSg9vaHGCgFBPSg9vaHAQQA9KD29ocYhgME9KD29ocWAwT0oPb2hwAFA/Sg9vaHAAUD9KD29ocYKAME9KD29ocYKQUE9KD29oMWAwSDGCgDBIMBBACDAQQAgxh0AwSDEAMEgwEEAIMBBACDAQQAgwADBIMAAwSDAQQAgwEEAIMBBACDFgMEgxgoAwSDGHQDBIMYhgMEgxkBbAUEgwAFBIcBBAD0oPb2hwEEAPSg9vaHAQQA9KD29ocYhgME9KD29ocYKQUE9KD29ocYdAME9KD29ocBBAD0oPb2hwEEAPSg9vaHGIYDBPSg9vaHFgUE9KD29ocAAQX0oPb2hwABBfSg9vaYLIcAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHGCgFBPSg9vaHFgME9KD29ocABQP0oPb2hwAFA/Sg9vaHAAUD9KD29ocWBQP0oPb2hwABBfSg9vaDGCgFA4MABQODGCgDBIMYdAMEgwEEAIMBBACDDQUEgwEEAIMBBACDGHQDBIMYhgMEgxYDBIMYKAMEgxYDBIMBAwSDAQMEgxADBIMYtAUEgwABBYMDAQWHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hxgoBQT0oPb2hwEEAPSg9vaHAQQA9KD29ocWBQT0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2mCyHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHGCgFA/Sg9vaHAAUD9KD29ocABQP0oPb2hxYFA/Sg9vaHAAEF9KD29ocAAQX0oPb2gwABBYMYKAUDgwAFA4MYKAMEgxi4BQSDAQQAgwEEAIMYhgMEgxh0AwSDGLgFBIMPAwSDCwMEgwEDBIMBAwSDGQFqBQODAQMEgxicBQODAAMFgwABBYMBBQSHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHGCgFBPSg9vaHFgUE9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2mCyHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaDAwEFgwEFBIMBBQSDAQUEgwEFBIMBBQSDAQUEgwEFBIMBBQSDAQUEgwEFBIMBBQSDAQUEgwEFBIMBBQSDAQUEgwEFBIMBBQSDDwEFgxEBBYcAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29pgshwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2gxEBBYMRAQWDAwEFgwMBBYMDAQWDAwEFgwAPBYMDAQWDAwEFgwAPBYMADwWDAA8FgwMBBYMADwWDAA8FgwAPBYMPAQWDCwEFgxEBBYMLAQWHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vaHAAEF9KD29ocAAQX0oPb2hwABBfSg9vY=`;
  b82.Intro.loading = async function() {
    const prefix = "8> ";
    b82.color(0, 4);
    b82.cls();
    b82.locate(1, 1);
    b82.print(prefix + "b8 Loading...\n");
    await b82.Async.wait(0.4);
  };
  b82.Intro.splash = async function() {
    const titleScreen = b82.Tilemap.load(bgIntro);
    b82.cls();
    const titleX = Math.floor((b82.CONFIG.SCREEN_COLS - titleScreen[0].length) / 2);
    const titleY = 0;
    b82.locate(titleX, titleY);
    b82.Tilemap.draw(titleScreen);
    let message = "Click to start";
    if (b82.Core.isTouchDevice()) message = "Tap to start";
    b82.color(4, 5);
    b82.locate(0, b82.CONFIG.SCREEN_ROWS - 2);
    b82.printCentered(message, b82.CONFIG.SCREEN_COLS);
    await b82.Input.readPointerAsync();
    b82.color(15, 0);
    b82.cls();
  };
})(b8);
(function(b82) {
  b82.Input = {};
  const KEY_ALIASES_ = {
    W: ["W", "ArrowUp"],
    A: ["A", "ArrowLeft"],
    S: ["S", "ArrowDown"],
    D: ["D", "ArrowRight"],
    ENTER: ["Enter", "Escape"],
    Z: ["Z", "ButtonA"],
    N: ["N", "ButtonA"],
    X: ["X", "ButtonB"],
    M: ["M", "ButtonB"],
    " ": [" ", "Space"]
  };
  let keysHeldRaw_ = /* @__PURE__ */ new Set();
  let gameJustPressed_ = /* @__PURE__ */ new Set();
  const active_ = () => contexts_[contexts_.length - 1];
  let contexts_ = [createDefaultContext_()];
  let pointer_ = createPointerState_();
  b82.Input.pointerX = function() {
    return pointer_.x;
  };
  b82.Input.pointerY = function() {
    return pointer_.y;
  };
  b82.Input.pointerJustPressed = function() {
    return pointer_.justPressed;
  };
  b82.Input.pointerJustReleased = function() {
    return pointer_.justReleased;
  };
  b82.Input.pointerTile = function() {
    return {
      col: Math.floor(pointer_.x / b82.CONFIG.CHR_WIDTH),
      row: Math.floor(pointer_.y / b82.CONFIG.CHR_HEIGHT)
    };
  };
  b82.Input.pushContext = function(name, opts = {}) {
    contexts_.push(
      {
        name,
        capture: !!opts.capture,
        // if true, gameplay polling should be blocked
        passthrough: opts.passthrough ?? false,
        // if true, still allow gameplay justPressed
        rawKeys: !!opts.rawKeys,
        queue: []
      }
    );
  };
  b82.Input.popContext = function() {
    if (contexts_.length > 1) contexts_.pop();
  };
  b82.Input.withContext = async function(name, opts, fn) {
    b82.Input.pushContext(name, opts);
    try {
      return await fn();
    } finally {
      b82.Input.popContext();
    }
  };
  b82.Input.reset = function() {
    keysHeldRaw_ = /* @__PURE__ */ new Set();
    gameJustPressed_ = /* @__PURE__ */ new Set();
    contexts_ = [createDefaultContext_()];
    pointer_ = createPointerState_();
    unbindEvents_();
    b82.Input.onEndFrame();
  };
  b82.Input.init = function() {
    b82.Input.reset();
    bindEvents_();
  };
  b82.Input.keyHeld = function(keyName) {
    return keysHeldRaw_.has(keyName.toUpperCase());
  };
  b82.Input.keyJustPressed = function(keyName) {
    const ctx = active_();
    const key = keyName.toUpperCase();
    if (ctx.capture && !ctx.passthrough) return false;
    return gameJustPressed_.has(key);
  };
  b82.Input.onEndFrame = function() {
    gameJustPressed_.clear();
    pointer_.justPressed = false;
    pointer_.justReleased = false;
  };
  b82.Input.onKeyDown = function(e) {
    const keys = b82.Input.getKeys(e.key);
    const ctx = active_();
    const readKeys = ctx.rawKeys ? [e.key] : keys;
    preventDefaultKeyBehaviour_(e);
    addKeysToSet_(keysHeldRaw_, keys);
    if (!ctx.capture || ctx.passthrough) {
      addKeysToSet_(gameJustPressed_, keys);
    }
    if (ctx.capture) {
      ctx.queue.push(readKeys);
      if (b82.Core.hasPendingAsync("b8.Async.key")) {
        b82.Core.resolveAsync("b8.Async.key", ctx.queue.shift());
      }
      return;
    }
    if (b82.Core.hasPendingAsync("b8.Async.key")) {
      b82.Core.resolveAsync("b8.Async.key", readKeys);
    }
  };
  b82.Input.onKeyUp = function(e) {
    if (!e.key) return;
    removeKeysFromSet_(keysHeldRaw_, b82.Input.getKeys(e.key));
  };
  b82.Input.readKeyAsync = function() {
    const ctx = active_();
    if (ctx.capture && ctx.queue.length > 0) {
      return Promise.resolve(ctx.queue.shift());
    }
    return new Promise(
      (resolve, reject) => {
        b82.Core.startAsync("b8.Async.key", resolve, reject);
      }
    );
  };
  b82.Input.readPointerAsync = function() {
    return new Promise(
      (resolve, reject) => {
        b82.Core.startAsync("b8.Async.pointer", resolve, reject);
      }
    );
  };
  b82.Input.getKeys = function(key) {
    return KEY_ALIASES_[key.toUpperCase()] || [key];
  };
  b82.Input.onPointerDown = function(e) {
    const pos = b82.Core.clientToCanvas(e.clientX, e.clientY);
    pointer_.x = pos.x;
    pointer_.y = pos.y;
    pointer_.pressX = pos.x;
    pointer_.pressY = pos.y;
    pointer_.isDown = true;
    pointer_.justPressed = true;
    b82.Core.realCanvas.setPointerCapture(e.pointerId);
    if (b82.Core.hasPendingAsync("b8.Async.pointer")) {
      b82.Core.resolveAsync("b8.Async.pointer", pos);
    }
  };
  b82.Input.onPointerUp = function(e) {
    const pos = b82.Core.clientToCanvas(e.clientX, e.clientY);
    pointer_.x = pos.x;
    pointer_.y = pos.y;
    pointer_.isDown = false;
    pointer_.justReleased = true;
    pointer_.tapX = pos.x;
    pointer_.tapY = pos.y;
  };
  b82.Input.onPointerMove = function(e) {
    const pos = b82.Core.clientToCanvas(e.clientX, e.clientY);
    pointer_.x = pos.x;
    pointer_.y = pos.y;
  };
  b82.Input.onPointerCancel = function() {
    pointer_.isDown = false;
    pointer_.justPressed = false;
    pointer_.justReleased = false;
  };
  b82.Input.pointerHeld = function() {
    return !!pointer_.isDown;
  };
  b82.Input.hasTap = function() {
    return pointer_.tapX !== null && pointer_.tapY !== null;
  };
  b82.Input.tapTile = function() {
    if (pointer_.tapX === null || pointer_.tapY === null) return null;
    return {
      col: Math.floor(pointer_.tapX / b82.CONFIG.CHR_WIDTH),
      row: Math.floor(pointer_.tapY / b82.CONFIG.CHR_HEIGHT)
    };
  };
  b82.Input.consumeTap = function() {
    pointer_.tapX = null;
    pointer_.tapY = null;
  };
  b82.Input.readLine = async function(prompt2 = "Enter text:", initString = "", maxLen = 100, maxWidth = -1) {
    return b82.Input.withContext("text", { capture: true, rawKeys: true }, async () => {
      if (prompt2 && prompt2.length > 0) {
        b82.print(prompt2 + "\n> ");
      }
      if (b82.Core.isMobile()) {
        return await handleMobileInput(prompt2, initString, maxLen, maxWidth);
      }
      return await handleDesktopInput(initString, maxLen, maxWidth);
    });
  };
  async function handleMobileInput(prompt2, initString, maxLen, maxWidth) {
    const textInput = await readPrompt(prompt2, initString, maxLen, maxWidth);
    b82.print(textInput + "\n");
    await b82.Async.wait(0.2);
    return textInput;
  }
  async function handleDesktopInput(initString, maxLen, maxWidth) {
    const startCol = b82.Core.drawState.cursorCol;
    const startRow = b82.Core.drawState.cursorRow;
    let curCol = startCol;
    let curRow = startRow;
    let curStrings = [initString];
    let curPos = 0;
    const cursorWasVisible = b82.Core.drawState.cursorVisible;
    b82.CursorRenderer.setCursorVisible(true);
    try {
      while (true) {
        b82.Core.setCursorLocation(curCol, curRow);
        b82.TextRenderer.print(curStrings[curPos] || "");
        const keys = await b82.Input.readKeyAsync();
        for (const key of keys) {
          if (key === "Backspace") {
            if (curStrings[curPos].length === 0) {
              if (curPos === 0) {
                continue;
              }
              curPos--;
              curRow--;
            }
            curStrings[curPos] = curStrings[curPos].length > 0 ? curStrings[curPos].substring(0, curStrings[curPos].length - 1) : curStrings[curPos];
            b82.Core.setCursorLocation(curCol + b82.TextRenderer.measure(curStrings[curPos]).cols, curRow);
            b82.TextRenderer.print(" ");
            b82.Sfx.play(b82.CONFIG.SFX.TYPING);
          } else if (key === "Enter") {
            b82.Sfx.play(b82.CONFIG.SFX.TYPING);
            return curStrings.join("");
          } else if (key.length === 1) {
            if (curStrings.join("").length < maxLen || maxLen === -1) {
              curStrings[curPos] += key;
              if (maxWidth !== -1 && curStrings[curPos].length >= maxWidth) {
                b82.TextRenderer.print(curStrings[curPos].charAt(curStrings[curPos].length - 1));
                curCol = startCol;
                curPos++;
                curStrings[curPos] = "";
                curRow++;
              }
            }
            b82.Sfx.play(b82.CONFIG.SFX.TYPING);
          }
        }
      }
    } finally {
      b82.CursorRenderer.setCursorVisible(cursorWasVisible);
    }
  }
  const readPrompt = async function(promptString = "Enter text:", initString = "", maxLen = 100, maxWidth = -1) {
    let valid = false;
    let textInput = "";
    const allowedChars = b82.CONFIG.CHRS;
    do {
      await b82.Async.wait(0.333);
      textInput = prompt(promptString, initString);
      if (textInput === null) return "";
      textInput = textInput.trim();
      textInput = textInput.split("").filter((char) => allowedChars.includes(char)).join("");
      if (maxLen !== -1) {
        textInput = textInput.substring(0, maxLen);
      }
      valid = textInput.length > 0;
    } while (valid === false);
    return textInput;
  };
  function createDefaultContext_() {
    return {
      name: "game",
      capture: false,
      passthrough: true,
      rawKeys: false,
      queue: []
    };
  }
  function createPointerState_() {
    return {
      x: 0,
      y: 0,
      isDown: false,
      justPressed: false,
      justReleased: false,
      pressX: 0,
      pressY: 0,
      tapX: null,
      tapY: null
    };
  }
  function bindEvents_() {
    window.addEventListener("keydown", b82.Input.onKeyDown);
    window.addEventListener("keyup", b82.Input.onKeyUp);
    const canvas = b82.Core.realCanvas;
    canvas?.addEventListener("pointerdown", b82.Input.onPointerDown);
    canvas?.addEventListener("pointerup", b82.Input.onPointerUp);
    canvas?.addEventListener("pointermove", b82.Input.onPointerMove);
    canvas?.addEventListener("pointercancel", b82.Input.onPointerCancel);
  }
  function unbindEvents_() {
    window.removeEventListener("keydown", b82.Input.onKeyDown);
    window.removeEventListener("keyup", b82.Input.onKeyUp);
    const canvas = b82.Core.realCanvas;
    canvas?.removeEventListener("pointerdown", b82.Input.onPointerDown);
    canvas?.removeEventListener("pointerup", b82.Input.onPointerUp);
    canvas?.removeEventListener("pointermove", b82.Input.onPointerMove);
    canvas?.removeEventListener("pointercancel", b82.Input.onPointerCancel);
  }
  function addKeysToSet_(set, keys) {
    for (const key of keys) {
      set.add(key.toUpperCase());
    }
  }
  function removeKeysFromSet_(set, keys) {
    for (const key of keys) {
      set.delete(key.toUpperCase());
    }
  }
  function preventDefaultKeyBehaviour_(e) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
  }
})(b8);
(function(b82) {
  b82.Image = b82.Image || {};
  b82.Image.quantiseImageData = function(imageData, lookupTable) {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const { r: pr, g: pg, b: pb } = b82.Image.findClosestColorUsingLookup(r, g, b, lookupTable);
      data[i] = pr;
      data[i + 1] = pg;
      data[i + 2] = pb;
    }
    return imageData;
  };
  b82.Image.loadImageAsync = async function(src) {
    return new Promise(
      (resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
        img.src = src;
      }
    ).catch((error) => {
      b82.Utilities.fatal(error);
    });
  };
  b82.Image.findClosestColorUsingLookup = function(r, g, b, lookupTable, bucketSize = 4) {
    const roundedR = Math.floor(r / bucketSize) * bucketSize;
    const roundedG = Math.floor(g / bucketSize) * bucketSize;
    const roundedB = Math.floor(b / bucketSize) * bucketSize;
    const key = `${roundedR},${roundedG},${roundedB}`;
    return lookupTable[key];
  };
  const colorLookupTable = {};
  let colorLookupKey = null;
  b82.Image.generateColorLookupTable = function(palette, bucketSize = 4) {
    const lookupKey = JSON.stringify([palette, bucketSize]);
    if (colorLookupKey === lookupKey) {
      return colorLookupTable;
    }
    for (const key of Object.keys(colorLookupTable)) {
      delete colorLookupTable[key];
    }
    colorLookupKey = lookupKey;
    const rgbPalette = palette.map((color) => b82.Utilities.hexToRgb(color));
    for (let r = 0; r < 256; r += bucketSize) {
      for (let g = 0; g < 256; g += bucketSize) {
        for (let b = 0; b < 256; b += bucketSize) {
          const key = `${r},${g},${b}`;
          colorLookupTable[key] = findClosestColor(r, g, b, rgbPalette);
        }
      }
    }
    return colorLookupTable;
  };
  function findClosestColor(r, g, b, palette) {
    let closestColor = null;
    let closestDistance = Infinity;
    for (const color of palette) {
      const distance = Math.pow(color.r - r, 2) + // Difference in red channel, squared
      Math.pow(color.g - g, 2) + // Difference in green channel, squared
      Math.pow(color.b - b, 2);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestColor = color;
      }
    }
    return closestColor;
  }
  const _bayer = {
    2: [
      -0.375,
      0.125,
      0.375,
      -0.125
    ],
    4: [
      -0.46875,
      0.03125,
      -0.34375,
      0.15625,
      0.28125,
      -0.21875,
      0.40625,
      -0.09375,
      -0.28125,
      0.21875,
      -0.40625,
      0.09375,
      0.46875,
      -0.03125,
      0.34375,
      -0.15625
    ],
    8: (() => {
      const base = [
        [0, 48, 12, 60, 3, 51, 15, 63],
        [32, 16, 44, 28, 35, 19, 47, 31],
        [8, 56, 4, 52, 11, 59, 7, 55],
        [40, 24, 36, 20, 43, 27, 39, 23],
        [2, 50, 14, 62, 1, 49, 13, 61],
        [34, 18, 46, 30, 33, 17, 45, 29],
        [10, 58, 6, 54, 9, 57, 5, 53],
        [42, 26, 38, 22, 41, 25, 37, 21]
      ];
      const nrm = [];
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const v = base[y][x] / 64;
          nrm.push(v - 0.5);
        }
      }
      return nrm;
    })()
  };
  b82.Image.ditherOrdered = function(imageData, mapFn, opts = {}) {
    const size = opts.size || 4;
    const strength = opts.strength ?? 0.5;
    const amplitude = opts.amplitude ?? 24;
    const mat = _bayer[size];
    if (!mat) throw new Error("Unsupported Bayer size. Use 2, 4, or 8.");
    const data = imageData.data;
    const w = imageData.width;
    const h = imageData.height;
    const idx = (x, y) => 4 * (y * w + x);
    const scale = amplitude * strength;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = idx(x, y);
        const t = mat[y % size * size + x % size];
        const r = b82.Utilities.clamp(data[i] + t * scale, 0, 255);
        const g = b82.Utilities.clamp(data[i + 1] + t * scale, 0, 255);
        const b = b82.Utilities.clamp(data[i + 2] + t * scale, 0, 255);
        const q = mapFn(r, g, b);
        data[i] = q.r;
        data[i + 1] = q.g;
        data[i + 2] = q.b;
      }
    }
    return imageData;
  };
})(b8);
(function(b82) {
  "use strict";
  b82.ECS = {};
  let nextId = 1;
  let components = /* @__PURE__ */ new Map();
  let grid = [];
  let systems = /* @__PURE__ */ new Map();
  function makeEntity() {
    return nextId++;
  }
  function bucket(name) {
    if (!components.has(name)) components.set(name, /* @__PURE__ */ new Map());
    return components.get(name);
  }
  b82.ECS.entitiesAt = function(col, row) {
    return grid[row]?.[col] ?? [];
  };
  b82.ECS.addSystem = function(name, fn, order = 100) {
    b82.Utilities.checkFunction("fn", fn);
    b82.Utilities.checkString("name", name);
    b82.Utilities.checkInt("order", order);
    if (systems.has(name)) b82.Utilities.warn(`ECS: overwriting existing system "${name}"`);
    systems.set(name, { fn, order });
  };
  b82.ECS.addSystemOnce = function(name, fn, order = 0) {
    if (typeof name === "function") [name, fn] = [fn, name];
    b82.Utilities.checkFunction("fn", fn);
    b82.Utilities.checkString("name", name);
    b82.Utilities.checkInt("order", order);
    if (systems.has(name)) return;
    b82.ECS.addSystem(name, fn, order);
  };
  b82.ECS.removeSystem = function(name) {
    systems.delete(name);
  };
  b82.ECS.run = function(dt, filter = () => true) {
    [...systems.entries()].sort((a, b) => a[1].order - b[1].order).forEach(
      ([name, { fn }]) => {
        if (filter(name)) fn(dt);
      }
    );
  };
  b82.ECS.addComponent = function(id, name = null, data = {}) {
    b82.Utilities.checkInt("id", id);
    b82.Utilities.checkString("name", name);
    b82.Utilities.checkObject("data", data);
    if ("Loc" === name) b82.ECS.removeComponent(id, name);
    bucket(name).set(id, data);
    if ("Loc" === name) b82.ECS.setLoc(id, data.col, data.row);
  };
  b82.ECS.setComponent = function(id, name, data) {
    b82.ECS.addComponent(id, name, data);
  };
  b82.ECS.setLoc = function(id, col, row) {
    b82.Utilities.checkInt("id", id);
    b82.Utilities.checkInt("col", col);
    b82.Utilities.checkInt("row", row);
    const loc = this.getComponent(id, "Loc");
    const oldRow = grid[loc.row];
    if (oldRow) {
      const cell = oldRow[loc.col];
      if (cell) {
        const i = cell.indexOf(id);
        if (i !== -1) cell.splice(i, 1);
      }
    }
    loc.col = col;
    loc.row = row;
    if (!grid[row]) grid[row] = [];
    if (!grid[row][col]) grid[row][col] = [];
    grid[row][col].push(id);
  };
  b82.ECS.getComponents = function(name) {
    b82.Utilities.checkString("name", name);
    return components.get(name) ?? /* @__PURE__ */ new Map();
  };
  b82.ECS.getEntity = function(id) {
    b82.Utilities.checkInt("id", id);
    const out = {};
    for (const [name, map] of components) {
      const data = map.get(id);
      if (data) out[name] = data;
    }
    return out;
  };
  b82.ECS.get = b82.ECS.getEntity;
  b82.ECS.getAllEntities = function() {
    const entitySet = /* @__PURE__ */ new Set();
    for (const compMap of components.values()) {
      for (const id of compMap.keys()) {
        entitySet.add(id);
      }
    }
    return [...entitySet];
  };
  b82.ECS.getComponent = function(id, name) {
    b82.Utilities.checkInt("id", id);
    b82.Utilities.checkString("name", name);
    return components.get(name)?.get(id);
  };
  b82.ECS.hasComponent = function(id, name) {
    b82.Utilities.checkInt("id", id);
    b82.Utilities.checkString("name", name);
    return components.get(name)?.has(id) ?? false;
  };
  b82.ECS.removeComponent = function(id, name) {
    b82.Utilities.checkInt("id", id);
    b82.Utilities.checkString("name", name);
    if ("Loc" === name) {
      const loc = this.getComponent(id, "Loc");
      if (loc) {
        const cell = grid[loc.row]?.[loc.col];
        const index = cell ? cell.indexOf(id) : -1;
        if (index !== -1) cell.splice(index, 1);
      }
    }
    components.get(name)?.delete(id);
  };
  b82.ECS.removeEntity = function(id) {
    const loc = this.getComponent(id, "Loc");
    if (loc) {
      const cell = grid[loc.row]?.[loc.col];
      if (cell) cell.splice(cell.indexOf(id), 1);
    }
    for (const store of components.values()) store.delete(id);
  };
  b82.ECS.create = function(bundle) {
    b82.Utilities.checkObject("bundle", bundle);
    const id = makeEntity();
    for (const [name, data] of Object.entries(bundle)) {
      b82.ECS.addComponent(id, name, data);
    }
    return id;
  };
  b82.ECS.query = function(...names) {
    if (names.length === 0) return [];
    if (names.length === 1 && Array.isArray(names[0])) names = names[0];
    const base = components.get(names[0]);
    if (!base) return [];
    if (names.length === 1) return [...base.keys()];
    return [...base.keys()].filter(
      (id) => names.every((n) => components.get(n)?.has(id))
    );
  };
  b82.ECS.countByType = function(typeName) {
    const typeMap = components.get("Type");
    if (!typeMap) return 0;
    let count = 0;
    for (const comp of typeMap.values()) {
      if (comp.name === typeName) count++;
    }
    return count;
  };
  b82.ECS.reset = function() {
    components = /* @__PURE__ */ new Map();
    systems = /* @__PURE__ */ new Map();
    grid = [];
    nextId = 1;
  };
})(b8);
(function(b82) {
  b82.CursorRenderer = {};
  let blinkCycle_ = 0;
  let toggleBlinkHandle_ = null;
  b82.CursorRenderer.setCursorVisible = function(visible) {
    b82.Utilities.checkBoolean("visible", visible);
    if (b82.Core.drawState.cursorVisible === visible) return;
    b82.Core.drawState.cursorVisible = visible;
    blinkCycle_ = 0;
    b82.Renderer.render();
    if (toggleBlinkHandle_ !== null) {
      clearInterval(toggleBlinkHandle_);
      toggleBlinkHandle_ = null;
    }
    if (visible) {
      toggleBlinkHandle_ = setInterval(
        () => advanceBlink_(),
        b82.CONFIG.CURSOR.BLINK_INTERVAL
      );
    }
  };
  b82.CursorRenderer.draw = function(targetCtx) {
    b82.Utilities.checkInstanceOf("targetCtx", targetCtx, CanvasRenderingContext2D);
    if (!b82.Core.drawState.cursorVisible || blinkCycle_ <= 0) return;
    const font = b82.TextRenderer.getFont();
    const realX = b82.Core.drawState.cursorCol * b82.CONFIG.CHR_WIDTH;
    const realY = b82.Core.drawState.cursorRow * b82.CONFIG.CHR_HEIGHT;
    targetCtx.fillStyle = b82.Core.getColorHex(b82.Core.drawState.fgColor);
    targetCtx.fillRect(
      realX + 1,
      realY + 1,
      font.charWidth_ - 2,
      font.charHeight_ - 2
    );
  };
  function advanceBlink_() {
    blinkCycle_ = (blinkCycle_ + 1) % 2;
    b82.Renderer.render();
  }
})(b8);
(function(b82) {
  b82.Core = {};
  b82.Core.realCanvas = null;
  b82.Core.realCtx = null;
  b82.Core.offCanvas = null;
  b82.Core.offCtx = null;
  b82.Core.container = null;
  b82.Core.startTime = 0;
  b82.Core.deltaTime = 0;
  b82.Core.crashed = false;
  b82.Core.crashing = false;
  b82.Core.drawState = {
    fgColor: 7,
    bgColor: 0,
    // -1 means transparent
    cursorCol: 0,
    cursorRow: 0,
    cursorVisible: false
    // Don't change this directly, use cursorRenderer.setCursorVisible()
  };
  let lastFrameTime = null;
  let initDone = false;
  let updateHandler = null;
  let renderHandler = null;
  let targetDt = 0;
  let timeToNextFrame = 0;
  let pendingAsync = null;
  let running = false;
  let animationFrameId = null;
  let frameGeneration = 0;
  let viewportDepth = 0;
  b82.Core.init = function(callback, options = {}) {
    b82.Utilities.checkFunction("callback", callback);
    if (options) {
      b82.Utilities.checkObject("options", options);
    }
    b82.CONFIG = {
      ...b82.CONFIG,
      ...options
    };
    b82.Hooks.doAction("beforeInit");
    b82.Core.resetAll();
    b82.Core.setColor(0, 15);
    b82.Core.initScreenshot();
    b82.Core.asyncInit(callback);
    b82.Core.startTime = b82.Core.getNow();
    b82.Hooks.doAction("afterInit");
    b82.Utilities.event("initComplete");
  };
  b82.Core.resetAll = function() {
    for (const ns in b82) {
      if (ns === "Inventory") continue;
      if (b82[ns] && typeof b82[ns].reset === "function") {
        b82[ns].reset();
      }
    }
    if (b82.Inventory) b82.Inventory.init();
  };
  b82.Core.reset = function() {
    b82.Core.drawState.fgColor = 7;
    b82.Core.drawState.bgColor = 0;
    b82.Core.drawState.cursorCol = 0;
    b82.Core.drawState.cursorRow = 0;
    b82.Core.drawState.cursorVisible = false;
    b82.Core.crashed = false;
    pendingAsync = false;
    lastFrameTime = null;
    window.removeEventListener("resize", b82.Core.updateLayout);
    document.removeEventListener("pointerup", _takeScreenshot);
    document.removeEventListener("keyup", _takeScreenshot);
    b82.Core.stopFrame();
  };
  b82.Core.initialized = function() {
    return initDone;
  };
  b82.Core.asyncInit = async function(callback = null) {
    b82.Utilities.log("b8 System initializing");
    b82.CONFIG.SCREEN_WIDTH = b82.CONFIG.SCREEN_COLS * b82.CONFIG.CHR_WIDTH;
    b82.CONFIG.SCREEN_HEIGHT = b82.CONFIG.SCREEN_ROWS * b82.CONFIG.CHR_HEIGHT;
    b82.Core.realCanvas = document.createElement("canvas");
    if (b82.CONFIG.CANVAS_SETTINGS && b82.CONFIG.CANVAS_SETTINGS.CANVAS_ID) {
      b82.Core.realCanvas.setAttribute("id", b82.CONFIG.CANVAS_SETTINGS.CANVAS_ID);
    }
    if (b82.CONFIG.CANVAS_SETTINGS && b82.CONFIG.CANVAS_SETTINGS.CANVAS_CLASSES) {
      for (const className of b82.CONFIG.CANVAS_SETTINGS.CANVAS_CLASSES) {
        b82.Core.realCanvas.classList.add(className);
      }
    }
    b82.Core.realCanvas.style.touchAction = "none";
    b82.Core.realCanvas.style.userSelect = "none";
    b82.Core.realCanvas.style.imageRendering = "pixelated";
    b82.Core.realCanvas.addEventListener("touchstart", (e) => e.preventDefault());
    b82.Core.container = document.createElement("div");
    b82.Core.container.setAttribute("style", "");
    b82.Core.container.id = "b8";
    b82.Core.container.style.display = "block";
    b82.Core.container.style.lineHeight = "0";
    b82.Core.container.style.position = "relative";
    b82.Core.container.appendChild(b82.Core.realCanvas);
    b82.Core.getBeepContainerEl().appendChild(b82.Core.container);
    b82.Core.offCanvas = new OffscreenCanvas(b82.CONFIG.SCREEN_WIDTH, b82.CONFIG.SCREEN_HEIGHT);
    b82.Core.offCtx = b82.Core.offCanvas.getContext(
      "2d",
      {
        alpha: false,
        colorSpace: "srgb",
        desynchronized: true
      }
    );
    b82.Core.offCtx.imageSmoothingEnabled = false;
    await b82.TextRenderer.initAsync();
    b82.Input.init();
    b82.Core.updateLayout(false);
    window.addEventListener("resize", _resizeHandler);
    if (b82.Core.isMobile()) {
      b82.Joystick.setup();
    }
    initDone = true;
    b82.Utilities.log("b8 System initialized");
    await b82.Intro.loading();
    await b82.Intro.splash();
    if (callback) {
      await callback();
    }
  };
  b82.Core.getBeepContainerEl = function() {
    let container = document.body;
    if (b82.CONFIG.CANVAS_SETTINGS && b82.CONFIG.CANVAS_SETTINGS.CONTAINER) {
      const containerSpec = b82.CONFIG.CANVAS_SETTINGS.CONTAINER;
      if (typeof containerSpec === "string") {
        container = document.getElementById(containerSpec.replace("#", ""));
        if (!container) {
          b82.Utilities.fatal("b8: Could not find container element with ID: " + containerSpec);
        }
      } else if (containerSpec instanceof HTMLElement) {
        container = containerSpec;
      } else {
        b82.Utilities.error("b8: b8.CONFIG.CANVAS_SETTINGS.CONTAINER must be either an ID of an HTMLElement.");
        container = document.body;
      }
    }
    return container;
  };
  b82.Core.preflight = function(apiMethod) {
    if (b82.Core.crashed) {
      throw new Error(`Can't call API method ${apiMethod}() because the engine has crashed.`);
    }
    if (!initDone) {
      b82.Utilities.fatal(
        `Can't call API method ${apiMethod}(): API not initialized. Call initAsync() wait until it finishes before calling API methods.`
      );
    }
    if (pendingAsync) {
      b82.Utilities.fatal(
        `Can't call API method ${apiMethod}() because there is a pending async call to ${pendingAsync.name}() that hasn't finished running yet. Are you missing an 'await' keyword to wait for the async method? Use 'await ${pendingAsync.name}()',not just '${pendingAsync.name}()'`
      );
    }
  };
  b82.Core.startAsync = function(asyncMethodName, resolve, reject) {
    if (pendingAsync) {
      throw new Error(
        "Internal bug: startAsync called while pendingAsync is not null. Missing preflight() call?"
      );
    }
    pendingAsync = {
      name: asyncMethodName,
      resolve,
      reject
    };
    b82.Renderer.render();
  };
  b82.Core.hasPendingAsync = function(asyncMethodName = null) {
    if (null === asyncMethodName) {
      return !!pendingAsync;
    }
    return pendingAsync && pendingAsync.name === asyncMethodName;
  };
  b82.Core.endAsyncImpl = function(asyncMethodName, isError, result) {
    if (!pendingAsync) {
      throw new Error(`Internal bug: endAsync(${asyncMethodName}) called with no pendingAsync`);
    }
    if (pendingAsync.name !== asyncMethodName) {
      throw new Error(
        `Internal bug: endAsync(${asyncMethodName}) called but pendingAsync.name is ${pendingAsync.name}`
      );
    }
    const fun = isError ? pendingAsync.reject : pendingAsync.resolve;
    pendingAsync = null;
    fun(result);
  };
  b82.Core.resolveAsync = function(asyncMethodName, result) {
    b82.Core.endAsyncImpl(asyncMethodName, false, result);
  };
  b82.Core.failAsync = function(asyncMethodName, error) {
    b82.Core.endAsyncImpl(asyncMethodName, true, error);
  };
  b82.Core.setFrameHandlers = function(renderCallback = null, updateCallback = null, targetFps = 30) {
    updateHandler = updateCallback || (() => {
    });
    renderHandler = renderCallback || (() => {
    });
    targetDt = 1 / targetFps;
    timeToNextFrame = 0;
    lastFrameTime = b82.Core.getNow();
    b82.Core.stopFrame();
    running = true;
    animationFrameId = window.requestAnimationFrame(b82.Core.doFrame);
  };
  b82.Core.doFrame = async function() {
    if (!running) return;
    const generation = frameGeneration;
    animationFrameId = null;
    const now = b82.Core.getNow();
    let delta = (now - lastFrameTime) / 1e3;
    lastFrameTime = now;
    b82.Core.deltaTime = delta;
    delta = Math.min(delta, 0.05);
    timeToNextFrame += delta;
    let numUpdates = Math.floor(timeToNextFrame / targetDt);
    const MAX_UPDATES = 10;
    if (numUpdates > MAX_UPDATES) {
      numUpdates = MAX_UPDATES;
      timeToNextFrame = 0;
    }
    for (let i = 0; i < numUpdates; i++) {
      if (updateHandler) {
        updateHandler(targetDt);
      }
      if (!_isCurrentFrame(generation)) return;
      if (b82.Input && typeof b82.Input.onEndFrame === "function") {
        b82.Input.onEndFrame();
      }
      b82.Particles.update(targetDt);
    }
    timeToNextFrame %= targetDt;
    if (renderHandler) {
      renderHandler();
    }
    if (!_isCurrentFrame(generation)) return;
    b82.Renderer.render();
    if (_isCurrentFrame(generation)) {
      animationFrameId = window.requestAnimationFrame(b82.Core.doFrame);
    }
  };
  function _isCurrentFrame(generation) {
    return running && generation === frameGeneration;
  }
  b82.Core.stopFrame = function() {
    running = false;
    frameGeneration++;
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  };
  b82.Core.withViewport = function(x, y, width, height, draw, offsetX = 0, offsetY = 0) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("width", width, 0);
    b82.Utilities.checkNumber("height", height, 0);
    b82.Utilities.checkNumber("offsetX", offsetX);
    b82.Utilities.checkNumber("offsetY", offsetY);
    b82.Utilities.checkFunction("draw", draw);
    b82.Utilities.assert(
      Object.prototype.toString.call(draw) !== "[object AsyncFunction]",
      "Viewport drawing must be synchronous; async callbacks are unsupported."
    );
    if (width === 0 || height === 0) return;
    const ctx = b82.Core.offCtx;
    const state = { ...b82.Core.drawState };
    const text = b82.TextRenderer;
    const fonts = {
      curFont_: text.curFont_,
      curTiles_: text.curTiles_,
      curActors_: text.curActors_,
      curVfx_: text.curVfx_
    };
    const clip = new Path2D();
    clip.rect(x, y, width, height);
    ctx.save();
    viewportDepth++;
    try {
      ctx.clip(clip);
      ctx.translate(offsetX, offsetY);
      const result = draw();
      b82.Utilities.assert(
        !result || typeof result.then !== "function",
        "Viewport drawing must be synchronous; promise results are unsupported."
      );
      return result;
    } finally {
      ctx.restore();
      viewportDepth--;
      const visible = b82.Core.drawState.cursorVisible;
      Object.assign(b82.Core.drawState, state);
      Object.assign(text, fonts);
      if (visible !== state.cursorVisible) {
        b82.Core.drawState.cursorVisible = visible;
        b82.CursorRenderer.setCursorVisible(state.cursorVisible);
      }
    }
  };
  b82.Core.cls = function(bgColor = void 0) {
    bgColor = bgColor === void 0 ? b82.Core.drawState.bgColor : bgColor;
    b82.Utilities.checkNumber("bgColor", bgColor);
    const ctx = b82.Core.offCtx;
    ctx.save();
    try {
      if (viewportDepth > 0) ctx.resetTransform();
      ctx.fillStyle = b82.Core.getColorHex(bgColor);
      ctx.fillRect(0, 0, b82.Core.offCanvas.width, b82.Core.offCanvas.height);
    } finally {
      ctx.restore();
    }
    b82.Core.setCursorLocation(0, 0);
    b82.Renderer.markDirty();
  };
  b82.Core.defineColors = function(colors) {
    b82.Utilities.checkArray("colors", colors);
    b82.CONFIG.COLORS = colors.slice();
    b82.TextRenderer.regenColors();
  };
  b82.Core.setColor = function(fg, bg = void 0) {
    b82.Utilities.checkNumber("fg", fg);
    b82.Core.drawState.fgColor = Math.round(fg);
    if (bg !== void 0) {
      b82.Utilities.checkNumber("bg", bg);
      b82.Core.drawState.bgColor = Math.round(bg);
    }
  };
  b82.Core.setCursorLocation = function(col, row) {
    b82.Utilities.checkNumber("col", col);
    b82.Core.drawState.cursorCol = Math.round(col * 2) / 2;
    if (row !== void 0) {
      b82.Utilities.checkNumber("row", row);
      b82.Core.drawState.cursorRow = Math.round(row * 2) / 2;
    }
  };
  b82.Core.nextCursorLocation = function() {
    let currentCursorCol = b82.Core.drawState.cursorCol;
    let currentCursorRow = b82.Core.drawState.cursorRow;
    b82.Core.setCursorLocation(currentCursorCol + 1, currentCursorRow);
  };
  b82.Core.getColorHex = function(c2) {
    if (typeof c2 !== "number") {
      return "#f0f";
    }
    if (c2 < 0) {
      return b82.CONFIG.COLORS[0];
    }
    c2 = b82.Utilities.clamp(Math.round(c2), 0, b82.CONFIG.COLORS.length - 1);
    return b82.CONFIG.COLORS[c2];
  };
  b82.Core.getNow = function() {
    if (window.performance && window.performance.now) {
      return window.performance.now();
    }
    return (/* @__PURE__ */ new Date()).getTime();
  };
  b82.Core.drawImage = function(img, x, y, srcX, srcY, width, height) {
    b82.Utilities.checkInstanceOf("img", img, HTMLImageElement);
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    if (srcX !== void 0) b82.Utilities.checkNumber("srcX", srcX);
    if (srcY !== void 0) b82.Utilities.checkNumber("srcY", srcY);
    if (width !== void 0) b82.Utilities.checkNumber("width", width);
    if (height !== void 0) b82.Utilities.checkNumber("height", height);
    if (srcX !== void 0 && srcY !== void 0 && width !== void 0 && height !== void 0) {
      b82.Core.offCtx.drawImage(img, srcX, srcY, width, height, x, y, width, height);
    } else {
      b82.Core.offCtx.drawImage(img, x, y);
    }
  };
  b82.Core.loadImage = async function(url, options = { dither: "ordered" }) {
    const mode = options.dither || "none";
    b82.Utilities.log("load image", url);
    const img = await b82.Image.loadImageAsync(url);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const lookupTable = b82.Image.generateColorLookupTable(b82.CONFIG.COLORS);
    const mapFn = (r, g, b) => b82.Image.findClosestColorUsingLookup(r, g, b, lookupTable);
    if (mode === "ordered") {
      b82.Image.ditherOrdered(
        imageData,
        mapFn,
        {
          size: options.size || 4,
          strength: options.strength || 0.5,
          amplitude: options.amplitude || 16
        }
      );
    } else {
      b82.Image.quantiseImageData(imageData, lookupTable);
    }
    ctx.putImageData(imageData, 0, 0);
    const out = new Image();
    return new Promise(
      (resolve) => {
        out.onload = () => resolve(out);
        out.src = canvas.toDataURL();
      }
    );
  };
  b82.Core.drawRect = function(x, y, width, height, lineWidth = 1) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("width", width);
    b82.Utilities.checkNumber("height", height);
    b82.Utilities.checkNumber("lineWidth", lineWidth);
    x = Math.round(x);
    y = Math.round(y);
    width = Math.round(width);
    height = Math.round(height);
    lineWidth = Math.min(lineWidth, Math.floor(width / 2), Math.floor(height / 2));
    const oldFillStyle = b82.Core.offCtx.fillStyle;
    b82.Core.offCtx.fillStyle = b82.Core.getColorHex(b82.Core.drawState.fgColor);
    b82.Core.offCtx.fillRect(x, y, width, lineWidth);
    b82.Core.offCtx.fillRect(x, y + height - lineWidth, width, lineWidth);
    b82.Core.offCtx.fillRect(x, y, lineWidth, height);
    b82.Core.offCtx.fillRect(x + width - lineWidth, y, lineWidth, height);
    b82.Core.offCtx.fillStyle = oldFillStyle;
  };
  b82.Core.fillRect = function(x, y, width, height) {
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    b82.Utilities.checkNumber("width", width);
    b82.Utilities.checkNumber("height", height);
    b82.Core.offCtx.fillStyle = b82.Core.getColorHex(b82.Core.drawState.fgColor);
    b82.Core.offCtx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(width),
      Math.round(height)
    );
  };
  b82.Core.initScreenshot = function() {
    if (b82.Core.initialized()) {
      return;
    }
    document.addEventListener("pointerup", _takeScreenshot);
    document.addEventListener("keyup", _takeScreenshot);
  };
  b82.Core.saveScreen = function() {
    return b82.Core.offCtx.getImageData(
      0,
      0,
      b82.Core.offCanvas.width,
      b82.Core.offCanvas.height
    );
  };
  b82.Core.downloadScreenshot = function() {
    const dataUrl = b82.Core.getHighResDataURL(b82.Core.realCanvas);
    b82.Utilities.downloadFile("b8-screenshot.png", dataUrl);
  };
  let offscreenCanvas = null;
  b82.Core.getHighResDataURL = function(canvas, scale = 4, mimeType = "image/png", quality = 1) {
    if (!offscreenCanvas) {
      offscreenCanvas = document.createElement("canvas");
    }
    offscreenCanvas.width = canvas.width * scale;
    offscreenCanvas.height = canvas.height * scale;
    const offscreenCtx = offscreenCanvas.getContext("2d");
    offscreenCtx.imageSmoothingEnabled = false;
    offscreenCtx.scale(scale, scale);
    offscreenCtx.drawImage(canvas, 0, 0);
    return offscreenCanvas.toDataURL(mimeType, quality);
  };
  b82.Core.restoreScreen = function(screenData) {
    b82.Utilities.assert(viewportDepth === 0, "restoreScreen cannot be used inside a viewport.");
    b82.Utilities.checkInstanceOf("screenData", screenData, ImageData);
    b82.Core.offCtx.putImageData(screenData, 0, 0);
  };
  b82.Core.updateLayout = function(renderNow) {
    b82.Core.updateLayout2d();
    if (renderNow) {
      b82.Renderer.render();
    }
  };
  b82.Core.updateLayout2d = function() {
    b82.Core.realCtx = b82.Core.realCanvas.getContext(
      "2d",
      {
        alpha: false,
        desynchronized: true
      }
    );
    b82.Core.realCtx.imageSmoothingEnabled = false;
    b82.Core.realCtx.imageSmoothingQuality = "pixelated";
    b82.CONFIG.SCREEN_EL_WIDTH = b82.CONFIG.SCREEN_WIDTH;
    b82.CONFIG.SCREEN_EL_HEIGHT = b82.CONFIG.SCREEN_HEIGHT;
    b82.CONFIG.SCREEN_REAL_WIDTH = b82.CONFIG.SCREEN_WIDTH;
    b82.CONFIG.SCREEN_REAL_HEIGHT = b82.CONFIG.SCREEN_HEIGHT;
    b82.Core.realCanvas.style.width = "100%";
    b82.Core.realCanvas.style.height = "100%";
    b82.Core.realCanvas.style.filter = "blur(0.5px)";
    b82.Core.realCanvas.width = b82.CONFIG.SCREEN_REAL_WIDTH;
    b82.Core.realCanvas.height = b82.CONFIG.SCREEN_REAL_HEIGHT;
    b82.Core.container.style.aspectRatio = `${b82.CONFIG.SCREEN_COLS} / ${b82.CONFIG.SCREEN_ROWS}`;
  };
  b82.Core.clientToCanvas = function(clientX, clientY) {
    const rect = b82.Core.realCanvas.getBoundingClientRect();
    const scaleX = b82.Core.realCanvas.width / rect.width;
    const scaleY = b82.Core.realCanvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };
  b82.Core.handleCrash = function(error = "Fatal error") {
    if (b82.Core.crashed || b82.Core.crashing) return;
    b82.Core.crashing = true;
    const errorObj = error instanceof Error ? error : new Error(String(error));
    const stackLines = _cleanStackTrace(String(errorObj.stack || ""));
    const text = "*** CRASH ***\n" + (errorObj.name ? errorObj.name + ": " : "") + errorObj.message + "\n" + (stackLines.length > 0 ? "\nStack:\n" + stackLines.join("\n") : "");
    b82.Core.setColor(b82.CONFIG.COLORS.length - 1, 0);
    b82.Core.cls();
    b82.Core.setCursorLocation(1, 1);
    b82.TextRenderer.print(text, null, b82.CONFIG.SCREEN_COLS - 2);
    b82.Renderer.render();
    b82.Core.crashing = false;
    b82.Core.crashed = true;
  };
  b82.Core.isTouchDevice = function() {
    return "ontouchstart" in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
  };
  b82.Core.isMobile = function() {
    return b82.Core.isIOS() || b82.Core.isAndroid() || b82.Core.isTouchDevice();
  };
  b82.Core.isIOS = function() {
    return /(ipad|ipod|iphone)/i.test(navigator.userAgent);
  };
  b82.Core.isAndroid = function() {
    return /android/i.test(navigator.userAgent);
  };
  function _resizeHandler() {
    b82.Core.updateLayout(true);
  }
  function _takeScreenshot(e) {
    if (e.key === "0") {
      b82.Core.downloadScreenshot();
    }
  }
  function _cleanStackTrace(stackStr) {
    const lines = String(stackStr).split("\n").map((s) => s.trim());
    const cleanedLines = [];
    for (let line of lines) {
      line = line.replace(/^at\s+/, "");
      line = line.replace(/@.*/, "");
      line = line.trim();
      line = line.replace(/^b8\d+\./, "b8.");
      if (line.length === 0) continue;
      const isInternal = line.includes("Utilities.fatal") || line.includes("Utilities.check") || line.includes("Utilities.assert") || line.includes("Core.doFrame") || line.includes("Core.handleCrash");
      console.log("stack line", line, "isInternal=", isInternal);
      if (isInternal) continue;
      cleanedLines.push(line.trim());
    }
    return cleanedLines;
  }
})(b8);
(function(b82) {
  b82.Collision = {};
  b82.COLLISION = {};
  b82.COLLISION.NONE = 0;
  b82.COLLISION.N = 1;
  b82.COLLISION.E = 2;
  b82.COLLISION.S = 4;
  b82.COLLISION.W = 8;
  b82.COLLISION.NE = b82.COLLISION.N + b82.COLLISION.E;
  b82.COLLISION.NS = b82.COLLISION.N + b82.COLLISION.S;
  b82.COLLISION.NW = b82.COLLISION.N + b82.COLLISION.W;
  b82.COLLISION.SE = b82.COLLISION.S + b82.COLLISION.E;
  b82.COLLISION.SW = b82.COLLISION.S + b82.COLLISION.W;
  b82.COLLISION.WE = b82.COLLISION.W + b82.COLLISION.E;
  b82.COLLISION.WNE = b82.COLLISION.W + b82.COLLISION.N + b82.COLLISION.E;
  b82.COLLISION.WES = b82.COLLISION.W + b82.COLLISION.E + b82.COLLISION.S;
  b82.COLLISION.NES = b82.COLLISION.N + b82.COLLISION.E + b82.COLLISION.S;
  b82.COLLISION.ALL = b82.COLLISION.N + b82.COLLISION.E + b82.COLLISION.S + b82.COLLISION.W;
})(b8);
(function(b82) {
  b82.Cart = {};
  const MAGIC_STR = "B8CART";
  const MAGIC = new TextEncoder().encode(MAGIC_STR);
  const VERSION = 1;
  b82.Cart.save = async function(canvas, data, filename = "cart.png") {
    b82.Utilities.checkInstanceOf("canvas", canvas, HTMLCanvasElement);
    b82.Utilities.checkString("data", data);
    b82.Utilities.checkString("filename", filename);
    const pngBlob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    const cartBlob = await _appendTrailer(pngBlob, data);
    saveAs(cartBlob, filename);
  };
  b82.Cart.load = async function(pngBlobOrUrl) {
    const buffer = await (typeof pngBlobOrUrl === "string" ? (await fetch(pngBlobOrUrl)).arrayBuffer() : pngBlobOrUrl.arrayBuffer());
    const bytes = new Uint8Array(buffer);
    const offset = _findMagicFromEnd(bytes, MAGIC_STR);
    if (offset < 0) b82.Utilities.fatal("Error Loading Cart: No b8 trailer found");
    const versionOffset = offset + MAGIC.length;
    const lengthOffset = versionOffset + 1;
    const payloadStart = lengthOffset + 4;
    const version = bytes[versionOffset];
    if (version !== VERSION) b82.Utilities.fatal(`Error Loading Cart: Unsupported version ${version}`);
    const payloadLength = _readU32BE(bytes, lengthOffset);
    const payloadEnd = payloadStart + payloadLength;
    if (payloadEnd + 4 > bytes.length) {
      b82.Utilities.fatal("Error Loading Cart: Trailer length out of range");
    }
    const payload = bytes.subarray(payloadStart, payloadEnd);
    const expectedCrc = _readU32BE(bytes, payloadEnd);
    if (_crc32(payload) !== expectedCrc) {
      b82.Utilities.fatal("Error Loading Cart: Bad payload CRC");
    }
    return JSON.parse(new TextDecoder().decode(payload));
  };
  async function _appendTrailer(pngBlob, dataObj) {
    const payload = new TextEncoder().encode(JSON.stringify(dataObj));
    const headerSize = MAGIC.length + 1 + 4 + payload.length + 4;
    const header = new Uint8Array(headerSize);
    let offset = 0;
    header.set(MAGIC, offset);
    offset += MAGIC.length;
    header[offset++] = VERSION;
    _writeU32BE(header, offset, payload.length);
    offset += 4;
    header.set(payload, offset);
    offset += payload.length;
    _writeU32BE(header, offset, _crc32(payload));
    offset += 4;
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
    return new Blob([pngBytes, header], { type: "image/png" });
  }
  function _findMagicFromEnd(bytes, magicStr) {
    const magic = new TextEncoder().encode(magicStr);
    for (let i = bytes.length - magic.length; i >= 0; i--) {
      let found = true;
      for (let j = 0; j < magic.length; j++) {
        if (bytes[i + j] !== magic[j]) {
          found = false;
          break;
        }
      }
      if (found) return i;
    }
    return -1;
  }
  function _readU32BE(byteArray, offset) {
    const byte1 = byteArray[offset];
    const byte2 = byteArray[offset + 1];
    const byte3 = byteArray[offset + 2];
    const byte4 = byteArray[offset + 3];
    return (byte1 << 24 | byte2 << 16 | byte3 << 8 | byte4) >>> 0;
  }
  function _writeU32BE(byteArray, offset, value) {
    byteArray[offset] = value >>> 24 & 255;
    byteArray[offset + 1] = value >>> 16 & 255;
    byteArray[offset + 2] = value >>> 8 & 255;
    byteArray[offset + 3] = value & 255;
  }
  function _crc32(byteArray) {
    let crc = ~0 >>> 0;
    for (let i = 0; i < byteArray.length; i++) {
      crc ^= byteArray[i];
      for (let bit = 0; bit < 8; bit++) {
        if (crc & 1) {
          crc = crc >>> 1 ^ 3988292384;
        } else {
          crc >>>= 1;
        }
      }
    }
    return ~crc >>> 0;
  }
})(b8);
(function(b82) {
  b82.AStar = {};
  function nodeKey(col, row) {
    return `${col},${row}`;
  }
  function preparePath(current) {
    let path = [];
    let node = current;
    while (node) {
      path.push({ col: node.col, row: node.row });
      node = node.parent;
    }
    path = path.reverse();
    path.shift();
    return path;
  }
  function heuristic(start, goal) {
    return b82.Math.distManhattan(start, goal);
  }
  b82.AStar.pathfind = function(start, goal, isWalkable, gridWidth, gridHeight) {
    b82.Utilities.checkObject("start", start);
    b82.Utilities.checkObject("goal", goal);
    b82.Utilities.checkInt("start.col", start.col);
    b82.Utilities.checkInt("start.row", start.row);
    b82.Utilities.checkInt("goal.col", goal.col);
    b82.Utilities.checkInt("goal.row", goal.row);
    b82.Utilities.checkFunction("isWalkable", isWalkable);
    b82.Utilities.checkInt("gridWidth", gridWidth);
    b82.Utilities.checkInt("gridHeight", gridHeight);
    if (start.col < 0 || start.col >= gridWidth || start.row < 0 || start.row >= gridHeight || goal.col < 0 || goal.col >= gridWidth || goal.row < 0 || goal.row >= gridHeight) return null;
    if (start.col === goal.col && start.row === goal.row) return [];
    const openList = [];
    const closedList = /* @__PURE__ */ new Set();
    const nodes = {};
    const startNode = {
      col: start.col,
      row: start.row,
      g: 0,
      // Cost from start to this node
      h: heuristic(start, goal),
      // Heuristic cost to goal
      f: heuristic(start, goal),
      // Total cost (g + h)
      parent: null
      // Parent node for path reconstruction
    };
    openList.push(startNode);
    nodes[nodeKey(start.col, start.row)] = startNode;
    while (openList.length > 0) {
      openList.sort((a, b) => a.f - b.f);
      const current = openList.shift();
      const currentKey = nodeKey(current.col, current.row);
      closedList.add(currentKey);
      if (current.col === goal.col && current.row === goal.row) {
        return preparePath(current);
      }
      const neighbors = [
        { col: current.col - 1, row: current.row },
        // Left
        { col: current.col + 1, row: current.row },
        // Right
        { col: current.col, row: current.row - 1 },
        // Up
        { col: current.col, row: current.row + 1 }
        // Down
      ];
      for (let neighbor of neighbors) {
        if (neighbor.col < 0 || neighbor.col >= gridWidth || neighbor.row < 0 || neighbor.row >= gridHeight) continue;
        if (!(neighbor.col === start.col && neighbor.row === start.row) && !(neighbor.col === goal.col && neighbor.row === goal.row) && !isWalkable(neighbor.col, neighbor.row)) continue;
        const neighborKey = nodeKey(neighbor.col, neighbor.row);
        if (closedList.has(neighborKey)) continue;
        const tentativeG = current.g + 1;
        let neighborNode = nodes[neighborKey];
        if (!neighborNode) {
          const h = heuristic(neighbor, goal);
          neighborNode = {
            col: neighbor.col,
            row: neighbor.row,
            g: tentativeG,
            // Set the cost from start to this node
            h,
            // Estimate cost to goal
            f: tentativeG + h,
            // Total cost
            parent: current
            // Set the parent node for path reconstruction
          };
          nodes[neighborKey] = neighborNode;
          openList.push(neighborNode);
        } else if (tentativeG < neighborNode.g) {
          neighborNode.g = tentativeG;
          neighborNode.f = tentativeG + neighborNode.h;
          neighborNode.parent = current;
        }
      }
    }
    return null;
  };
})(b8);
(function(b82) {
  b82.Animation = {};
  b82.Animation.frame = function(anim, startTime = null) {
    if (anim === void 0) {
      b82.Utilities.fatal("Animation not found");
    }
    if (startTime === null) {
      startTime = b82.Core.startTime;
    }
    let frame = 0;
    if (!anim.frames || anim.frames.length === 0) {
      b82.Utilities.fatal("Animation has no frames");
    }
    if (anim.frames.length === 1) {
      frame = anim.frames[0];
    }
    if (anim.frames.length > 1) {
      const elapsedTime = b82.Core.getNow() - startTime;
      const frameCount = anim.frames.length;
      const FPS = anim.fps || 1;
      const frameDuration = 1e3 / FPS;
      const frameIndex = Math.floor(elapsedTime / frameDuration) % frameCount;
      frame = anim.frames[frameIndex];
    }
    return frame;
  };
  b82.Animation.get = function(animation) {
    b82.Utilities.checkString("animation", animation);
    if (b82.Animation.animations[animation] === void 0) {
      b82.Utilities.fatal("Invalid Animation: " + animation);
    }
    return b82.Animation.animations[animation];
  };
  b82.Animation.shouldLoop = function(anim, startTime) {
    if (typeof anim === "string") {
      anim = b82.Animation.get(anim);
    }
    b82.Utilities.checkObject("anim", anim);
    if (anim === void 0) {
      b82.Utilities.fatal("Animation not found");
    }
    if (startTime === null || anim.loop === true) return true;
    const FPS = anim.fps || 1;
    const animationLength = anim.frames.length * (1e3 / FPS);
    if (b82.Core.getNow() - startTime >= animationLength) return false;
    return true;
  };
})(b8);
(function(b82) {
  b82.Actors = {};
  b82.Actors.setFont = function(fontName) {
    b82.TextRenderer.curActors_ = b82.TextRenderer.getFontByName(fontName);
  };
  b82.Actors.animations = {
    "idle": {
      frames: [0],
      fps: 1
    },
    "idle-down": {
      frames: [0],
      fps: 1
    },
    "idle-right": {
      frames: [1],
      fps: 1
    },
    "idle-left": {
      frames: [-1],
      fps: 1
    },
    "idle-up": {
      frames: [4],
      fps: 1
    },
    "move-right": {
      frames: [1, 2],
      fps: 4,
      loop: true
    },
    "move-left": {
      frames: [-1, -2],
      fps: 4,
      loop: true
    },
    "move-up": {
      frames: [5, -5],
      fps: 4,
      loop: true
    },
    "move-down": {
      frames: [3, -3],
      fps: 4,
      loop: true
    },
    "jump-right": {
      frames: [5],
      fps: 1,
      loop: false
    },
    "jump-left": {
      frames: [-5],
      fps: 1,
      loop: false
    },
    "spin-left": {
      frames: [0, 1, 4, -1],
      fps: 4,
      loop: true
    },
    "spin-right": {
      frames: [0, -1, 4, 1],
      fps: 4,
      loop: true
    }
  };
  b82.Actors.setAnimation = function(name, frames, options = {}) {
    b82.Utilities.checkString("name", name);
    b82.Utilities.checkArray("frames", frames);
    b82.Utilities.assert(frames.length > 0, "Actor animation must contain at least one frame.");
    b82.Utilities.checkObject("options", options);
    for (let i = 0; i < frames.length; i++) {
      b82.Utilities.checkInt(`frames[${i}]`, frames[i]);
    }
    const existing = Object.prototype.hasOwnProperty.call(b82.Actors.animations, name) ? b82.Actors.animations[name] : null;
    const fps = options.fps !== void 0 ? options.fps : existing ? existing.fps || 1 : 4;
    const loop = options.loop !== void 0 ? options.loop : existing ? existing.loop ?? false : true;
    b82.Utilities.checkNumber("fps", fps);
    b82.Utilities.assert(fps > 0, "Actor animation fps must be greater than zero.");
    b82.Utilities.checkBoolean("loop", loop);
    Object.defineProperty(b82.Actors.animations, name, {
      value: { frames: frames.slice(), fps, loop },
      writable: true,
      enumerable: true,
      configurable: true
    });
  };
  const drawActor = function(ch, frame, x, y, direction) {
    const font = b82.TextRenderer.curActors_;
    const chrIndex = ch * font.getColCount() + Math.abs(frame);
    b82.TextRenderer.spr(
      chrIndex,
      x,
      y,
      font,
      direction || 0
    );
  };
  b82.Actors.draw = function(ch, animation, offsetCol = 0, offsetRow = 0) {
    b82.Utilities.checkInt("ch", ch);
    b82.Utilities.checkString("animation", animation);
    if (b82.Actors.animations[animation] === void 0) {
      b82.Utilities.fatal("Invalid actor animation: " + animation);
    }
    b82.Utilities.checkNumber("offsetCol", offsetCol);
    b82.Utilities.checkNumber("offsetRow", offsetRow);
    const anim = b82.Actors.animations[animation];
    const frame = b82.Animation.frame(anim);
    const direction = frame >= 0 ? 0 : 1;
    drawActor(
      ch,
      frame,
      (b82.Core.drawState.cursorCol + offsetCol) * b82.CONFIG.CHR_WIDTH,
      (b82.Core.drawState.cursorRow + offsetRow) * b82.CONFIG.CHR_HEIGHT,
      direction || 0
    );
  };
  b82.Actors.spr = function(ch, animation, x, y, startTime = null) {
    b82.Utilities.checkInt("ch", ch);
    b82.Utilities.checkString("animation", animation);
    if (b82.Actors.animations[animation] === void 0) {
      b82.Utilities.fatal("Invalid actor animation: " + animation);
    }
    b82.Utilities.checkNumber("x", x);
    b82.Utilities.checkNumber("y", y);
    if (startTime !== null) b82.Utilities.checkNumber("startTime", startTime);
    const anim = b82.Actors.animations[animation];
    const frame = b82.Animation.frame(anim, startTime);
    const direction = frame >= 0 ? 0 : 1;
    if (!b82.Animation.shouldLoop(anim, startTime)) return false;
    drawActor(ch, frame, x, y, direction || 0);
    return true;
  };
})(b8);
"use strict";
const zzfx = (...z) => zzfxP(zzfxG(...z));
const zzfxV = 0.3;
const zzfxR = 44100;
const zzfxX = new AudioContext();
const zzfxP = (...samples) => {
  let buffer = zzfxX.createBuffer(samples.length, samples[0].length, zzfxR), source = zzfxX.createBufferSource();
  samples.map((d, i) => buffer.getChannelData(i).set(d));
  source.buffer = buffer;
  source.connect(zzfxX.destination);
  source.start();
  return source;
};
const zzfxG = (
  // generate samples
  (volume = 1, randomness = 0.05, frequency = 220, attack = 0, sustain = 0, release = 0.1, shape = 0, shapeCurve = 1, slide = 0, deltaSlide = 0, pitchJump = 0, pitchJumpTime = 0, repeatTime = 0, noise = 0, modulation = 0, bitCrush = 0, delay = 0, sustainVolume = 1, decay = 0, tremolo = 0, filter = 0) => {
    let PI2 = Math.PI * 2, sign = (v) => v < 0 ? -1 : 1, startSlide = slide *= 500 * PI2 / zzfxR / zzfxR, startFrequency = frequency *= (1 + randomness * 2 * Math.random() - randomness) * PI2 / zzfxR, b = [], t = 0, tm = 0, i = 0, j = 1, r = 0, c2 = 0, s = 0, f, length, quality = 2, w = PI2 * Math.abs(filter) * 2 / zzfxR, cos = Math.cos(w), alpha = Math.sin(w) / 2 / quality, a0 = 1 + alpha, a1 = -2 * cos / a0, a2 = (1 - alpha) / a0, b0 = (1 + sign(filter) * cos) / 2 / a0, b1 = -(sign(filter) + cos) / a0, b2 = b0, x2 = 0, x1 = 0, y2 = 0, y1 = 0;
    attack = attack * zzfxR + 9;
    decay *= zzfxR;
    sustain *= zzfxR;
    release *= zzfxR;
    delay *= zzfxR;
    deltaSlide *= 500 * PI2 / zzfxR ** 3;
    modulation *= PI2 / zzfxR;
    pitchJump *= PI2 / zzfxR;
    pitchJumpTime *= zzfxR;
    repeatTime = repeatTime * zzfxR | 0;
    volume *= zzfxV;
    for (length = attack + decay + sustain + release + delay | 0; i < length; b[i++] = s * volume) {
      if (!(++c2 % (bitCrush * 100 | 0))) {
        s = shape ? shape > 1 ? shape > 2 ? shape > 3 ? (
          // wave shape
          Math.sin(t ** 3)
        ) : (
          // 4 noise
          Math.max(Math.min(Math.tan(t), 1), -1)
        ) : (
          // 3 tan
          1 - (2 * t / PI2 % 2 + 2) % 2
        ) : (
          // 2 saw
          1 - 4 * Math.abs(Math.round(t / PI2) - t / PI2)
        ) : (
          // 1 triangle
          Math.sin(t)
        );
        s = (repeatTime ? 1 - tremolo + tremolo * Math.sin(PI2 * i / repeatTime) : 1) * sign(s) * Math.abs(s) ** shapeCurve * // curve
        (i < attack ? i / attack : (
          // attack
          i < attack + decay ? (
            // decay
            1 - (i - attack) / decay * (1 - sustainVolume)
          ) : (
            // decay falloff
            i < attack + decay + sustain ? (
              // sustain
              sustainVolume
            ) : (
              // sustain volume
              i < length - delay ? (
                // release
                (length - i - delay) / release * // release falloff
                sustainVolume
              ) : (
                // release volume
                0
              )
            )
          )
        ));
        s = delay ? s / 2 + (delay > i ? 0 : (
          // delay
          (i < length - delay ? 1 : (length - i) / delay) * // release delay
          b[i - delay | 0] / 2 / volume
        )) : s;
        if (filter)
          s = y1 = b2 * x2 + b1 * (x2 = x1) + b0 * (x1 = s) - a2 * y2 - a1 * (y2 = y1);
      }
      f = (frequency += slide += deltaSlide) * // frequency
      Math.cos(modulation * tm++);
      t += f + f * noise * Math.sin(i ** 5);
      if (j && ++j > pitchJumpTime) {
        frequency += pitchJump;
        startFrequency += pitchJump;
        j = 0;
      }
      if (repeatTime && !(++r % repeatTime)) {
        frequency = startFrequency;
        slide = startSlide;
        j = j || 1;
      }
    }
    return b;
  }
);
(function() {
  const audioCtx = new AudioContext();
  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.8;
  masterGain.connect(audioCtx.destination);
  let noteBuffers = {};
  let noteBufferKeys = [];
  const maxNoteBuffers = 200;
  let schedulerInterval = null;
  let schedules = [];
  let schedulePointers = [];
  let songLengthInSteps = 0;
  let playbackStartTime = 0;
  let tempo = 125;
  const defaultTempo = 125;
  const stepsPerBeat = 4;
  const lookaheadTime = 0.5;
  const schedulerIntervalMs = 50;
  const volumeMultiplier = 0.1;
  let unlocked = false;
  const sineComponent = (x, offset) => Math.sin(x * 6.28 + offset);
  const pianoWaveform = (x) => {
    return sineComponent(x, Math.pow(sineComponent(x, 0), 2) + sineComponent(x, 0.25) * 0.75 + sineComponent(x, 0.5) * 0.1) * volumeMultiplier;
  };
  const piano2WaveForm = (x) => {
    return Math.sin(x * 6.28) * Math.sin(x * 3.14) * volumeMultiplier;
  };
  const sineWaveform = (x) => {
    return Math.sin(2 * Math.PI * x) * volumeMultiplier;
  };
  const squareWaveform = (x) => {
    return (Math.sin(2 * Math.PI * x) >= 0 ? 1 : -1) * volumeMultiplier;
  };
  const sawtoothWaveform = (x) => {
    let t = x - Math.floor(x);
    return (2 * t - 1) * volumeMultiplier;
  };
  const triangleWaveform = (x) => {
    let t = x - Math.floor(x);
    return (2 * Math.abs(2 * t - 1) - 1) * volumeMultiplier;
  };
  const drumWaveform = (x) => {
    return (Math.random() * 2 - 1) * Math.exp(-x / 10) * volumeMultiplier;
  };
  const softDrumWaveform = (x) => {
    return (Math.sin(x * 2) + 0.3 * (Math.random() - 0.5)) * Math.exp(-x / 15) * volumeMultiplier * 2;
  };
  const instrumentMapping = [
    pianoWaveform,
    piano2WaveForm,
    sineWaveform,
    sawtoothWaveform,
    squareWaveform,
    triangleWaveform,
    drumWaveform,
    softDrumWaveform
  ];
  function p12(params) {
    if (Array.isArray(params)) {
      params = params[0];
    }
    if (!params || params.trim() === "") {
      p12.stop();
      return;
    }
    tempo = defaultTempo;
    let baseNoteDuration = 0.5;
    schedules = [];
    const rawLines = params.split("\n").map((line) => line.trim());
    const trackLineRegex = /^([0-9])\|(.*)\|$/;
    rawLines.forEach((line) => {
      if (!line) return;
      if (line.startsWith("[") && line.endsWith("]") || /^\d+(\.\d+)?$/.test(line)) {
        const timing = line.replace(/[\[\]]/g, "").split(".");
        tempo = parseFloat(timing[0]) || tempo;
        baseNoteDuration = (parseFloat(timing[1]) || 50) / 100;
        return;
      }
      const match = line.match(trackLineRegex);
      if (!match) {
        console.error("Track lines must be in the format 'instrument|track data|': " + line);
        return;
      }
      const instrumentId = parseInt(match[1], 10);
      const instrumentFn = instrumentMapping[instrumentId] || instrumentMapping[0];
      const trackData = match[2];
      let events = [];
      for (let i = 0; i < trackData.length; i++) {
        const char = trackData[i];
        let dashCount = 1;
        while (i + dashCount < trackData.length && trackData[i + dashCount] === "-") {
          dashCount++;
        }
        if (char === " ") {
          events.push(null);
          i += dashCount - 1;
          continue;
        }
        let noteValue = char.charCodeAt(0);
        noteValue -= noteValue > 90 ? 71 : 65;
        let noteDuration = dashCount * baseNoteDuration * (defaultTempo / tempo);
        let noteBuffer = createNoteBuffer(noteValue, noteDuration, audioCtx.sampleRate, instrumentFn, instrumentId);
        events.push(noteBuffer);
        i += dashCount - 1;
      }
      schedules.push(events);
    });
    songLengthInSteps = schedules.reduce((longestTrack, events) => {
      return Math.max(longestTrack, events.length);
    }, 0);
    schedulePointers = schedules.map(() => 0);
    playbackStartTime = audioCtx.currentTime + 0.1;
    p12.stop();
    schedulerInterval = setInterval(schedulerFunction, schedulerIntervalMs);
  }
  function schedulerFunction() {
    const currentTime = audioCtx.currentTime;
    const noteInterval = getNoteInterval();
    const effectiveLookahead = Math.max(lookaheadTime, noteInterval);
    schedules.forEach((events, trackIndex) => {
      const trackLength = events.length;
      if (songLengthInSteps === 0) return;
      while (true) {
        let pointer = schedulePointers[trackIndex];
        const step = pointer % songLengthInSteps;
        const eventTime = playbackStartTime + pointer * noteInterval;
        if (eventTime >= currentTime + effectiveLookahead) {
          break;
        }
        const noteBuffer = step < trackLength ? events[step] : null;
        if (noteBuffer) {
          playNoteBuffer(noteBuffer, audioCtx, eventTime);
        }
        schedulePointers[trackIndex]++;
      }
    });
    if (!p12.loop) {
      const done = schedulePointers.every((pointer) => pointer >= songLengthInSteps);
      if (done) {
        p12.stop();
      }
    }
  }
  p12.stop = function() {
    if (schedulerInterval !== null) {
      clearInterval(schedulerInterval);
      schedulerInterval = null;
    }
    playingSources.forEach((source) => source.stop());
    playingSources.clear();
  };
  p12.isPlaying = function() {
    return schedulerInterval !== null;
  };
  p12.setTempo = function(newTempo) {
    if (newTempo < 50) newTempo = 50;
    const oldNoteInterval = getNoteInterval();
    tempo = newTempo;
    const newNoteInterval = getNoteInterval();
    const elapsed = audioCtx.currentTime - playbackStartTime;
    const currentIndex = elapsed / oldNoteInterval;
    playbackStartTime = audioCtx.currentTime - currentIndex * newNoteInterval;
  };
  p12.setVolume = function(value) {
    masterGain.gain.value = Math.min(1, Math.max(0, value));
  };
  p12.clearCache = function() {
    noteBuffers = {};
    noteBufferKeys = [];
  };
  p12.loop = true;
  const createNoteBuffer = (note, durationSeconds, sampleRate, instrumentFn, instrumentId) => {
    const key = note + "-" + durationSeconds + "-" + instrumentId;
    let buffer = noteBuffers[key];
    if (note >= 0 && !buffer) {
      const frequencyFactor = 65.406 * Math.pow(1.06, note) / sampleRate;
      const totalSamples = Math.floor(sampleRate * durationSeconds);
      const attackSamples = 88;
      const decaySamples = sampleRate * (durationSeconds - 2e-3);
      const decayExponent = Math.pow(Math.log(1e4 * frequencyFactor) / 2, 2);
      const fadeOutSamples = Math.min(32, totalSamples);
      buffer = noteBuffers[key] = audioCtx.createBuffer(1, totalSamples, sampleRate);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < totalSamples; i++) {
        let amplitude;
        if (i < attackSamples) {
          amplitude = i / (attackSamples + 0.2);
        } else {
          amplitude = Math.pow(
            1 - (i - attackSamples) / decaySamples,
            decayExponent
          );
        }
        if (i >= totalSamples - fadeOutSamples) {
          amplitude *= (totalSamples - i) / fadeOutSamples;
        }
        channelData[i] = amplitude * instrumentFn(i * frequencyFactor);
      }
      if (!unlocked) {
        playNoteBuffer(buffer, audioCtx, audioCtx.currentTime, true);
        unlocked = true;
      }
      noteBufferKeys.push(key);
      if (noteBufferKeys.length > maxNoteBuffers) {
        delete noteBuffers[noteBufferKeys.shift()];
      }
    }
    return buffer;
  };
  let playingSources = /* @__PURE__ */ new Set();
  const playNoteBuffer = (buffer, context, when, stopImmediately = false) => {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(masterGain);
    source.start(when);
    playingSources.add(source);
    if (stopImmediately) {
      source.stop();
    }
    source.onended = () => {
      playingSources.delete(source);
    };
  };
  function getNoteInterval() {
    return 60 / tempo / stepsPerBeat;
  }
  window.p1 = p12;
})();
class MinHeap {
  /**
   * Initializes an empty heap.
   */
  constructor() {
    this.heap = [];
  }
  /**
   * Inserts a new node into the heap.
   * @param {Object} node - The node to insert. Must have a property `f` for priority comparison.
   */
  push(node) {
    this.heap.push(node);
    this.bubbleUp(this.heap.length - 1);
  }
  /**
   * Removes and returns the smallest node (root) from the heap.
   * @returns {Object} The node with the smallest `f` value.
   */
  pop() {
    if (this.heap.length === 1) return this.heap.pop();
    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.bubbleDown(0);
    return min;
  }
  /**
   * Returns the number of elements in the heap.
   * @returns {number} The size of the heap.
   */
  get length() {
    return this.heap.length;
  }
  /**
   * Moves the element at the given index up to restore the heap property.
   * @param {number} index - The index of the element to bubble up.
   */
  bubbleUp(index) {
    const parent = Math.floor((index - 1) / 2);
    if (parent >= 0 && this.heap[index].f < this.heap[parent].f) {
      [this.heap[index], this.heap[parent]] = [this.heap[parent], this.heap[index]];
      this.bubbleUp(parent);
    }
  }
  /**
   * Moves the element at the given index down to restore the heap property.
   * @param {number} index - The index of the element to bubble down.
   */
  bubbleDown(index) {
    const left = 2 * index + 1;
    const right = 2 * index + 2;
    let smallest = index;
    if (left < this.heap.length && this.heap[left].f < this.heap[smallest].f) {
      smallest = left;
    }
    if (right < this.heap.length && this.heap[right].f < this.heap[smallest].f) {
      smallest = right;
    }
    if (smallest !== index) {
      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      this.bubbleDown(smallest);
    }
  }
}
(function(global, undefined2) {
  "use strict";
  var POW_2_24 = Math.pow(2, -24), POW_2_32 = Math.pow(2, 32), POW_2_53 = Math.pow(2, 53);
  function encode(value) {
    var data = new ArrayBuffer(256);
    var dataView = new DataView(data);
    var lastLength;
    var offset = 0;
    function ensureSpace(length) {
      var newByteLength = data.byteLength;
      var requiredLength = offset + length;
      while (newByteLength < requiredLength)
        newByteLength *= 2;
      if (newByteLength !== data.byteLength) {
        var oldDataView = dataView;
        data = new ArrayBuffer(newByteLength);
        dataView = new DataView(data);
        var uint32count = offset + 3 >> 2;
        for (var i2 = 0; i2 < uint32count; ++i2)
          dataView.setUint32(i2 * 4, oldDataView.getUint32(i2 * 4));
      }
      lastLength = length;
      return dataView;
    }
    function write() {
      offset += lastLength;
    }
    function writeFloat64(value2) {
      write(ensureSpace(8).setFloat64(offset, value2));
    }
    function writeUint8(value2) {
      write(ensureSpace(1).setUint8(offset, value2));
    }
    function writeUint8Array(value2) {
      var dataView2 = ensureSpace(value2.length);
      for (var i2 = 0; i2 < value2.length; ++i2)
        dataView2.setUint8(offset + i2, value2[i2]);
      write();
    }
    function writeUint16(value2) {
      write(ensureSpace(2).setUint16(offset, value2));
    }
    function writeUint32(value2) {
      write(ensureSpace(4).setUint32(offset, value2));
    }
    function writeUint64(value2) {
      var low = value2 % POW_2_32;
      var high = (value2 - low) / POW_2_32;
      var dataView2 = ensureSpace(8);
      dataView2.setUint32(offset, high);
      dataView2.setUint32(offset + 4, low);
      write();
    }
    function writeTypeAndLength(type, length) {
      if (length < 24) {
        writeUint8(type << 5 | length);
      } else if (length < 256) {
        writeUint8(type << 5 | 24);
        writeUint8(length);
      } else if (length < 65536) {
        writeUint8(type << 5 | 25);
        writeUint16(length);
      } else if (length < 4294967296) {
        writeUint8(type << 5 | 26);
        writeUint32(length);
      } else {
        writeUint8(type << 5 | 27);
        writeUint64(length);
      }
    }
    function encodeItem(value2) {
      var i2;
      if (value2 === false)
        return writeUint8(244);
      if (value2 === true)
        return writeUint8(245);
      if (value2 === null)
        return writeUint8(246);
      if (value2 === undefined2)
        return writeUint8(247);
      switch (typeof value2) {
        case "number":
          if (Math.floor(value2) === value2) {
            if (0 <= value2 && value2 <= POW_2_53)
              return writeTypeAndLength(0, value2);
            if (-POW_2_53 <= value2 && value2 < 0)
              return writeTypeAndLength(1, -(value2 + 1));
          }
          writeUint8(251);
          return writeFloat64(value2);
        case "string":
          var utf8data = [];
          for (i2 = 0; i2 < value2.length; ++i2) {
            var charCode = value2.charCodeAt(i2);
            if (charCode < 128) {
              utf8data.push(charCode);
            } else if (charCode < 2048) {
              utf8data.push(192 | charCode >> 6);
              utf8data.push(128 | charCode & 63);
            } else if (charCode < 55296) {
              utf8data.push(224 | charCode >> 12);
              utf8data.push(128 | charCode >> 6 & 63);
              utf8data.push(128 | charCode & 63);
            } else {
              charCode = (charCode & 1023) << 10;
              charCode |= value2.charCodeAt(++i2) & 1023;
              charCode += 65536;
              utf8data.push(240 | charCode >> 18);
              utf8data.push(128 | charCode >> 12 & 63);
              utf8data.push(128 | charCode >> 6 & 63);
              utf8data.push(128 | charCode & 63);
            }
          }
          writeTypeAndLength(3, utf8data.length);
          return writeUint8Array(utf8data);
        default:
          var length;
          if (Array.isArray(value2)) {
            length = value2.length;
            writeTypeAndLength(4, length);
            for (i2 = 0; i2 < length; ++i2)
              encodeItem(value2[i2]);
          } else if (value2 instanceof Uint8Array) {
            writeTypeAndLength(2, value2.length);
            writeUint8Array(value2);
          } else {
            var keys = Object.keys(value2);
            length = keys.length;
            writeTypeAndLength(5, length);
            for (i2 = 0; i2 < length; ++i2) {
              var key = keys[i2];
              encodeItem(key);
              encodeItem(value2[key]);
            }
          }
      }
    }
    encodeItem(value);
    if ("slice" in data)
      return data.slice(0, offset);
    var ret = new ArrayBuffer(offset);
    var retView = new DataView(ret);
    for (var i = 0; i < offset; ++i)
      retView.setUint8(i, dataView.getUint8(i));
    return ret;
  }
  function decode(data, tagger, simpleValue) {
    var dataView = new DataView(data);
    var offset = 0;
    if (typeof tagger !== "function")
      tagger = function(value) {
        return value;
      };
    if (typeof simpleValue !== "function")
      simpleValue = function() {
        return undefined2;
      };
    function read(value, length) {
      offset += length;
      return value;
    }
    function readArrayBuffer(length) {
      return read(new Uint8Array(data, offset, length), length);
    }
    function readFloat16() {
      var tempArrayBuffer = new ArrayBuffer(4);
      var tempDataView = new DataView(tempArrayBuffer);
      var value = readUint16();
      var sign = value & 32768;
      var exponent = value & 31744;
      var fraction = value & 1023;
      if (exponent === 31744)
        exponent = 255 << 10;
      else if (exponent !== 0)
        exponent += 127 - 15 << 10;
      else if (fraction !== 0)
        return fraction * POW_2_24;
      tempDataView.setUint32(0, sign << 16 | exponent << 13 | fraction << 13);
      return tempDataView.getFloat32(0);
    }
    function readFloat32() {
      return read(dataView.getFloat32(offset), 4);
    }
    function readFloat64() {
      return read(dataView.getFloat64(offset), 8);
    }
    function readUint8() {
      return read(dataView.getUint8(offset), 1);
    }
    function readUint16() {
      return read(dataView.getUint16(offset), 2);
    }
    function readUint32() {
      return read(dataView.getUint32(offset), 4);
    }
    function readUint64() {
      return readUint32() * POW_2_32 + readUint32();
    }
    function readBreak() {
      if (dataView.getUint8(offset) !== 255)
        return false;
      offset += 1;
      return true;
    }
    function readLength(additionalInformation) {
      if (additionalInformation < 24)
        return additionalInformation;
      if (additionalInformation === 24)
        return readUint8();
      if (additionalInformation === 25)
        return readUint16();
      if (additionalInformation === 26)
        return readUint32();
      if (additionalInformation === 27)
        return readUint64();
      if (additionalInformation === 31)
        return -1;
      throw "Invalid length encoding";
    }
    function readIndefiniteStringLength(majorType) {
      var initialByte = readUint8();
      if (initialByte === 255)
        return -1;
      var length = readLength(initialByte & 31);
      if (length < 0 || initialByte >> 5 !== majorType)
        throw "Invalid indefinite length element";
      return length;
    }
    function appendUtf16data(utf16data, length) {
      for (var i = 0; i < length; ++i) {
        var value = readUint8();
        if (value & 128) {
          if (value < 224) {
            value = (value & 31) << 6 | readUint8() & 63;
            length -= 1;
          } else if (value < 240) {
            value = (value & 15) << 12 | (readUint8() & 63) << 6 | readUint8() & 63;
            length -= 2;
          } else {
            value = (value & 15) << 18 | (readUint8() & 63) << 12 | (readUint8() & 63) << 6 | readUint8() & 63;
            length -= 3;
          }
        }
        if (value < 65536) {
          utf16data.push(value);
        } else {
          value -= 65536;
          utf16data.push(55296 | value >> 10);
          utf16data.push(56320 | value & 1023);
        }
      }
    }
    function decodeItem() {
      var initialByte = readUint8();
      var majorType = initialByte >> 5;
      var additionalInformation = initialByte & 31;
      var i;
      var length;
      if (majorType === 7) {
        switch (additionalInformation) {
          case 25:
            return readFloat16();
          case 26:
            return readFloat32();
          case 27:
            return readFloat64();
        }
      }
      length = readLength(additionalInformation);
      if (length < 0 && (majorType < 2 || 6 < majorType))
        throw "Invalid length";
      switch (majorType) {
        case 0:
          return length;
        case 1:
          return -1 - length;
        case 2:
          if (length < 0) {
            var elements = [];
            var fullArrayLength = 0;
            while ((length = readIndefiniteStringLength(majorType)) >= 0) {
              fullArrayLength += length;
              elements.push(readArrayBuffer(length));
            }
            var fullArray = new Uint8Array(fullArrayLength);
            var fullArrayOffset = 0;
            for (i = 0; i < elements.length; ++i) {
              fullArray.set(elements[i], fullArrayOffset);
              fullArrayOffset += elements[i].length;
            }
            return fullArray;
          }
          return readArrayBuffer(length);
        case 3:
          var utf16data = [];
          if (length < 0) {
            while ((length = readIndefiniteStringLength(majorType)) >= 0)
              appendUtf16data(utf16data, length);
          } else
            appendUtf16data(utf16data, length);
          return String.fromCharCode.apply(null, utf16data);
        case 4:
          var retArray;
          if (length < 0) {
            retArray = [];
            while (!readBreak())
              retArray.push(decodeItem());
          } else {
            retArray = new Array(length);
            for (i = 0; i < length; ++i)
              retArray[i] = decodeItem();
          }
          return retArray;
        case 5:
          var retObject = {};
          for (i = 0; i < length || length < 0 && !readBreak(); ++i) {
            var key = decodeItem();
            retObject[key] = decodeItem();
          }
          return retObject;
        case 6:
          return tagger(decodeItem(), length);
        case 7:
          switch (length) {
            case 20:
              return false;
            case 21:
              return true;
            case 22:
              return null;
            case 23:
              return undefined2;
            default:
              return simpleValue(length);
          }
      }
    }
    var ret = decodeItem();
    if (offset !== data.byteLength)
      throw "Remaining bytes";
    return ret;
  }
  var obj = { encode, decode };
  if (typeof define === "function" && define.amd)
    define("cbor/cbor", obj);
  else if (!global.CBOR)
    global.CBOR = obj;
})(this);
//# sourceMappingURL=b8.js.map
