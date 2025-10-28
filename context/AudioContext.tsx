import React, {
    createContext,
    useContext,
    useRef,
    useState,
    useCallback,
    useEffect,
  } from "react";
  import TrackPlayer, { State, Track } from 'react-native-track-player';
  import { getAllSongs } from "../data/dataService";
  import type { Track as AppTrack } from "../data/data_type";
  
  interface AudioContextType {
    tracks: AppTrack[];
    currentTrack: AppTrack | null;
    isPlaying: boolean;
    volume: number;
    playTrack: (track: AppTrack) => void;
    togglePlay: () => void;
    seek: (percent: number) => void;
    changeVolume: (val: string) => void;
    albumId: number | null;
    loadAlbum: (id: number) => Promise<void>;
  }
  
  const AudioContext = createContext<AudioContextType | undefined>(undefined);
  
  export const useAudio = () => {
    const ctx = useContext(AudioContext);
    if (!ctx) {
      throw new Error("useAudio must be used within an AudioProvider");
    }
    return ctx;
  };
  
  export const AudioProvider = ({ children }: { children: React.ReactNode }) => {
    const [albumId, setAlbumId] = useState<number | null>(null);
    const [tracks, setTracks] = useState<AppTrack[]>([]);
    const [currentTrack, setCurrentTrack] = useState<AppTrack | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(1);
    
    const initializedRef = useRef(false);

    useEffect(() => {
      (async () => {
        if (initializedRef.current) return;
        await TrackPlayer.setupPlayer();
        await TrackPlayer.setVolume(volume);
        initializedRef.current = true;
      })();
    }, [volume]);

    const toRNTrack = (t: AppTrack, index: number): Track => ({
      id: String(t.id ?? index),
      url: t.src!,
      title: t.title ?? `Track ${index + 1}`,
      artist: t.author ?? 'Unknown',
      artwork: t.thumbnail,
    });

    const loadAlbum = useCallback(async (id: number) => {
      setAlbumId(id);
      const songs = await getAllSongs(id);
      setTracks(songs);
      setIsPlaying(false);
      setCurrentTrack(songs.length > 0 ? songs[0] : null);

      if (!initializedRef.current) {
        await TrackPlayer.setupPlayer();
        initializedRef.current = true;
      }
      await TrackPlayer.reset();
      const queue: Track[] = songs.filter(s => !!s.src).map((s, i) => toRNTrack(s, i));
      if (queue.length > 0) {
        await TrackPlayer.add(queue);
        await TrackPlayer.setVolume(volume);
      }
    }, [volume]);

    const playTrack = useCallback(async (track: AppTrack) => {
      if (!track.src) return;
      if (!initializedRef.current) {
        await TrackPlayer.setupPlayer();
        initializedRef.current = true;
      }
      const index = tracks.findIndex(t => t.id === track.id);
      if (index >= 0) {
        await TrackPlayer.skip(index);
      } else {
        await TrackPlayer.reset();
        await TrackPlayer.add(toRNTrack(track, 0));
      }
      await TrackPlayer.play();
      setIsPlaying(true);
      setCurrentTrack(track);
    }, [tracks]);

    const togglePlay = useCallback(async () => {
      const state = await TrackPlayer.getState();
      if (state === State.Playing) {
        await TrackPlayer.pause();
        setIsPlaying(false);
      } else {
        await TrackPlayer.play();
        setIsPlaying(true);
      }
    }, []);

    const seek = useCallback(async (percent: number) => {
      const duration = await TrackPlayer.getDuration();
      if (!duration || duration <= 0) return;
      const newSeconds = (percent / 100) * duration;
      await TrackPlayer.seekTo(newSeconds);
    }, []);

    const changeVolume = useCallback(async (val: string) => {
      const newVolume = parseFloat(val);
      setVolume(newVolume);
      await TrackPlayer.setVolume(newVolume);
    }, []);

 

    return (
      <AudioContext.Provider
        value={{
          tracks,
          currentTrack,
          isPlaying,
          volume,
          playTrack,
          togglePlay,
          seek,
          changeVolume,
          albumId,
          loadAlbum,
        }}
      >
        {children}
      </AudioContext.Provider>
    );
  };