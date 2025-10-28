import { useEffect, useState, useRef } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useAudio } from '../context/AudioContext';
import TrackPlayer from 'react-native-track-player';

const parseTime = (timeStr: string) => {
  const [h, m, s] = timeStr.replace(',', '.').split(':');
  const [sec, ms] = s.split('.');
  return parseInt(h) * 3600 + parseInt(m) * 60 + parseInt(sec) + (parseInt(ms) || 0) / 1000;
};

const parseCaptions = (text: string) => {
  const entries: { start: number; end: number; text: string }[] = [];

  const blocks = text.split(/\n{2,}/);
  blocks.forEach((block) => {
    const lines = block.trim().split('\n');
    if (lines.length >= 2) {
      const timeMatch = lines[0].includes('-->') ? lines[0] : lines[1];
      const textLines = lines.slice(timeMatch === lines[0] ? 1 : 2);
      const [startStr, endStr] = timeMatch.split('-->').map((s) => s.trim());
      if (startStr && endStr) {
        entries.push({
          start: parseTime(startStr),
          end: parseTime(endStr),
          text: textLines.join(' '),
        });
      }
    }
  });

  return entries;
};

export const Caption = () => {
  const { currentTrack } = useAudio();
  const [captions, setCaptions] = useState<{ start: number; end: number; text: string }[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    if (!currentTrack?.scripts) return;

    const loadCaptions = async () => {
      try {
        const res = await fetch(currentTrack.scripts);
        const text = await res.text();
        const parsed = parseCaptions(text);
        setCaptions(parsed);
      } catch (err) {
        console.error('Caption fetch error:', err);
        setCaptions([]);
      }
     // console.log("captions", captions);
    };

    loadCaptions();
  }, [currentTrack]);

  useEffect(() => {
    if (!captions.length) return;

    const interval = setInterval(async () => {
      try {
        const time = await TrackPlayer.getPosition();
        // Find the caption that contains the current time
        const index = captions.findIndex((cap) => time >= cap.start && time <= cap.end);
        
        // If no caption is found (in a gap), find the closest upcoming caption
        if (index === -1) {
          const upcomingIndex = captions.findIndex((cap) => time < cap.start);
          if (upcomingIndex !== -1) {
            // Show the previous caption if we're in a gap
            const prevIndex = upcomingIndex > 0 ? upcomingIndex - 1 : 0;
            setActiveIndex(prevIndex);
            // console.log(`Time ${time.toFixed(2)}s: Gap detected, showing previous caption ${prevIndex}`);
          } else {
            // If we're past all captions, show the last one
            setActiveIndex(captions.length - 1);
           // console.log(`Time ${time.toFixed(2)}s: Past all captions, showing last caption`);
          }
        } else {
          setActiveIndex(index);
         // console.log(`Time ${time.toFixed(2)}s: Found caption ${index} (${captions[index].start}-${captions[index].end})`);
        }
      } catch {}
    }, 300);

    return () => clearInterval(interval);
  }, [captions]);

  useEffect(() => {
    if (activeIndex !== null && scrollRef.current) {
      scrollRef.current.scrollTo({ y: Math.max(0, activeIndex * 28 - 56), animated: true });
    }
    //console.log("activeIndex", activeIndex);
  }, [activeIndex]);

  return (
    <View style={{ width: '100%', paddingHorizontal: 16, paddingVertical: 8, maxHeight: 192, backgroundColor: '#1f1f1f', borderRadius: 8 }}>
      {captions.length === 0 ? (
        <Text>No captions available.</Text>
      ) : (
        <ScrollView ref={scrollRef}>
          {captions.map((cap, idx) => (
            <Text key={idx} style={{
              color: idx === activeIndex ? '#ffffff' : '#9ca3af',
              fontWeight: idx === activeIndex ? '600' as const : '400' as const,
              marginBottom: 4,
            }}>
              {cap.text}
            </Text>
          ))}
        </ScrollView>
      )}
    </View>
  );
};