/* 
  Neopixel 8 x 8 display
  ===============================
  Uses an MCU running Espruino to control NeoPixel LED matrix display.
  
  Demo: https://bluetooth.rocks/matrix/
*/

// Pin configuration
var TX_PIN = D4;  // Connected to DATA IN on NeoPixel strip

// NeoPixel configuration
var LED_WIDTH = 8;
var LED_HEIGHT = 8;
var LED_COUNT = LED_WIDTH * LED_HEIGHT;

var buffer = new Uint8ClampedArray(LED_COUNT * 3);

function draw(position,r,g,b) {
  buffer.set([ g, r, b ], position * 3);
  require('neopixel').write(TX_PIN, buffer);
}

function clear() {
  buffer = buffer.fill(0);
  require('neopixel').write(TX_PIN, buffer);
}

// Bluetooth LE Setup
E.on("init", function () {
  NRF.setAdvertising({}, { name: "Espruino Pixel" });
  NRF.setServices({ 0xfffb: { 0xfffc: {
    maxLen: 5,
    writable: true,
    onWrite: (e) => {
      switch(e.data[0]) {
        case 0x00:
          clear();
          break;
        case 0x01:
          draw(e.data[1], e.data[2], e.data[3], e.data[4]);
          break;
      }
    }
  }}});
});
