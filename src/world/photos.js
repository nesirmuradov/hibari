/* The cameras: one on a tripod at each good view. Stop by one and press the key, and the game takes a real little picture of the place, just as it is at
   that moment, with the time of day, the weather, whoever's about, and you, if you've got in the way. It goes on your helmet as a sticker. Take another
   whenever you like, and the new one goes over the old one. */
'use strict';
CP.Photos = class {
  constructor(world) {
    this.world = world;
    const U = CP.U;
    this.list = PLAN.photos.map(q => ({ ...q, x: q.x * U, y: q.y * U, z: CP.Land.heightAt(q.x * U, q.y * U) }));
    this.here = null;
    CP.bus.on('key', e => { if (e.code === 'KeyC') this.press(); });
  }
  press() {
    if (this.here && !CP.Input.held && !this.world.story.moment) this.take(this.here);
  }
  // who you're next to, and a marker over each one you haven't used. The story has only just started this frame's rings and markers
  update() {
    const post = CP.Post, world = this.world, folk = world.folk, m = world.moped, reach = CONTENT.tuning.photo.ring * CP.U, free = !CP.Input.held && !world.story.moment;
    let here = null, nearest = reach;
    for (const q of this.list) {
      const d = Math.hypot(q.x - m.x, q.y - m.y);
      if (free && d < nearest) { here = q; nearest = d; }
      // a camera you've used is still marked while a favour wants its picture (0.282v)
      if (post.stickerOf(q.id) && !post.needsPhoto(q.id)) continue;
      folk.rings.push({ x: q.x, y: q.y, z: q.z, r: 16, colour: '#bfe6ff' });
      folk.marks.push({ x: q.x, y: q.y, z: q.z, top: 2, icon: 'camera' });
    }
    if (here !== this.here) {
      this.here = here;
      CP.UI.photoPrompt(here);
    }
  }
  take(q) {
    const post = CP.Post, first = !post.stickersFound(), picture = this.snap(q);
    const coins = post.putSticker(q.id, picture);
    CP.Audio.shutter();
    CP.UI.stickerCard(q.id, picture, coins);
    // a favour that wanted this picture has it now, and its trail turns for whoever asked
    for (const job of post.markPhoto(q.id)) this.world.story.later(1.2, () => CP.UI.hint(CONTENT.ui.favours.photoGot(CONTENT.people[job.to].name), 5));
    CP.UI.photoPrompt(q);
    if (first) this.world.story.later(3.6, () => CP.UI.hint(CP.words(CONTENT.ui.stickers.first), 5));
  }
  // one frame for the camera, that never reaches the screen, with no trails, rings or markers in it, and nothing fading out of Biscuit's way.
  // The next real frame paints over it before anyone can see it
  snap(q) {
    const S = CP.Stack, cam = S.cam, U = CP.U, folk = this.world.folk, size = CONTENT.tuning.photo.size, was = [cam.x, cam.y, cam.z, cam.yaw, cam.shake], hooks = [S.onList, S.onGround, S.onTop], rings = folk.rings, [x, y] = q.look;
    S.onList = S.onGround = S.onTop = null;
    S.elsewhere = true;
    S.sync = true;
    folk.rings = [];
    cam.x = x; cam.y = y; cam.z = CP.Land.heightAt(x * U, y * U); cam.yaw = q.yaw; cam.shake = 0;
    CP.draw();
    S.sync = false;
    // a square from the middle of the picture, with the place itself a little below the middle
    const W = S.width, H = S.height, side = Math.round(Math.min(W, H) * .9), out = document.createElement('canvas'), g = out.getContext('2d');
    out.width = out.height = size;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(S.canvas, Math.round((W - side) / 2), Math.round(Math.max(0, H * S.anchor - side * .62)), side, side, 0, 0, size, size);
    [cam.x, cam.y, cam.z, cam.yaw, cam.shake] = was;
    [S.onList, S.onGround, S.onTop] = hooks;
    S.elsewhere = !!this.world.lookAt;
    folk.rings = rings;
    return out.toDataURL('image/png');
  }
};
