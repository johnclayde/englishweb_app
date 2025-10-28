import React, { Component } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
// Using Unicode symbols instead of icon libraries
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import Sound from 'react-native-sound';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import RNFS from 'react-native-fs';

// Check if RNFS is properly initialized
const isRNFSAvailable = () => {
  try {
    return RNFS && RNFS.DocumentDirectoryPath;
  } catch (error) {
    console.warn('RNFS not properly initialized:', error);
    return false;
  }
};

interface RecorderState {
  hasPermission: boolean | undefined;
  audioPath: string;
  stop: boolean;
  currentTime: number;
  recording: boolean;
  playing: boolean;
  sound: Sound | null;
}

interface RecorderProps {
  // Add any props if needed
}

class Recorder extends Component<RecorderProps, RecorderState> {
  private audioRecorderPlayer: any;

  constructor(props: RecorderProps) {
    super(props);
    this.audioRecorderPlayer = AudioRecorderPlayer as any;
    
    // Initialize audio path safely - always use the same file
    let audioPath: string;
    if (isRNFSAvailable()) {
      audioPath = RNFS.DocumentDirectoryPath + `/quick_audio_record_temporary.m4a`;
    } else {
      //console.warn('RNFS not available, using fallback path');
      audioPath = `/tmp/quick_audio_record_temporary.m4a`;
    }
    
    this.state = {
      hasPermission: undefined,
      audioPath,
      stop: false,
      currentTime: 0,
      recording: false,
      playing: false,
      sound: null,
    };
  }

  componentDidMount() {
    this.getAudioAuthorize();
  }

  // Request audio recording permission
  getAudioAuthorize = async (): Promise<void> => {
    try {
      let permission: string;
      
      if (Platform.OS === 'ios') {
        permission = await request(PERMISSIONS.IOS.MICROPHONE);
      } else {
        permission = await request(PERMISSIONS.ANDROID.RECORD_AUDIO);
      }

      //console.log('Permission status:', permission);
      
      if (permission !== RESULTS.GRANTED) {
        Alert.alert(
          'Permission Required',
          'This app needs microphone access to record audio. Please enable it in settings.',
          [{ text: 'OK' }]
        );
        return;
      }

      this.setState({ hasPermission: true });

    } catch (error) {
      //console.error('Permission error:', error);
      Alert.alert('Error', 'Failed to request microphone permission');
    }
  };


  // Start recording
  handleStartAudio = async (): Promise<void> => {
    if (!this.state.hasPermission) {
      Alert.alert(
        'Permission Required',
        'This app needs microphone access to record audio. Please enable it in settings.'
      );
      return;
    }

   // Alert.alert('Recording Started');
    
    // Always use the same file path
    const audioPath = this.state.audioPath;
    
    // Remove existing file before starting new recording
    if (isRNFSAvailable()) {
      try {
        const fileExists = await RNFS.exists(audioPath);
        if (fileExists) {
          await RNFS.unlink(audioPath);
          //console.log('Previous recording file removed:', audioPath);
        }
      } catch (error) {
        //console.warn('Failed to remove previous file:', error);
      }
    }

    try {
      const result = await this.audioRecorderPlayer.startRecorder(audioPath);
      //console.log('Recording started:', result);
      
      this.setState({ recording: true, stop: false, currentTime: 0, playing: false });
      
      // Start progress tracking
      this.audioRecorderPlayer.addRecordBackListener((e: any) => {
        this.setState({
          currentTime: Math.floor(e.currentPosition / 1000)
        });
      });
      
    } catch (err) {
      //console.error('Recording error:', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  // Stop recording
  handleStopAudio = async (): Promise<void> => {
   // Alert.alert('Recording Stopped');
    
    try {
      const result = await this.audioRecorderPlayer.stopRecorder();
      //console.log('Recording stopped:', result);
      
      this.audioRecorderPlayer.removeRecordBackListener();
      this.setState({ stop: true, recording: false });
    } catch (error) {
      //console.error('Stop recording error:', error);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  // Toggle play/stop audio
  handleTogglePlay = async (): Promise<void> => {
    if (this.state.playing) {
      // Stop playing
      try {
        await this.audioRecorderPlayer.stopPlayer();
        this.audioRecorderPlayer.removePlayBackListener();
        this.setState({ playing: false });
        //console.log('Playback stopped');
      } catch (err) {
        //console.error('Stop playback error:', err);
        Alert.alert('Error', 'Failed to stop audio');
      }
    } else {
      // Start playing
      if (!this.state.stop) {
        Alert.alert('No Recording', 'Please record audio first');
        return;
      }

      try {
        const msg = await this.audioRecorderPlayer.startPlayer(this.state.audioPath);
        //console.log('Playing started:', msg);
        
        this.setState({ playing: true });
        
        this.audioRecorderPlayer.addPlayBackListener((e: any) => {
          if (e.currentPosition === e.duration) {
            //console.log('Playback completed');
            this.audioRecorderPlayer.stopPlayer();
            this.audioRecorderPlayer.removePlayBackListener();
            this.setState({ playing: false });
          }
        });
        
      } catch (err) {
        //console.error('Playback error:', err);
        Alert.alert('Error', 'Failed to play audio');
      }
    }
  };


  // Toggle recording (start or stop)
  handleToggleRecording = async (): Promise<void> => {
    if (this.state.recording) {
      await this.handleStopAudio();
    } else {
      await this.handleStartAudio();
    }
  };

  // Submit recording (placeholder for API call)
  handleSubmit = async (): Promise<void> => {
    const { stop, audioPath } = this.state;
    
    if (!stop) {
      Alert.alert('No Recording', 'Please record audio first');
      return;
    }

    try {
      // Check if file exists
      let fileExists = false;
      let fileInfo = null;
      
      if (isRNFSAvailable()) {
        try {
          fileExists = await RNFS.exists(audioPath);
          if (fileExists) {
            fileInfo = await RNFS.stat(audioPath);
            //console.log('File info:', fileInfo);
          }
        } catch (rnfsError) {
          //console.warn('RNFS operations failed:', rnfsError);
          // Assume file exists if RNFS fails
          fileExists = true;
          fileInfo = { size: 'Unknown' };
        }
      } else {
        // Assume file exists if RNFS is not available
        fileExists = true;
        fileInfo = { size: 'Unknown' };
      }
      
      if (!fileExists) {
        Alert.alert('Error', 'Audio file not found');
        return;
      }

      // Here you would typically send the file to your API
      // For now, we'll just show a success message
      Alert.alert(
        'Submission Complete',
        `Audio file ready for upload:\nPath: ${audioPath}\nSize: ${fileInfo?.size || 'Unknown'} bytes\nDuration: ${this.state.currentTime}s`
      );

      // Example of how you might send to API:
      // const formData = new FormData();
      // formData.append('audio', {
      //   uri: audioPath,
      //   type: 'audio/aac',
      //   name: 'recording.aac',
      // });
      // 
      // const response = await fetch('YOUR_API_ENDPOINT', {
      //   method: 'POST',
      //   body: formData,
      //   headers: {
      //     'Content-Type': 'multipart/form-data',
      //   },
      // });

    } catch (error) {
      //console.error('Submit error:', error);
      Alert.alert('Error', 'Failed to prepare audio for submission');
    }
  };

  render(): JSX.Element {
    const { recording, stop, currentTime, hasPermission, playing } = this.state;

    return (
      <View style={styles.container}>
      
        
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>
            Permission: {hasPermission ? 'Granted' : 'Not Granted'}
          </Text>
          
          <Text style={styles.statusText}>
            Duration: {currentTime}s
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button, 
              recording ? styles.stopButton : styles.recordButton,
              playing && styles.disabledButton
            ]}
            onPress={this.handleToggleRecording}
            disabled={playing}
          >
            <Text style={styles.iconText}>
              {recording ? '⏹' : '🎤'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button, 
              playing ? styles.stopButton : styles.playButton,
              (!stop || recording) && styles.disabledButton
            ]}
            onPress={this.handleTogglePlay}
            disabled={!stop || recording}
          >
            <Text style={styles.iconText}>
              {playing ? '⏹' : '▶️'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button, 
              styles.submitButton,
              (!stop || recording) && styles.disabledButton
            ]}
            onPress={this.handleSubmit}
            disabled={!stop || recording}
          >
            <Text style={styles.iconText}>
              📤
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  statusContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    fontSize: 16,
    marginBottom: 5,
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 15,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 60,
  },
  recordButton: {
    backgroundColor: '#e74c3c',
  },
  stopButton: {
    backgroundColor: '#95a5a6',
  },
  playButton: {
    backgroundColor: '#27ae60',
  },
  deleteButton: {
    backgroundColor: '#e67e22',
  },
  submitButton: {
    backgroundColor: '#3498db',
  },
  disabledButton: {
    backgroundColor: '#bdc3c7',
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  iconText: {
    fontSize: 24,
    color: '#fff',
  },
});

export default Recorder;
