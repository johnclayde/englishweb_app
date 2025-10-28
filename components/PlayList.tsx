import { useAudio } from "../context/AudioContext";
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { useRef } from 'react';

export const PlayList = () => {
  const { tracks, playTrack, currentTrack } = useAudio();
  const scrollRef = useRef<ScrollView>(null);

  return (
    <ScrollView ref={scrollRef}>
      {tracks.map((track) => (
        <TouchableOpacity key={track.id} onPress={() => playTrack(track)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12 }}>
            {track.thumbnail ? (
              <Image source={{ uri: track.thumbnail }} style={{ width: 40, height: 40, borderRadius: 4, marginRight: 8 }} />
            ) : null}
            <View style={{ flexDirection: 'column' }}>
              <Text>{track.title}</Text>
              <Text>{track.author}</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};