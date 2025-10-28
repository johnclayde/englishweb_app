/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { SafeAreaView } from 'react-native';
import { AudioProvider } from './context/AudioContext';
import Player from './Player';

const App = () => {
  return (
    <AudioProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <Player />
      </SafeAreaView>
    </AudioProvider>
  );
};

export default App;

