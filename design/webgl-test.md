# The WebGL test

Asked for on 11 November 2026 (prompt 60): "There are still some performance issues. Are we using the best stack we have available for this game?", then "Yes, test WebGL". Nothing in the game changed. The test is `tools/gl-test.js`.

## How it was tested

The test writes down every drawing call of one real frame, then draws that same frame again two ways. One way is on 2D canvases, as the game does now. The other is with WebGL, the browser's built-in drawing on the graphics card. Both use the game's own pictures. The test times both, counting the graphics card's share, and compares the two pictures pixel by pixel.

The spot was the city at night, at (355, 165). The audit found it the slowest place. The test ran on this Mac in the app's browser, with the game's picture at 430 × 334 pixels, scaled up three times.

![2D on the left, WebGL on the right](webgl-test.jpg)

## What it found

**WebGL draws the same frame about 5 times faster.**
- The frame as the game draws it now is 3,308 drawing calls. The 2D canvas takes 1.9 milliseconds, and WebGL takes 0.4. WebGL needs only 21 draws to do the same work, because it sends pictures from the same sheet together.
- With every model drawn slice by slice, which is how a WebGL version would draw, it's 6,021 calls. The 2D canvas takes 3.9 milliseconds, and WebGL takes 0.5. That's about 8 times faster.
- The pictures match. 99.6% of the pixels are the same, and none are clearly different. The rest are small differences along the edges of slices.

**What that means:** with WebGL, the game wouldn't need its ready-made pictures of each model any more. Drawing every slice, every frame, would still be cheaper than drawing the ready-made pictures in 2D is today. That has two good effects:
- **Turning the camera would cost nothing extra.** Today it costs about 6 milliseconds a frame instead of 2.5, because the pictures have to be made again at each new angle.
- **No more buildings jumping a pixel while the camera turns.** That happens today when a picture from a nearby angle stands in for one that isn't made yet.

**But drawing isn't the main load on this Mac.** Riding through the city at night takes about 3 milliseconds a frame, the game's thinking included. 95% of frames take 6.5 or less. The worst frames, 15 to 17 milliseconds, come when new streets and buildings are being built as you reach them, which happens in the browser's main thread. WebGL doesn't change that part.

## Recommendation

1. **Move the drawing to WebGL.** It's built into every browser, so it needs no library and keeps the no-libraries rule. Only the drawing code changes, mainly `src/stack/painter.js`. The look stays the same. It matters most on slower computers and, after v1, on phones. **Done in 0.267v** (`src/stack/gl.js`): 2.4 times quicker standing still, 4 times quicker turning the camera, the same picture; see VERSIONS.md.
2. **Move the building to a background thread** (a Web Worker, also built into browsers). That's what would stop the hitches when you arrive somewhere new, after a train or ferry ride, for example. This is separate from WebGL.
3. **First, find what you actually feel.** On this Mac the frames are within budget. A small frame meter in test mode (`?test`) would show where it stutters on your own computer and browser. That decides which of the two comes first. **Done in 0.266v:** open the game with `?test` at the end of the address, press T, play, and press Copy report after a stretch that feels slow.

A big engine like Unity or Godot, or a 3D library, would mean rebuilding the whole game for no gain over these two.

## How to run it again

With the game open in the browser:

```js
(0, eval)(await (await fetch('tools/gl-test.js')).text());
await GLTest.run()                  // the frame as the game draws it now
await GLTest.run({ slices: true })  // every model slice by slice
GLTest.show()                       // the two pictures side by side, 2D on the left
```
