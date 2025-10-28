import  { useEffect, useState } from "react";
import { useNavigation } from '@react-navigation/native';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { BASE_URL } from '../data/http-common';

type Album = {
  id: number;
  name: string;
  cover: string;
};

export const AlbumPage = () => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const navigation = useNavigation();

  const handleAlbumClick = (albumId: number) => {
    // Navigate to Audio screen with params for React Navigation
    // @ts-ignore - route param typing can be added to your navigator type
    navigation.navigate('Audio', { albumId });
  };

  useEffect(() => {
    // Replace with your actual API endpoint
    fetch(`${BASE_URL}/enalbum`)
      .then((res) => res.json())
      .then((data) => setAlbums(data))
      .catch(() => setAlbums([]));
  }, []);

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>All Books</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {albums.map((album) => (
          <TouchableOpacity key={album.id} onPress={() => handleAlbumClick(album.id)}>
            <View style={{ backgroundColor: '#fff', borderRadius: 8, alignItems: 'center', padding: 12, marginRight: 12, marginBottom: 12 }}>
              <Image
                source={{ uri: `${BASE_URL}/${album.cover}` }}
                style={{ width: 128, height: 128, borderRadius: 8, marginBottom: 8 }}
              />
              <Text>{album.name}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};