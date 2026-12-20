export const musicAudioSignal = {
  beat: 0,
  energy: 0,
  bass: 0,
  mid: 0,
  treble: 0,
};

export function resetMusicAudioSignal() {
  musicAudioSignal.beat = 0;
  musicAudioSignal.energy = 0;
  musicAudioSignal.bass = 0;
  musicAudioSignal.mid = 0;
  musicAudioSignal.treble = 0;
}
