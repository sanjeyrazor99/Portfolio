import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, AudioLines, FolderOpen, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { favoriteArtists } from "@/data/content";
import { musicAudioSignal, resetMusicAudioSignal } from "./musicAudioSignal";
import SpotifyPreview from "./SpotifyPreview";
import { pulseHaptic } from "@/lib/haptics";

type Track = typeof favoriteArtists[number];
type LocalTrack = { name: string; url: string };

export default function MusicPlayer({ track, index, onPrevious, onNext, onPlayback }: {
  track: Track;
  index: number;
  onPrevious: () => void;
  onNext: () => void;
  onPlayback: (playing: boolean) => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const urls = useRef<LocalTrack[]>([]);
  const frame = useRef(0);
  const [localTracks, setLocalTracks] = useState<LocalTrack[]>([]);
  const [localIndex, setLocalIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [notice, setNotice] = useState("");
  const callback = useRef(onPlayback);
  callback.current = onPlayback;

  function stopAnalysis() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    resetMusicAudioSignal();
  }

  function startAnalysis() {
    stopAnalysis();
    const node = analyser.current;
    if (!node) return;
    const frequencies = new Uint8Array(node.frequencyBinCount);
    const sampleRate = audioContext.current?.sampleRate ?? 44100;
    const binHz = sampleRate / node.fftSize;
    const startBin = Math.max(1, Math.floor(35 / binHz));
    const endBin = Math.max(startBin + 1, Math.ceil(180 / binHz));
    let baseline = .12;
    let lastBeat = -Infinity;
    function sample() {
      if (!audio.current || audio.current.paused) { stopAnalysis(); return; }
      node!.getByteFrequencyData(frequencies);
      let bass = 0;
      for (let i = startBin; i <= endBin; i++) bass += frequencies[i] / 255;
      bass /= endBin - startBin + 1;
      let mid = 0;
      const midEnd = Math.min(frequencies.length, Math.ceil(2000 / binHz));
      for (let i = endBin + 1; i < midEnd; i++) mid += frequencies[i] / 255;
      mid /= Math.max(1, midEnd - endBin - 1);
      const trebleEnd = Math.min(frequencies.length, Math.ceil(8500 / binHz));
      let treble = 0;
      for (let i = midEnd; i < trebleEnd; i++) treble += frequencies[i] / 255;
      treble /= Math.max(1, trebleEnd - midEnd);
      musicAudioSignal.bass += (bass - musicAudioSignal.bass) * .24;
      musicAudioSignal.mid += (mid - musicAudioSignal.mid) * .16;
      musicAudioSignal.treble += (treble - musicAudioSignal.treble) * .18;
      baseline += (bass - baseline) * .035;
      const onset = Math.max(0, bass - baseline - .025);
      const now = performance.now();
      if (onset > .10 && now - lastBeat > 280) {
        lastBeat = now;
        const stage = audio.current.closest("#music")?.getBoundingClientRect();
        if (stage && stage.bottom > 0 && stage.top < innerHeight) pulseHaptic("beat");
      }
      musicAudioSignal.beat = Math.max(musicAudioSignal.beat * .86, Math.min(1, onset * 6));
      musicAudioSignal.energy += (Math.min(1, bass * .7 + mid * .3) - musicAudioSignal.energy) * .15;
      frame.current = requestAnimationFrame(sample);
    }
    frame.current = requestAnimationFrame(sample);
  }

  async function play() {
    const element = audio.current;
    if (!element || !element.src) return;
    setShowPreview(false);
    setNotice("");
    try {
      if (!audioContext.current) {
        const context = new AudioContext();
        audioContext.current = context;
        const node = context.createAnalyser();
        node.fftSize = 2048;
        node.smoothingTimeConstant = .52;
        context.createMediaElementSource(element).connect(node);
        node.connect(context.destination);
        analyser.current = node;
      }
      await audioContext.current.resume();
      await element.play();
    } catch {
      setNotice("Could not play this audio file. Try the Play button or a different file.");
    }
  }

  function loadTrack(tracks: LocalTrack[], next: number) {
    const element = audio.current;
    if (!element || !tracks[next]) return;
    element.pause();
    element.src = tracks[next].url;
    setLocalIndex(next);
    setPosition(0);
    setDuration(0);
    void play();
  }

  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    resetMusicAudioSignal();
    audio.current?.pause();
    void audioContext.current?.close();
    for (const item of urls.current) URL.revokeObjectURL(item.url);
  }, []);

  const currentFile = localTracks[localIndex];
  const sourceUrl = "https://open.spotify.com/track/" + track.spotifyId;
  const time = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  };

  return <div className="music-player">
    <div className="music-player-header">
      <div className="music-track-info">
        <span>On rotation · {index + 1}/{favoriteArtists.length}</span>
        <strong>{track.track}</strong>
        <p>{track.name}</p>
      </div>
      <div className="music-player-controls">
        <button type="button" aria-label="Previous artist" disabled={index === 0} onClick={onPrevious}><SkipBack size={17} /></button>
        <button type="button" aria-label="Next artist" disabled={index === favoriteArtists.length - 1} onClick={onNext}><SkipForward size={17} /></button>
      </div>
    </div>
    <div className="music-audio-controls">
      <button type="button" className="music-load-audio" aria-expanded={showPreview} onClick={() => {
        audio.current?.pause();
        setShowPreview(value => !value);
      }}>
        {showPreview ? <Pause size={16} aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
        {showPreview ? "Close preview" : "Play song preview"}
      </button>
      <button type="button" className="music-load-audio" onClick={() => fileInput.current?.click()}>
        <FolderOpen size={16} aria-hidden="true" /> Load audio
      </button>
      <a href={sourceUrl} target="_blank" rel="noreferrer" aria-label={"Listen to " + track.track + " on Spotify"}>Full song <ArrowUpRight size={13} aria-hidden="true" /></a>
      <input ref={fileInput} hidden type="file" accept="audio/*" multiple aria-label="Select audio files for the visualizer"
        onChange={event => {
          const files = Array.from(event.target.files ?? []);
          if (!files.length) return;
          audio.current?.pause();
          for (const item of urls.current) URL.revokeObjectURL(item.url);
          const tracks = files.map(file => ({ name: file.name.replace(/\.[^.]+$/, ""), url: URL.createObjectURL(file) }));
          urls.current = tracks;
          setLocalTracks(tracks);
          loadTrack(tracks, 0);
          event.target.value = "";
        }} />
    </div>
    {showPreview && <SpotifyPreview track={track} index={index} onNext={onNext} />}
    <audio ref={audio} preload="metadata"
      onPlay={() => { setPlaying(true); callback.current(true); startAnalysis(); }}
      onPause={() => { setPlaying(false); callback.current(false); stopAnalysis(); }}
      onEnded={() => {
        stopAnalysis();
        setPlaying(false);
        callback.current(false);
        if (localIndex < localTracks.length - 1) loadTrack(localTracks, localIndex + 1);
      }}
      onTimeUpdate={event => setPosition(event.currentTarget.currentTime)}
      onLoadedMetadata={event => setDuration(event.currentTarget.duration)}
      onError={() => setNotice("This browser could not play the selected file.")} />
    {currentFile && <div className="music-local-player">
      <div className="music-local-track"><AudioLines size={15} aria-hidden="true" /><span>{currentFile.name}</span><small>{localIndex + 1}/{localTracks.length}</small></div>
      <div className="music-local-progress">
        <span>{time(position)}</span>
        <input type="range" aria-label="Audio playback position" min={0} max={Number.isFinite(duration) && duration > 0 ? duration : 1} step=".1"
          value={Math.min(position, duration || 0)} onChange={event => {
            const seconds = Number(event.target.value);
            if (audio.current) audio.current.currentTime = seconds;
            setPosition(seconds);
          }} />
        <span>{time(duration)}</span>
      </div>
      <div className="music-player-controls music-local-buttons">
        <button type="button" aria-label="Previous audio file" disabled={localIndex === 0} onClick={() => loadTrack(localTracks, localIndex - 1)}><SkipBack size={17} /></button>
        <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => playing ? audio.current?.pause() : void play()}>
          {playing ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
        </button>
        <button type="button" aria-label="Next audio file" disabled={localIndex >= localTracks.length - 1} onClick={() => loadTrack(localTracks, localIndex + 1)}><SkipForward size={17} /></button>
      </div>
    </div>}
    {notice && <p className="music-player-notice" role="status">{notice}</p>}
  </div>;
}
