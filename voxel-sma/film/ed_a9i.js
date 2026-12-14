// pratinjau: keadaan awal (harus dimuat sebelum ed_b)
const PV_KUNCI = 'studio-absen/pv';
const PV_DEF = {skala:'auto', bayangan:1024, fps:0, vol:1, bisu:false, langkah:.5, fb:30, akhir:'berhenti', lewatiKredit:false, preroll:0, pandu:{aksi:false, judul:false, sepertiga:false, tengah:false, diagonal:false, waktu:false, kamera:false}};
const PV = {s:null, loop:{on:false, a:0, b:0, ulang:true}, _g:null, _t:0, _n:0, _fps:0, _w:performance.now()};
