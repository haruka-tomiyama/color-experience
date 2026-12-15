/* Color conversion used by the matching experiment.
 * Color.js is loaded by index.html before this file. The experiment uses the
 * D65 Lab space explicitly because its existing specification is D65-based.
 */
function matchingRgbToLab([r,g,b]) {
  return new Color("srgb", [r / 255, g / 255, b / 255]).to("lab-d65").coords;
}

function matchingLabRgb(lab) {
  const linear = new Color("lab-d65", lab).to("srgb-linear").coords;
  const encoded = new Color("lab-d65", lab).to("srgb").coords;
  const rgb = encoded.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255));
  return {linear, rgb};
}

function matchingInGamut(lab) {
  const {linear} = matchingLabRgb(lab);
  return linear.every(v => v >= -1e-7 && v <= 1.0000001);
}
