/* 
  Lego car 
  ===============================
  Uses an Espruino Jolt to control the motors and exposes a Bluetooth LE interface
  It also uses an VL53L0X Time-of-Flight distance sensor to avoid obstacles

  Demo: https://bluetooth.rocks/car/
*/


function drive(left, right) {
  digitalWrite([H0,H1], left ? 2 : 1);
  digitalWrite([H2,H3], right ? 1 : 2);
}

function stop() {
  digitalRead([H0,H1]);
  digitalRead([H2,H3]);
}

function forward() { drive(1, 1); }
function reverse() { drive(0, 0); }
function right() { drive(1, 0); }
function left() { drive(0, 1); }


let laser;
let last = [0, 0, 0, 0, 0, 0 ];
let emergency = false;

let i = 0;

function measure() {
  let dist = laser.performSingleMeasurement().distance;

  last.push(dist);
  last.shift();

  if (dist > 250 && !emergency) {
    emergency = true;
    reverse();
  }

  if (dist < 150 && emergency) {
    if (last.every(v => v < 150)) {
      emergency = false;
      stop();
    }
  }
  
  i++;
}

function initialize() {
  setTimeout(() => {

    // Bluetooth LE Setup
    NRF.setAdvertising({}, { name: "Espruino Car" });
    NRF.setServices({ 
      0xffec: { 
        0xffed: { 
          maxLen: 1, 
          writable: true, 
          onWrite: (e) => {
            switch(e.data[0]) {
              case 0x77: forward(); break;
              case 0x61: left(); break;
              case 0x64: right(); break;
              case 0x73: reverse(); break;
              case 0x00: stop(); break;
            }
          } 
        }
      }
    });
  }, 1500);
  
  setTimeout(() => {
    Jolt.Q0.setPower(1);
  
    laser = require("VL53L0X").connect(Jolt.Q0.i2c);
    setInterval(measure, 20);
  }, 500);
}

E.on('init', initialize);
