import { useAudio } from "../context/AudioContext";
import { View, Text, Image } from 'react-native';

export const TrackInfo = () => {
    const audioContext = useAudio();
    const currentTrack = audioContext ? audioContext.currentTrack : null;
    return (
      <View style={{ alignItems: 'center' }}>
        {currentTrack ? (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ textAlign: 'center' }}>{currentTrack.title}</Text>
            <Text style={{ textAlign: 'center' }}>{currentTrack.author}</Text>
            {currentTrack.thumbnail ? (
              <Image
                source={{ uri: currentTrack.thumbnail }}
                style={{ width: 240, height: 120, marginTop: 8, borderRadius: 8 }}
              />
            ) : null}
          </View>
        ) : (
          <Text style={{ textAlign: 'center' }}>wait to play...</Text>
        )}
      </View>
    );
};
