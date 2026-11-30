import { stripRefrainLabel } from "@/components/Lyrics.jsx";
import { chordedStanzas, songHasChords } from "@/lib/chords.js";
import {
  readDefaultSongView,
  readFontSize,
  readShowChronological,
} from "@/lib/songs.js";
import { songHasVoices, stanzasOf } from "@/lib/voices.js";

function songTitle(song) {
  return `${String(song.numero).padStart(3, "0")} - ${song.titulo}`;
}

function createBlocks(verses, chorus, lead, repeatChorus) {
  const blocks = [];
  const addChorus = () => {
    if (chorus.length) blocks.push({ type: "chorus", lines: chorus });
  };

  if (repeatChorus) {
    if (lead) addChorus();
    verses.forEach((verse) => {
      blocks.push({ type: "verse", lines: verse });
      addChorus();
    });
  } else if (lead) {
    addChorus();
    verses.forEach((verse) => blocks.push({ type: "verse", lines: verse }));
  } else {
    if (verses[0]) blocks.push({ type: "verse", lines: verses[0] });
    addChorus();
    verses.slice(1).forEach((verse) => blocks.push({ type: "verse", lines: verse }));
  }

  return blocks;
}

export function createSongDocumentModel(song) {
  const defaultView = readDefaultSongView();
  const hasVoices = songHasVoices(song);
  const showChords = defaultView === "cifra" && songHasChords(song);
  const showVoices =
    !showChords && hasVoices && (defaultView === "vozes" || Boolean(song.somenteVozes));
  const mode = showChords ? "cifra" : showVoices ? "vozes" : "letra";
  const fullVoicedSong = mode === "vozes" && Boolean(String(song.letraVozes ?? "").trim());
  const cleanRefrain = stripRefrainLabel(song.refrao);
  const verses = fullVoicedSong
    ? stanzasOf(song.letraVozes, song.vozesArranjo)
    : mode === "cifra"
      ? chordedStanzas(song.letra, song.cifraLetra)
      : stanzasOf(song.letra, song.vozesLetra);
  const chorus =
    fullVoicedSong || !cleanRefrain
      ? []
      : mode === "cifra"
        ? chordedStanzas(cleanRefrain, song.cifraRefrao).flat()
        : stanzasOf(cleanRefrain, song.vozesRefrao).flat();
  const repeatChorus =
    !fullVoicedSong &&
    Boolean(song.cronologica) &&
    readShowChronological() &&
    chorus.length > 0;
  const blocks = fullVoicedSong
    ? verses.map((verse) => ({ type: "verse", lines: verse }))
    : createBlocks(
        verses,
        chorus,
        Boolean(song.refraoPrimeiro) && chorus.length > 0,
        repeatChorus,
      );

  return {
    song,
    title: songTitle(song),
    mode,
    fontSize: readFontSize(),
    blocks,
  };
}
