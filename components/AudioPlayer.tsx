import { useEffect, useState, useMemo, useCallback } from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { TrackInfo } from './TrackInfo';
import { Controls } from './Controls';
import { ProgressBar } from './ProgressBar';
import { PlayList } from './PlayList';
import { Caption } from './Caption';
import { useAudio } from '../context/AudioContext';

export const AudioPlayer= ()  =>{

    const { tracks, loadAlbum, currentTrack, playTrack } = useAudio();
    const route = useRoute();
    const [autoPlayAll, setAutoPlayAll] = useState(false);
    const [openDrawer,setOpenDrawer] = useState(false);
  
    // Pull albumId from React Navigation route params
    // @ts-ignore - add proper typing if you have a typed navigator
    const albumId = route.params?.albumId as number | undefined;

    useEffect(() => {
      if (albumId) {
        loadAlbum(Number(albumId));
      }
    }, [albumId, loadAlbum]);
  
    const currentIndex = useMemo(() => {
        if (!currentTrack || !tracks || tracks.length === 0) {
            return -1;
        }
        return tracks.findIndex(track => track.id === currentTrack.id);
    }, [currentTrack, tracks]);
  
    const handleTogglePlayMode = useCallback(() => {
      setAutoPlayAll(prev => !prev);
    }, []);

    // Audio event handling will be managed by TrackPlayer in the Controls component
    //deleted <VolumeControl /> over playelist 
    return (
      <View style={{ 
        flex: 1, 
        alignItems: 'center', 
        justifyContent: 'flex-start',
        paddingHorizontal: 20 
      }}>
        <View style={{ 
          borderRadius: 12, 
          width: '100%', 
          maxWidth: 400,
          backgroundColor: '#2e2d2d', 
          paddingHorizontal: 10, 
          paddingVertical: 8 
        }}>
          <TrackInfo />
          <View style={{ width: '100%', alignItems: 'center' }}>
            <Caption />
            <Controls  autoPlayAll={autoPlayAll} onTogglePlayMode={handleTogglePlayMode} />
            <ProgressBar />
          </View>
          <View style={{ width: '100%', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => setOpenDrawer((prev) => !prev)}>
              <Text>Play List {openDrawer ? '▲' : '▼'} </Text>
            </TouchableOpacity>
          </View>
          {openDrawer ? (
            <View style={{ backgroundColor: '#4c4848', maxHeight: 288, width: '100%' }}>
              <PlayList />
            </View>
          ) : null}
        </View>
      </View>
    );
};
