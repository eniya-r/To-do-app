import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Modal, Pressable, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

const STORAGE_KEY = 'TODO_TASKS_V1';

export default function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all'); // all | active | completed
  const [editing, setEditing] = useState(null); // { id, text } or null
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setTasks(JSON.parse(raw));
      } catch (e) {
        console.warn('Failed to load tasks', e);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      } catch (e) {
        console.warn('Failed to save tasks', e);
      }
    })();
  }, [tasks]);

  const addTask = () => {
    if (task.trim().length === 0) return;
    const newTask = { id: Date.now().toString(), text: task.trim(), completed: false, createdAt: Date.now() };
    setTasks([newTask, ...tasks]);
    setTask('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    Alert.alert('Delete task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setTasks(tasks.filter(t => t.id !== id)) }
    ]);
  };

  const clearCompleted = () => {
    setTasks(tasks.filter(t => !t.completed));
  };

  const startEdit = (item) => {
    setEditing({ ...item });
    setModalVisible(true);
  };

  const saveEdit = () => {
    if (!editing) return;
    setTasks(tasks.map(t => t.id === editing.id ? { ...t, text: editing.text } : t));
    setModalVisible(false);
    setEditing(null);
  };

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>📋 To-Do</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="New task..."
          placeholderTextColor="#999"
          value={task}
          onChangeText={setTask}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addTask}>
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <TouchableOpacity onPress={() => setFilter('all')}><Text style={[styles.filterText, filter==='all' && styles.filterActive]}>All</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setFilter('active')}><Text style={[styles.filterText, filter==='active' && styles.filterActive]}>Active</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setFilter('completed')}><Text style={[styles.filterText, filter==='completed' && styles.filterActive]}>Completed</Text></TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingVertical: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, item.completed && styles.itemCompleted]}
            onPress={() => toggleTask(item.id)}
            onLongPress={() => startEdit(item)}
          >
            <Text style={[styles.itemText, item.completed && styles.itemTextCompleted]}>{item.text}</Text>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteTask(item.id)}>
              <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>{tasks.filter(t => !t.completed).length} / {tasks.length} left</Text>
        <TouchableOpacity onPress={clearCompleted}><Text style={styles.clearText}>Clear Completed</Text></TouchableOpacity>
      </View>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalInner}>
            <Text style={styles.modalTitle}>Edit task</Text>
            <TextInput style={styles.input} value={editing?.text || ''} onChangeText={(text) => setEditing(prev => prev ? {...prev, text} : prev)} />
            <View style={{flexDirection:'row', justifyContent:'space-between', marginTop:12}}>
              <Pressable style={styles.modalBtn} onPress={() => { setModalVisible(false); setEditing(null); }}><Text>Cancel</Text></Pressable>
              <Pressable style={[styles.modalBtn, {backgroundColor:'#4cafef'}]} onPress={saveEdit}><Text style={{color:'#fff'}}>Save</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#0f1724', paddingTop:60, paddingHorizontal:16 },
  title: { fontSize:28, fontWeight:'700', color:'#fff', textAlign:'center', marginBottom:16 },
  inputRow: { flexDirection:'row', marginBottom:12 },
  input: { flex:1, backgroundColor:'#111827', color:'#fff', padding:10, borderRadius:8, fontSize:16 },
  addBtn: { marginLeft:8, backgroundColor:'#4cafef', paddingVertical:10, paddingHorizontal:14, borderRadius:8, justifyContent:'center' },
  addBtnText:{ color:'#fff', fontWeight:'700' },
  filters:{ flexDirection:'row', justifyContent:'space-around', marginBottom:12 },
  filterText:{ color:'#9ca3af', fontWeight:'600' },
  filterActive:{ color:'#4cafef' },
  item:{ flexDirection:'row', padding:12, backgroundColor:'#0b1220', borderRadius:8, alignItems:'center', justifyContent:'space-between', marginBottom:8 },
  itemCompleted:{ opacity:0.6 },
  itemText:{ color:'#fff', fontSize:16, flex:1 },
  itemTextCompleted:{ textDecorationLine:'line-through' },
  deleteBtn:{ marginLeft:12, padding:6 },
  deleteText:{ fontSize:18 },
  footer:{ flexDirection:'row', justifyContent:'space-between', paddingVertical:10, borderTopWidth:1, borderTopColor:'#111827', marginTop:6 },
  footerText:{ color:'#9ca3af' },
  clearText:{ color:'#ff7b7b' },
  modalWrap:{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', padding:20 },
  modalInner:{ backgroundColor:'#fff', padding:16, borderRadius:8 },
  modalTitle:{ fontWeight:'700', fontSize:18, marginBottom:8 },
  modalBtn:{ padding:10, borderRadius:8, backgroundColor:'#e5e7eb' }
});
