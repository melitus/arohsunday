/* Seals: an engraved rosette drawn from the SHA-256 hash of a text.
   The same text always gives the same seal; one changed letter gives another.
   Any element with data-seal="Some text" is filled in by main.js.
   Add data-frame for the slim ring used around the portrait. */
(function () {
  const TAU = Math.PI * 2;

  async function hash(text) {
    const data = new TextEncoder().encode(text.normalize('NFC'));
    return new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  }

  function hex(bytes, length) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, length);
  }

  /* One ring: the same wave repeated `copies` times, each shifted a little. */
  function ring(radius, wave, petals, ripple, beats, copies) {
    const steps = Math.max(180, petals * 18);
    let d = '';
    for (let c = 0; c < copies; c += 1) {
      const shift = (TAU * c) / copies;
      for (let i = 0; i < steps; i += 1) {
        const t = (TAU * i) / steps;
        const r = radius + wave * Math.sin(petals * t + shift) + ripple * Math.sin(beats * t - shift);
        d += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1);
      }
      d += 'Z';
    }
    return d;
  }

  /* Bytes of the hash choose the petals, depth and ripple of each ring. */
  function path(b, density) {
    const k = density || 1;
    return (
      ring(78, 8 + (b[0] % 7), 9 + (b[1] % 18), 2 + (b[2] % 5), 2 + (b[3] % 6), Math.round((5 + (b[4] % 3)) * k)) +
      ring(50, 6 + (b[5] % 8), 6 + (b[6] % 15), 1 + (b[7] % 5), 2 + (b[8] % 5), Math.round((4 + (b[9] % 3)) * k)) +
      ring(24, 4 + (b[10] % 7), 4 + (b[11] % 9), b[12] % 4, 1 + (b[13] % 4), Math.round((3 + (b[14] % 3)) * k))
    );
  }

  /* A slim frame for a round photo: one fine ring near the edge, petals still chosen by the hash. */
  function frame(b) {
    return ring(91.5, 5.5 + (b[0] % 3) / 2, 30 + (b[1] % 12), 0.8, 3 + (b[3] % 4), 9);
  }

  async function draw(el, text) {
    const bytes = await hash(text);
    const size = el.dataset.density ? Number(el.dataset.density) : 1;
    const width = el.dataset.stroke || 0.9;
    el.innerHTML =
      '<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">' +
      '<path fill="none" stroke-width="' + width + '" d="' + ('frame' in el.dataset ? frame(bytes) : path(bytes, size)) + '"/></svg>';
    return bytes;
  }

  window.Seal = { hash, hex, draw };
})();
