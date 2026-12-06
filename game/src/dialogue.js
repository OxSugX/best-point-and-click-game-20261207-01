// Every spoken line, grouped by who says it and by story stage. The stage is
// the count of puzzle beats the player has finished (0 = opening, 7 = won).
// Kopi the cat and Nara the keeper both remember what the player did: their
// lines change as the chain advances, so a scene is worth re-reading.

export const NARA_LINES = [
  // stage 0 — opening
  '"Badai datang, Nak. Perahu Sari belum kembali — dan lensanya berembun."',
  // stage 1 — cat fed
  '"Kopi sudah kenyang? Bagus. Dia selalu duduk di atas kunci itu."',
  // stage 2 — key found
  '"Kunci kuningan! Laci meja itu terkunci sejak ayah pergi."',
  // stage 3 — drawer open
  '"Kain lensa dan catatan ayah… Dia menulis: bersihkan lensa sebelum senja habis."',
  // stage 4 — lens clean
  '"Lensanya bening lagi. Cepat, lihat lewat teleskop — cari perahu itu!"',
  // stage 5 — boat spotted
  '"Itu dia! Perahu Sari terdampar di karang. Nyalakan lampunya — beri mereka sinyal!"',
  // stage 6 — lamp lit
  '"Lampunya menyala! Sekarang beri sinyal dari jendela — mereka harus melihat kita."',
  // stage 7 — won
  '"Mereka melihat kita… Mereka selamat. Mercusuar ini menyala lagi berkat kamu."',
];

export const KOPI_LINES = [
  // stage 0
  'Mengeong lapar, ekornya menepuk-nepuk permadani.',
  // stage 1
  'Mendengkur puas, perutnya kenyang roti kering.',
  // stage 2
  'Mengintip dari ambang jendela, ekornya bergoyang.',
  // stage 3
  'Mengendus kain lensa, lalu bersin kecil.',
  // stage 4
  'Duduk tegak, menatap teleskop yang kini bening.',
  // stage 5
  'Mengeong keras ke arah laut — dia juga melihat perahu itu.',
  // stage 6
  'Menatap lampu yang menyala, matanya memantulkan api.',
  // stage 7
  'Meringkuk di kaki Nara, mendengkur di bawah cahaya mercusuar.',
];

/** One-off lines for single actions (look, hints, mistakes). */
export const LINES = {
  windowCalm: 'Laut bergelora. Ombak menghantam karang — belum ada perahu yang terlihat.',
  windowBoat: 'Perahu Sari terdampar di karang! Dua sosok melambaikan tangan dari geladak.',
  windowSignalled: 'Dari perahu, lampu kecil berkedip tiga kali. Mereka melihat sinyal kita!',
  telescopeDirty: 'Lensa teleskop berembun tebal. Tidak ada yang terlihat — perlu kain lensa.',
  telescopeCleaned: 'Kamu mengelap lensa sampai bening. Sekarang teleskop siap dipakai.',
  telescopeBoat: 'Lewat teleskop: Perahu Sari! Lambungnya miring di karang, layarnya robek.',
  telescopeAgain: 'Perahu itu masih di sana, menunggu sinyal kita.',
  drawerLocked: 'Laci terkunci. Lubang kuncinya kecil dan berkarat.',
  drawerUnlocked: 'Klik! Laci terbuka. Di dalamnya: kain lensa dan catatan penjaga.',
  drawerOpen: 'Laci sudah terbuka. Hanya debu dan bau kayu tua yang tersisa.',
  drawerNoKey: 'Terkunci rapat. Pasti ada kunci di suatu tempat di ruangan ini.',
  lampEarly: 'Lampu minyak sudah siap, tapi untuk apa dinyalakan? Belum ada yang dicari.',
  lampLit: 'Api menyala hangat. Cahaya kuning menari di dinding kayu.',
  lampAlready: 'Lampu sudah menyala terang.',
  radioWeather: 'Berdesis: "...badai barat daya, gelombang tiga meter, semua perahu diminta merapat..."',
  radioHint: 'Berdesis: "...penjaga mercusuar diminta menyalakan lampu sebelum gelap..."',
  radioDone: 'Hanya mendesis statis. Badai menelan semua siaran.',
  rugBefore: 'Permadani tua. Kopi duduk tepat di tengahnya, seperti menjaga sesuatu.',
  rugKey: 'Di bawah permadani: kunci kuningan kecil!',
  rugAfter: 'Permadani itu sudah diangkat. Hanya lantai kayu di bawahnya.',
  catHungry: 'Mengeong dan menatap bekalmu. Dia lapar.',
  catFed: 'Melahap roti kering itu, lalu pindah ke ambang jendela. Di bawah permadani ada sesuatu!',
  catPet: 'Mendengkur saat kamu mengelus kepalanya.',
  keyTaken: 'Kamu mengambil kunci kuningan itu.',
  clothNote: 'Kamu menyimpan kain lensa dan catatan penjaga.',
  wrongUse: 'Itu tidak cocok di sini.',
  noItem: 'Kamu tidak membawa itu.',
  noteRead: 'Catatan ayah Nara: "Lensa bersih, lampu menyala, perahu pulang. Jangan pernah biarkan mercusuar padam."',
  keeperHint: 'Menunjuk ke arah permadani, lalu ke teleskop. "Langkah demi langkah, Nak."',
};

/** Which line Nara says when clicked, and which line Kopi shows, at a stage. */
export function naraLine(stage) {
  return NARA_LINES[Math.min(stage, NARA_LINES.length - 1)];
}

export function kopiLine(stage) {
  return KOPI_LINES[Math.min(stage, KOPI_LINES.length - 1)];
}
