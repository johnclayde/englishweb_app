import { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { useAudio } from '../context/AudioContext';
import TrackPlayer from 'react-native-track-player';

export const ProgressBar = () => {
  const { seek } = useAudio();
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState('0:00');

  useEffect(() => {
    const update = async () => {
      try {
        const [pos, dur] = await Promise.all([
          TrackPlayer.getPosition(),
          TrackPlayer.getDuration()
        ]);
        const durationSec = dur || 0;
        const current = pos || 0;
        if (!isNaN(durationSec) && durationSec > 0) {
          setProgress((current / durationSec) * 100);
          setCurrentTime(formatTime(current));
          setDuration(formatTime(durationSec));
        } else {
          setProgress(0);
          setCurrentTime('0:00');
          setDuration('0:00');
        }
      } catch {}
    };

    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // Interactive seeking requires a Slider dependency; show read-only bar for now
  const handleSeek = (_value: number) => {
    // no-op on RN placeholder
  };

  const formatTime = (seconds:number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <View style={{ width: '100%', paddingHorizontal: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text>{currentTime}</Text>
        <Text>{duration}</Text>
      </View>
      <View style={{ height: 4, backgroundColor: '#666', borderRadius: 2, overflow: 'hidden' }}>
        <View style={{ width: `${progress}%`, height: 4, backgroundColor: '#22c55e' }} />
      </View>
    </View>
  );
};