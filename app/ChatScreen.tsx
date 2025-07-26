// screens/ChatScreen.tsx
import { Entypo, Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchChats } from './api';
import { Chat } from './types';

const ChatScreen = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [attachVisible, setAttachVisible] = useState(false);
  const [message, setMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadChats(0);
  }, []);

  const loadChats = async (pageNumber: number) => {
    if (loading) return;
    setLoading(true);
    const data = await fetchChats(pageNumber);
    setChats(prev => [...data.chats.reverse(), ...prev]);
    setLoading(false);
  };

  const handleCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Camera access is required.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync();
    if (!result.canceled) {
      Alert.alert('Photo taken');
    }
  };

  const handleVideo = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Camera access is required.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Videos });
    if (!result.canceled) {
      Alert.alert('Video recorded');
    }
  };

  const handleFile = async () => {
    const result = await DocumentPicker.getDocumentAsync();
    if (!result.canceled && result.assets?.length) {
      const file = result.assets[0];
      Alert.alert('File selected:', file.name || 'Unnamed file');
    }
  };

  const sendMessage = () => {
    if (message.trim() === '') return;
    const newMsg: Chat = {
      id: Date.now().toString(),
      message,
      sender: {
        name: 'You',
        self: true,
        image: 'https://via.placeholder.com/35',
      },
    };
    setChats(prev => [newMsg, ...prev]);
    setMessage('');
  };

  const renderItem = ({ item }: { item: Chat }) => (
    <View
      style={[
        styles.messageContainer,
        item.sender.self ? styles.selfMessage : styles.otherMessage,
      ]}
    >
      <Image source={{ uri: item.sender.image }} style={styles.avatar} />
      <View
        style={[
          styles.messageBubble,
          { backgroundColor: item.sender.self ? '#1E5EFF' : '#F2F2F2' },
        ]}
      >
        <Text style={{ color: item.sender.self ? '#fff' : '#000' }}>
          {item.message}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity>
            <Ionicons name="arrow-back" size={24} />
          </TouchableOpacity>
          <Image source={require('../assets/Group.png')} style={styles.groupAvatar} />
        </View>

        <View style={styles.headerCenter}>
          <Text style={styles.tripTitle}>Trip 1</Text>
          <Text style={styles.tripSubtitle}>
  <Text style={styles.fromText}>From </Text><Text style={{ fontWeight: 'bold', color: '#000' }}>IGI Airport, T3</Text>
</Text>
<Text style={styles.tripSubtitle}>
  <Text style={styles.toText}>To </Text><Text style={{ fontWeight: 'bold', color: '#000' }}>Sector 28</Text>
</Text>
        </View>
        
<View style={{ alignItems: 'center', marginTop: 10 }}>
  <TouchableOpacity style={{ marginBottom: 8 }}>
<Image source={require('../assets/edit.png')} style={{ width: 20, height: 20 }} />
  </TouchableOpacity>
  <TouchableOpacity onPress={() => setMenuVisible(true)}>
    <Feather name="more-vertical" size={22} />
  </TouchableOpacity>
</View>
        
      </View>

      {/* Menu Modal */}
      <Modal
        transparent
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
     <View style={styles.modalOverlay}>
  <TouchableOpacity
    style={{ flex: 1 }}
    activeOpacity={1}
    onPressOut={() => setMenuVisible(false)}
  />
  <View style={styles.dropdownMenu}>
    <TouchableOpacity onPress={() => Alert.alert('Members tapped')}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Image source={require('../assets/Members.png')} style={{ width: 18, height: 18, marginRight: 6 }} />
        <Text style={styles.dropdownItem}>Members</Text>
      </View>
    </TouchableOpacity>

    <TouchableOpacity onPress={() => Alert.alert('Share Number tapped')}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Image source={require('../assets/Number.png')} style={{ width: 18, height: 18, marginRight: 6 }} />
        <Text style={styles.dropdownItem}>Share Number</Text>
      </View>
    </TouchableOpacity>

    <TouchableOpacity onPress={() => Alert.alert('Report tapped')}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Image source={require('../assets/Report.png')} style={{ width: 18, height: 18, marginRight: 6 }} />
        <Text style={styles.dropdownItem}>Report</Text>
      </View>
    </TouchableOpacity>
  </View>
</View>

      </Modal>

      {/* Date Line */}
      <View style={styles.dateLine}>
        <Text style={styles.dateText}>12 JAN, 2023</Text>
      </View>

      {/* Chat List */}
      <FlatList
        ref={flatListRef}
        data={chats}
        inverted
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        scrollEventThrottle={200}
        contentContainerStyle={{ paddingBottom: 4 }}
      />

      {/* Input Box */}
      <View style={styles.inputArea}>
        <TextInput
          placeholder="Reply to @Rohit Yadav"
          value={message}
          onChangeText={setMessage}
          style={styles.input}
        />

        
        <TouchableOpacity
  style={styles.attachmentButton}
  onPress={() => setAttachVisible(!attachVisible)}
>
<Entypo name="attachment" size={20} color="black" />
</TouchableOpacity>
<TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
<Feather name="send" size={20} color="black" />
</TouchableOpacity>


        
        {attachVisible && (
          <View style={styles.attachBoxHorizontal}>
            <TouchableOpacity onPress={handleCamera}>
              <Feather name="camera" size={20} color="white" style={styles.attachIconHorizontal} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleVideo}>
              <MaterialIcons name="videocam" size={20} color="white" style={styles.attachIconHorizontal} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleFile}>
              <Feather name="file-text" size={20} color="white" style={styles.attachIconHorizontal} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    paddingTop: 40,
    paddingHorizontal: 15,
    height: 110,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  headerLeft: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: 10,
  },
  groupAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginTop: 4,
  },
  fromText: {
    color: '#666',
  },
  toText: {
    color: '#333',
  },
  tripTitle: { fontWeight: 'bold', fontSize: 20 },
  tripSubtitle: { fontSize: 16, color: '#666' },
  dateLine: { alignItems: 'center', marginVertical: 10 },
  dateText: { fontSize: 12, color: '#999' },
  messageContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    marginVertical: 6,
    alignItems: 'flex-end',
  },
  selfMessage: { flexDirection: 'row-reverse' },
  otherMessage: { flexDirection: 'row' },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: 18,
    marginHorizontal: 5,
  },
  messageBubble: {
    borderRadius: 10,
    padding: 10,
    maxWidth: '75%',
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
    marginBottom: Platform.OS === 'ios' ? 30 : 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginHorizontal: 8,
  },
  attachmentButton: {
    backgroundColor: '#fff',
    padding: 4,
    marginLeft: 4,
  },
  sendButton: {
    backgroundColor: '#fff',
    padding: 8,
  },
  dropdownMenu: {
    backgroundColor: 'white',
    position: 'absolute',
    top: 60,
    right: 20,
    padding: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
    zIndex: 99,
  },
  dropdownItem: {
    paddingVertical: 8,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
  },
  attachBoxHorizontal: {
    position: 'absolute',
    bottom: 55,
    right: 10,
    flexDirection: 'row',
    backgroundColor: '#008000',
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
  },
  attachIconHorizontal: {
    marginHorizontal: 12,
    fontSize: 28,
  },
});
