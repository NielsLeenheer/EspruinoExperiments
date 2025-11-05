/* 
  Neopixel Controller
  ===============================
  Uses an MCU running Espruino to control NeoPixel LED lights.  
  
  Demo: https://bluetooth.rocks/lightbulb/
*/


// Pin configuration
var TX_PIN = D14;  // Connected to DATA IN on NeoPixel strip

// NeoPixel configuration
var LED_COUNT = 16; 

// Buffer and color
var color = { "r": 255, "g": 153, "b": 0 };
var buffer = new Uint8ClampedArray(LED_COUNT * 3);

function update() {
  for (i = 0; i < LED_COUNT; i++) {
    buffer.set([ color.g, color.r, color.b ], i * 3);
  }

  require('neopixel').write(TX_PIN, buffer);
}

// Bluetooth LE Setup
E.on("init", function () {
  update();

  NRF.setAdvertising({}, { name: "Espruino Light" });
  NRF.setServices({ 0xfffa: { 0xfffb: {
    readable: true,
    writable: true,
    value: new Uint8ClampedArray([ color.r, color.g, color.b ]),
    onWrite: (e) => {
      color.r = e.data[0];
      color.g = e.data[1];
      color.b = e.data[2];
      update();
    }
  }}});
});
