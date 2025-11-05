/* 
  DMX Light Controller
  ===============================
  Uses an Espruino Pixl.js and a VMA432 DMX Module to control DMX lights 
  and exposes a Bluetooth LE interface that is compatible with earlier 
  Espruino based light experiments.

  Top left button:    Increase DMX channel
  Bottom left button: Decrease DMX channel
  Top right button:   Cycle through preset colors

  Demo: https://bluetooth.rocks/lightbulb/
*/


// Pin configuration
var TX_PIN = D10;  // Connected to SIG on VMA432

// DMX configuration
var dmxData = new Uint8Array(513);
dmxData[0] = 0;
var startChannel = 1;

// Current color
var color = { r: 0xff, g: 0x99, b: 0x00, w: 0x32 };

// Initialize DMX
function initDMX() {
  Serial1.setup(250000, { tx: TX_PIN });
  console.log("VMA432 DMX initialized");
}

// Send DMX break
function sendBreak() {
  // Switch to low baud for break
  Serial1.setup(90000, { tx: TX_PIN });
  Serial1.write(0x00);
  
  // Wait for break to complete
  var t = getTime();
  while((getTime() - t) < 0.0002);
  
  // Back to DMX baud
  Serial1.setup(250000, { tx: TX_PIN });
}

// Send complete DMX frame
function sendDMX() {
  sendBreak();
  var numChannels = Math.max(24, startChannel + 4);
  Serial1.write(new Uint8Array(dmxData.buffer, 0, numChannels + 1));
}

// Update DMX data
function update() {
  dmxData[startChannel] = color.r;
  dmxData[startChannel + 1] = color.g;
  dmxData[startChannel + 2] = color.b;
  dmxData[startChannel + 3] = color.w;
}

// Set RGBW values
function setRGBW(r, g, b, w) {
  color.r = r & 0xFF;
  color.g = g & 0xFF;
  color.b = b & 0xFF;
  color.w = w & 0xFF;
  update();
}

// Display on LCD
function updateDisplay() {
  g.clear();
  g.setFontVector(16);
  g.drawString("Ch:" + startChannel, 2, 2);
  g.setFontVector(12);
  g.drawString("R:" + ("  " + color.r).slice(-3), 2, 22);
  g.drawString("G:" + ("  " + color.g).slice(-3), 2, 34);
  g.drawString("B:" + ("  " + color.b).slice(-3), 2, 46);
  g.drawString("W:" + ("  " + color.w).slice(-3), 70, 46);
  g.flip();
}

// Initialize
 initDMX();

// Start DMX transmission (30 Hz)
 var dmxTimer = setInterval(sendDMX, 33);

// Color presets
var colorMode = 0;
var colors = [
  [255, 0, 0, 0],       // Red
  [0, 255, 0, 0],       // Green
  [0, 0, 255, 0],       // Blue
  [255, 255, 0, 0],     // Yellow
  [255, 0, 255, 0],     // Magenta
  [0, 255, 255, 0],     // Cyan
  [255, 128, 0, 0],     // Orange
  [128, 0, 255, 0],     // Purple
  [0, 0, 0, 255],       // Cool White
  [255, 150, 50, 200],  // Warm White
  [0, 0, 0, 0]          // OFF
];

// Set initial color - RED for easy testing
setRGBW(255, 0, 0, 0);
updateDisplay();

// Bluetooth LE Setup
E.on('init', function() {
  NRF.setAdvertising({}, { name: "Espruino Light DMX" });
  NRF.setServices({ 0xfffa: { 0xfffb: {
        readable: true,
        writable: true,
        value: new Uint8ClampedArray([color.r, color.g, color.b]),
        onWrite: function(e) {
          color.r = e.data[0];
          color.g = e.data[1];
          color.b = e.data[2];
          color.w = 0;
          update();
          updateDisplay();
        }
      }
    }
  });
});

// Physical Button Controls
// BTN1: Increase channel
setWatch(function() {
  if (startChannel < 509) {
    startChannel++;
    update();
    updateDisplay();
  }
}, BTN1, {repeat:true, edge:"rising", debounce:50});

// BTN2: Cycle through colors
setWatch(function() {
  colorMode = (colorMode + 1) % colors.length;
  var c = colors[colorMode];
  setRGBW(c[0], c[1], c[2], c[3]);
  updateDisplay();
}, BTN2, {repeat:true, edge:"rising", debounce:50});

// BTN4: Decrease channel
setWatch(function() {
  if (startChannel > 1) {
    startChannel--;
    update();
    updateDisplay();
  }
}, BTN4, {repeat:true, edge:"rising", debounce:50});

console.log("VMA432 DMX controller ready!");