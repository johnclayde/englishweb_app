// Controls.js
import { useAudio } from '../context/AudioContext';
import { Text, TouchableOpacity, View, Modal } from 'react-native';
import TrackPlayer, { Event } from 'react-native-track-player';
import { useState, useEffect } from 'react';
import Recorder from './Recorder';


type ControlsProps = {
  autoPlayAll: boolean;
  onTogglePlayMode: () => void;
};

export const Controls = ({ autoPlayAll, onTogglePlayMode }: ControlsProps) => {

  const { isPlaying, togglePlay, tracks, playTrack, currentTrack } = useAudio();
  const [showModal, setShowModal] = useState(false);

  // Handle TrackPlayer events for autoPlayAll functionality
  useEffect(() => {
    
    const handleTrackEnded = async () => {
      //console.log("Track ended event triggered, autoPlayAll:", autoPlayAll);
      
      if (!tracks || tracks.length === 0) {
        //console.log("No tracks available");
        return;
      }

      if (autoPlayAll) {
        // Auto play all: play next track
        //console.log("AutoPlayAll mode - playing next track");
        const currentIndex = tracks.findIndex(track => track.id === currentTrack?.id);
        if (currentIndex !== -1 && currentIndex < tracks.length - 1) {
          playTrack(tracks[currentIndex + 1]);
        } else {
          playTrack(tracks[0]);
        }
      } else {
        // Single track mode: repeat current track
        if (currentTrack && currentTrack !== null) {
          playTrack(currentTrack);
        }
      }
    };

    // Try multiple event types to see which one works
    const subscriptions = [
      TrackPlayer.addEventListener(Event.PlaybackQueueEnded, handleTrackEnded),
      TrackPlayer.addEventListener(Event.PlaybackTrackChanged, handleTrackEnded),
      TrackPlayer.addEventListener(Event.PlaybackState, (data) => {
        //console.log("Playback state changed:", data);
        if (data.state === 'stopped') {
          handleTrackEnded();
        }
      })
    ];

    return () => {
      subscriptions.forEach(sub => sub?.remove());
    };
  }, [autoPlayAll, tracks, currentTrack, playTrack]);

  const skipTime = async (seconds: number) => {
    try {
      const position = await TrackPlayer.getPosition();
      const duration = await TrackPlayer.getDuration();
      const newPos = Math.max(0, Math.min(position + seconds, duration || position + seconds));
      await TrackPlayer.seekTo(newPos);
    } catch {}
  };

  const handleTogglePlay = () => {
    // If there is no current track, play the first track from the list.
    if (!currentTrack && tracks && tracks.length > 0 && !isPlaying) {
      playTrack(tracks[0]);
      //console.log("No track playing, will play now")
    } else {
      togglePlay();
      //console.log("Track is playing, will pause")
    }
  };

  const handleToggleRecording = () => {
    setShowModal(prev => !prev);
    if (!showModal) {
      //console.log("Opening modal");
      // Stop current audio playback when opening recorder
      if (isPlaying) {
        togglePlay();
        //console.log("Stopped audio playback for recording");
      }
    } else {
      //console.log("Closing modal");
    }
  };

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 }}>
        <TouchableOpacity onPress={() => skipTime(-10)} accessibilityLabel="Rewind 10 seconds" style={{ padding: 16 }}>
          <Text style={{ fontSize: 18 }}>⏪</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleTogglePlay} accessibilityLabel={isPlaying ? "Stop" : "Play"} style={{ padding: 16 }}>
          <Text style={{ fontSize: 18 }}>{isPlaying ? '⏹️' : '▶️'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => skipTime(10)} accessibilityLabel="Forward 10 seconds" style={{ padding: 16 }}>
          <Text style={{ fontSize: 18 }}>⏩</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onTogglePlayMode} accessibilityLabel={autoPlayAll ? "Auto Play All" : "Single Track"} style={{ padding: 16 }}>
          <Text style={{ fontSize: 18 }}>{autoPlayAll ? '🎵' : '🔁'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleToggleRecording} style={{ padding: 16 }}>
          <Text style={{ fontSize: 18, color: showModal ? '#ff0000' : '#ffffff' }}>
            {showModal ? '⏹️' : '🎤'}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal 
        visible={showModal} 
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20
        }}>
          <View style={{
            backgroundColor: '#2e2d2d',
            borderRadius: 12,
            padding: 20,
            width: '90%',
            maxWidth: 400,
            minHeight: 300
          }}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <Text style={{ color: '#ffffff', fontSize: 18, fontWeight: 'bold' }}>
                Voice Recorder
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={{ color: '#ffffff', fontSize: 24 }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Recorder />
          </View>
        </View>
      </Modal>

    </>
  );  
};

