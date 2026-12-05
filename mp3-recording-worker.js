importScripts('lamejs.iife.js');

self.onmessage = ({data:{channels,sampleRate}}) => {
  try {
    const length = channels[0].length;
    const encoder = new lamejs.Mp3Encoder(1,sampleRate,64);
    const block = new Int16Array(1152);
    const chunks = [];

    for (let start = 0; start < length; start += block.length) {
      const count = Math.min(length - start,block.length);
      for (let index = 0; index < count; index++) {
        let value = 0;
        for (const channel of channels) value += channel[start + index];
        const sample = Math.max(-1,Math.min(1,value / channels.length));
        block[index] = sample * (sample < 0 ? 32768 : 32767);
      }
      const encoded = encoder.encodeBuffer(block.subarray(0,count));
      if (encoded.length) chunks.push(encoded);
    }

    const tail = encoder.flush();
    if (tail.length) chunks.push(tail);
    self.postMessage(new Blob(chunks,{type:'audio/mpeg'}));
  } catch {
    self.postMessage(null);
  }
};
