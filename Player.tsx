import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AudioPlayer } from './components/AudioPlayer';
import { AlbumPage } from './components/Album';

const Stack = createNativeStackNavigator();

const Player = () => (
  <NavigationContainer>
    <Stack.Navigator>
      <Stack.Screen name="Album" component={AlbumPage} />
      <Stack.Screen name="Audio" component={AudioPlayer} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default Player;