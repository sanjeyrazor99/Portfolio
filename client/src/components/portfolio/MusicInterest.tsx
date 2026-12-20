import { useState } from "react";
import { AudioLines } from "lucide-react";
import { favoriteArtists } from "@/data/content";
import MusicPlayer from "./MusicPlayer";

export default function MusicInterest({ professional }: { professional: boolean }) {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const track = favoriteArtists[selected];
  const active = playing ? track.id : hovered ?? focused ?? track.id;
  const artist = favoriteArtists.find(item => item.id === active);
  function select(index: number) {
    if (index === selected || index < 0 || index >= favoriteArtists.length) return;
    setSelected(index);
  }

  const player = <MusicPlayer track={track} index={selected}
    onPrevious={() => select(selected - 1)} onNext={() => select(selected + 1)} onPlayback={setPlaying} />;

  return <li id="music" data-interest="music" data-music-artist={active ?? "mix"} data-music-playing={playing} data-reveal
    className={professional ? "personality-gallery-tile professional-interest professional-music" : "personality-gallery-tile professional-music"}>
    {professional && <div className="professional-interest-stage">
      <div className="professional-interest-visual" aria-hidden="true" />
      <div className="music-visual-caption">
        <AudioLines size={15} aria-hidden="true" />
        <span>{artist?.name ?? "On rotation"}</span>
      </div>
      {player}
    </div>}
    <div className="professional-interest-copy">
      <h3 className="professional-interest-heading">Music</h3>
      <p className="music-intro">My playlist is pretty much all over the place, from hip-hop and R&amp;B to J-pop and Tamil film music. I’m always open to discovering new music, so send me your recommendations.</p>
      <ul className="movie-favorites music-artists" aria-label="Artists I listen to">
        {favoriteArtists.map((item, index) => <li key={item.id}>
          <button type="button" aria-pressed={selected === index} data-preview-active={active === item.id}
            onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(item.id); }}
            onPointerLeave={() => setHovered(null)}
            onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setFocused(item.id); }}
            onBlur={() => setFocused(null)}
            onClick={() => select(index)}>
            <AudioLines size={17} aria-hidden="true" />
            <strong>{item.name}</strong>
            <span className="professional-interest-dot" aria-hidden="true" />
          </button>
        </li>)}
      </ul>
      {!professional && player}
    </div>
  </li>;
}
