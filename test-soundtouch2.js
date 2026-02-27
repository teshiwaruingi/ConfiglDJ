import { PitchShifter } from 'soundtouchjs';
try {
  const shifter = new PitchShifter(new (require('node:webcrypto').webcrypto || Object)(), {}, 1024);
  shifter.rate = -1;
  console.log("Success");
} catch(e) { console.log(e.message) }
