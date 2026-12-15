// ---------- ekspor MP4 mulus: dirender frame demi frame (WebCodecs H.264 + AAC/Opus), tidak bergantung kecepatan HP ----------
function descByte(d){ return d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice(); }
function mulusDidukung(){ return typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined' && typeof AudioEncoder !== 'undefined'; }
// ---- penulis MP4 kecil (ftyp + mdat + moov, satu sampel per chunk) ----
function mp4Tulis(v, a, W, H, fps){
  const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], u16 = n => [(n >> 8) & 255, n & 255], str = s => [...s].map(c => c.charCodeAt(0));
  const box = (tipe, ...isi) => { const b = isi.flat(Infinity); return [...u32(b.length + 8), ...str(tipe), ...b]; };
  const full = (tipe, ver, flags, ...isi) => box(tipe, ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255, ...isi);
  const matriks = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)];
  const VTS = 90000, vDelta = Math.round(VTS/fps);
  // urutkan sampel menurut waktu supaya video dan audio berselang-seling
  const semua = [...v.sampel, ...(a ? a.sampel : [])].sort((p, q) => p.ts - q.ts);
  const ftyp = box('ftyp', str('isom'), u32(0x200), str('isom'), str('iso2'), str('avc1'), str('mp41'));
  let total = 0; for (const s of semua) total += s.data.byteLength;
  const mdatKepala = new Uint8Array([...u32(total + 8), ...str('mdat')]);
  let off = ftyp.length + 8; for (const s of semua){ s.off = off; off += s.data.byteLength; }
  const durV = v.sampel.length*vDelta, durMs = Math.round(durV/VTS*1000);
  const stbl = (entri, sampel, delta, kunci) => { const runs = []; for (const d of delta){ const r = runs[runs.length - 1]; if (r && r[1] === d) r[0]++; else runs.push([1, d]); }
    return box('stbl', full('stsd', 0, 0, u32(1), entri), full('stts', 0, 0, u32(runs.length), runs.map(r => [u32(r[0]), u32(r[1])])),
      kunci ? full('stss', 0, 0, u32(kunci.length), kunci.map(u32)) : [], full('stsc', 0, 0, u32(1), u32(1), u32(1), u32(1)),
      full('stsz', 0, 0, u32(0), u32(sampel.length), sampel.map(s => u32(s.data.byteLength))), full('stco', 0, 0, u32(sampel.length), sampel.map(s => u32(s.off)))); };
  const dinf = box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1)));
  const avc1 = box('avc1', [0, 0, 0, 0, 0, 0], u16(1), u16(0), u16(0), u32(0), u32(0), u32(0), u16(W), u16(H), u32(0x480000), u32(0x480000), u32(0), u16(1), new Array(32).fill(0), u16(0x18), u16(0xffff), box('avcC', [...v.desc]));
  const trakV = box('trak', full('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(durMs), u32(0), u32(0), u16(0), u16(0), u16(0), u16(0), matriks, u32(W*65536), u32(H*65536)),
    box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(VTS), u32(durV), u16(0x55c4), u16(0)), full('hdlr', 0, 0, u32(0), str('vide'), u32(0), u32(0), u32(0), str('Video'), 0),
      box('minf', full('vmhd', 0, 1, u16(0), u16(0), u16(0), u16(0)), dinf, stbl(avc1, v.sampel, v.sampel.map(() => vDelta), v.sampel.map((s, i) => s.key ? i + 1 : 0).filter(Boolean)))));
  let trakA = [];
  if (a && a.sampel.length){
    const SR = a.sr, dA = a.sampel.map(s => s.dur), durA = dA.reduce((p, q) => p + q, 0);
    let entri;
    if (a.opus){ const h = a.desc, le16 = i => h[i] | (h[i + 1] << 8), le32 = i => (h[i] | (h[i + 1] << 8) | (h[i + 2] << 16) | (h[i + 3] << 24)) >>> 0, ada = h && h.length >= 19;
      const dOps = box('dOps', 0, a.ch, u16(ada ? le16(10) : 312), u32(ada ? le32(12) : SR), u16(0), 0);
      entri = box('Opus', [0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(a.ch), u16(16), u16(0), u16(0), u32(SR*65536 >>> 0), dOps); }
    else { const asc = [...a.desc], dsi = [5, asc.length, ...asc], dcd = [4, 13 + dsi.length, 0x40, 0x15, 0, 0, 0, ...u32(a.br), ...u32(a.br), ...dsi], es = [3, 3 + dcd.length + 3, ...u16(1), 0, ...dcd, 6, 1, 2];
      entri = box('mp4a', [0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(a.ch), u16(16), u16(0), u16(0), u32(SR*65536 >>> 0), full('esds', 0, 0, es)); }
    trakA = box('trak', full('tkhd', 0, 3, u32(0), u32(0), u32(2), u32(0), u32(Math.round(durA/SR*1000)), u32(0), u32(0), u16(0), u16(1), u16(0x100), u16(0), matriks, u32(0), u32(0)),
      box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(SR), u32(durA), u16(0x55c4), u16(0)), full('hdlr', 0, 0, u32(0), str('soun'), u32(0), u32(0), u32(0), str('Audio'), 0),
        box('minf', full('smhd', 0, 0, u16(0), u16(0)), dinf, stbl(entri, a.sampel, dA, null)))); }
  const moov = box('moov', full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(durMs), u32(0x10000), u16(0x100), u16(0), u32(0), u32(0), matriks, new Array(24).fill(0), u32(trakA.length ? 3 : 2)), trakV, trakA);
  return new Blob([new Uint8Array(ftyp), mdatKepala, ...semua.map(s => s.data), new Uint8Array(moov)], {type:'video/mp4'});
}
async function pilihKodekVideo(W, H, fps, br){
  for (const codec of ['avc1.640028', 'avc1.4D4028', 'avc1.42E028', 'avc1.640033', 'avc1.42E01F']){
    const c = {codec, width:W, height:H, bitrate:br, framerate:fps, avc:{format:'avc'}, latencyMode:'quality'};
    try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e){} }
  return null;
}
async function pilihKodekAudio(sr, ch){
  for (const [codec, opus] of [['mp4a.40.2', false], ['opus', true]]){ const c = {codec, sampleRate:sr, numberOfChannels:ch, bitrate:160000};
    try { if ((await AudioEncoder.isConfigSupported(c)).supported) return {c, opus}; } catch (e){} }
  return null;
}
let _mulus = null;
async function rekamMulus(E){
  if (_mulus || ED.rec) return;
  const {W, H} = ukuranEkspor(E), fps = Math.max(10, Math.min(60, E.fps || 30)), br = Math.round((E.mbps || 5)*1e6);
  const vc = await pilihKodekVideo(W, H, fps, br); if (!vc){ toast('HP/browser ini belum bisa membuat MP4 frame demi frame. Dipakai rekam waktu nyata.', 5000); return false; }
  const dari = Math.max(0, Math.min(P.TOTAL - .5, E.dari || 0)), akhir = E.sampai ? Math.min(P.TOTAL, Math.max(dari + .5, E.sampai)) : P.TOTAL, mulai = (E.kredit && dari <= 0) ? -P.kredit.dur : dari;
  const N = Math.max(1, Math.round((akhir - mulai)*fps)), M = _mulus = {batal:false, i:0, N, fase:'Menyiapkan…'};
  const d = $('#dlg'), bar = el('progress', {max:N, value:0, style:'width:100%;height:18px'}), info = el('p', {class:'note'}, 'Menyiapkan…');
  d.replaceChildren(el('h2', {}, 'Membuat video MP4 mulus'), el('p', {class:'note'}, W + '×' + H + ', ' + fps + ' fps. Tiap frame digambar satu per satu, jadi hasilnya tetap lancar walau HP lambat. Biarkan layar tetap menyala dan jangan pindah aplikasi.'), bar, info,
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { M.batal = true; }}, 'Batalkan'))); try { d.showModal(); } catch (e){}
  jeda(); ED.rec = true; window.__edLock = true; layarNyala(true); siapRender(W, H);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const oc = document.createElement('canvas'); oc.width = W; oc.height = H; const o = oc.getContext('2d'); o.canvas = oc;
  const V = {sampel:[], desc:null}; let galat = null;
  const venc = new VideoEncoder({output:(ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description && !V.desc) V.desc = new Uint8Array(descByte(meta.decoderConfig.description));
    const b = new Uint8Array(ch.byteLength); ch.copyTo(b); V.sampel.push({data:b, key:ch.type === 'key', ts:ch.timestamp}); }, error:e => { galat = e; }});
  venc.configure(vc);
  let blob = null;
  try {
    for (let i = 0; i < N && !M.batal && !galat; i++){
      _rekam = {c2:cv.getContext('2d'), o, W, H, E, foto:true}; ED.t = mulai + i/fps; try { gambar(); } finally { _rekam = null; }
      const f = new VideoFrame(cv, {timestamp:Math.round(i*1e6/fps), duration:Math.round(1e6/fps)}); venc.encode(f, {keyFrame:i % (fps*2) === 0}); f.close();
      while (venc.encodeQueueSize > 3) await new Promise(r => setTimeout(r, 4));
      if (i % 3 === 0){ bar.value = i; info.textContent = 'Frame ' + (i + 1) + ' / ' + N + ' (' + Math.round(i/N*100) + '%)'; await new Promise(r => setTimeout(r, 0)); }
    }
    await venc.flush(); venc.close();
    if (galat) throw galat; if (M.batal){ toast('Dibatalkan.'); return true; }
    let A = null;
    if (E.audio !== false){ info.textContent = 'Merender suara…'; await new Promise(r => setTimeout(r, 0));
      const sr = 48000, buf = await audioHDBuffer(mulai, akhir, sr), ch = Math.min(2, buf.numberOfChannels), ak = await pilihKodekAudio(sr, ch);
      if (ak){ A = {sampel:[], desc:null, sr, ch, opus:ak.opus, br:160000}; let ts = 0;
        const aenc = new AudioEncoder({output:(c, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description && !A.desc) A.desc = new Uint8Array(descByte(meta.decoderConfig.description));
          const b = new Uint8Array(c.byteLength); c.copyTo(b); A.sampel.push({data:b, ts:c.timestamp, dur:c.duration ? Math.round(c.duration*sr/1e6) : (ak.opus ? 960 : 1024)}); }, error:e => { galat = e; }});
        aenc.configure(ak.c);
        const n = Math.min(buf.length, Math.round((akhir - mulai)*sr)), blok = 4800, kan = [...Array(ch)].map((_, k) => buf.getChannelData(k));
        for (let s = 0; s < n && !galat; s += blok){ const m = Math.min(blok, n - s), data = new Float32Array(m*ch); for (let k = 0; k < ch; k++) data.set(kan[k].subarray(s, s + m), k*m);
          const ad = new AudioData({format:'f32-planar', sampleRate:sr, numberOfFrames:m, numberOfChannels:ch, timestamp:Math.round(s*1e6/sr), data}); aenc.encode(ad); ad.close();
          while (aenc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 2)); }
        await aenc.flush(); aenc.close(); if (galat) throw galat;
        if (!A.desc && !ak.opus) A.desc = new Uint8Array([0x11, 0x90]); // AAC-LC 48 kHz stereo
      } else toast('Browser tidak bisa menyandikan suara; video dibuat tanpa suara.', 5000); }
    info.textContent = 'Menyusun berkas MP4…'; await new Promise(r => setTimeout(r, 0));
    if (!V.desc) throw new Error('konfigurasi H.264 tidak keluar dari encoder');
    blob = mp4Tulis(V, A, W, H, fps);
  } catch (e){ console.error(e); toast('Gagal membuat MP4: ' + (e && e.message || e) + '. Coba ukuran lebih kecil atau rekam waktu nyata.', 7000); }
  finally { _mulus = null; ED.rec = false; window.__edLock = false; layarNyala(false); pulihRender(); try { d.close(); } catch (e){} }
  if (blob) tampilHasilVideo(blob, {M:{ext:'mp4'}, E:{...E, fps}, W, H});
  return true;
}
