
// VolumeControl.js
import { useAudio } from '../context/AudioContext';
import { Text, View } from 'react-native';


export const VolumeControl = () => {
  const { volume, changeVolume } = useAudio();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 8 }}>
        <Text>🔊</Text>
        {/* Simple read-only bar (replace with Slider for interactive control) */}
        <View style={{ width: 120, height: 4, backgroundColor: '#4b5563', borderRadius: 2, marginLeft: 8 }}>
          <View style={{ width: `${Math.round(volume * 100)}%`, height: 4, backgroundColor: '#f97316' }} />
        </View>
      </View>
    </View>
  );
};