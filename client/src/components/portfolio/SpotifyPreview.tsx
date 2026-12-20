import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { favoriteArtists } from "@/data/content";

type Track = typeof favoriteArtists[number];
type PlaybackEvent = { data: { playingURI?: string; isPaused: boolean; position: number; duration: number } };
type SpotifyController = {
  loadEntity: (uri: string) => void;
  play: () => void;
  pause: () => void;
  destroy: () => void;
  addListener: {
    (event: "ready", callback: () => void): void;
    (event: "playback_update", callback: (event: PlaybackEvent) => void): void;
  };
};
type SpotifyApi = {
  createController: (element: HTMLElement, options: { uri: string; width: string; height: number },
    callback: (controller: SpotifyController) => void) => void;
};

let apiPromise: Promise<SpotifyApi> | undefined;
function loadSpotifyApi() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<SpotifyApi>((resolve, reject) => {
    const script = document.createElement("script");
    const timeout = window.setTimeout(() => reject(new Error("Spotify player did not load")), 9000);
    (window as Window & { onSpotifyIframeApiReady?: (api: SpotifyApi) => void }).onSpotifyIframeApiReady = api => {
      window.clearTimeout(timeout);
      resolve(api);
    };
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error("Spotify player unavailable"));
    };
    document.head.appendChild(script);
  });
  return apiPromise;
}

export default function SpotifyPreview({ track, index, onNext }: {
  track: Track;
  index: number;
  onNext: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<SpotifyController | null>(null);
  const current = useRef({ track, index, onNext });
  current.current = { track, index, onNext };
  const loaded = useRef("");
  const advanced = useRef(false);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let disposed = false;
    let readyTimer: number | undefined;
    void loadSpotifyApi().then(api => {
      if (disposed || !host.current) return;
      const slot = document.createElement("div");
      host.current.replaceChildren(slot);
      const initial = current.current.track.spotifyId;
      loaded.current = initial;
      api.createController(slot, { uri: "spotify:track:" + initial, width: "100%", height: 80 }, instance => {
        if (disposed) { instance.destroy(); return; }
        controller.current = instance;
        readyTimer = window.setTimeout(() => {
          if (!disposed && controller.current === instance) {
            instance.destroy();
            controller.current = null;
            setFallback(true);
          }
        }, 10000);
        instance.addListener("ready", () => {
          if (disposed || controller.current !== instance) return;
          window.clearTimeout(readyTimer);
          setReady(true);
          const selected = current.current.track.spotifyId;
          if (selected !== loaded.current) {
            loaded.current = selected;
            instance.loadEntity("spotify:track:" + selected);
          }
          instance.play();
        });
        instance.addListener("playback_update", event => {
          const { playingURI, position, duration, isPaused } = event.data;
          const selected = current.current;
          if (disposed || controller.current !== instance || (playingURI && playingURI !== "spotify:track:" + selected.track.spotifyId)) return;
          setPlaying(!isPaused && position > 0);
          if (!advanced.current && duration > 0 && position >= duration - 250 && position > 1000) {
            advanced.current = true;
            if (selected.index < favoriteArtists.length - 1) selected.onNext();
          }
        });
      });
    }).catch(() => { if (!disposed) setFallback(true); });
    return () => {
      disposed = true;
      window.clearTimeout(readyTimer);
      controller.current?.destroy();
      controller.current = null;
      loaded.current = "";
    };
  }, []);

  useEffect(() => {
    advanced.current = false;
    setPlaying(false);
    if (!controller.current || !ready || loaded.current === track.spotifyId) return;
    loaded.current = track.spotifyId;
    controller.current.loadEntity("spotify:track:" + track.spotifyId);
    controller.current.play();
  }, [track.spotifyId, ready]);

  return <div className="music-preview-player">
    {ready && !fallback && <div className="music-preview-controls">
      <button type="button" aria-label={playing ? "Pause song preview" : "Play song preview"}
        onClick={() => playing ? controller.current?.pause() : controller.current?.play()}>
        {playing ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
      </button>
      <span>{playing ? "Playing preview" : "Preview ready"}</span>
    </div>}
    {fallback ? <iframe key={track.spotifyId} title={track.track + " by " + track.name}
      src={"https://open.spotify.com/embed/track/" + track.spotifyId + "?theme=0"} height={80}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
      : <>
        {!ready && <p role="status" className="music-preview-loading">Loading preview…</p>}
        <div ref={host} />
      </>}
  </div>;
}
