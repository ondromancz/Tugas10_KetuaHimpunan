import type { MMKV as MMKVType } from 'react-native-mmkv';
import type { AsyncStorageStatic as AsyncStorageType } from '@react-native-async-storage/async-storage';

interface IStorage {
  getString(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  getObject<T>(key: string): Promise<T | null>;
  setObject(key: string, obj: unknown): Promise<void>;
}

let storage!: IStorage;
let isMMKV: boolean = false;

const getObject = async <T>(key: string): Promise<T | null> => {
  try {
    const s = await storage.getString(key);
    return s ? (JSON.parse(s) as T) : null;
  } catch (e) {
    console.error('Failed to getObject', e); 
    return null;
  }
};

const setObject = async (key: string, obj: unknown): Promise<void> => {
  try {
    await storage.set(key, JSON.stringify(obj));
  } catch (e) {
    console.error('Failed to setObject', e);
  }
};

try {
  const { MMKV } = require('react-native-mmkv');
  const mmkv: MMKVType = new MMKV();
  
  isMMKV = true; 

  storage = {
    getString: async (key: string): Promise<string | null> => {
      try {
        const value = mmkv.getString(key);
        return value ?? null;
      } catch (e) {
        return null;
      }
    },
    set: async (key: string, value: string): Promise<void> => {
      try {
        mmkv.set(key, value);
      } catch (e) {
        console.error('MMKV set error', e); 
      }
    },
    delete: async (key: string): Promise<void> => {
      try {
        mmkv.remove(key); 
      } catch (e) {
        console.error('MMKV delete error', e);
      }
    },
    getObject: getObject,
    setObject: setObject,
  };

} catch (e) {
  const AsyncStorage: AsyncStorageType =
    require('@react-native-async-storage/async-storage').default;
  isMMKV = false;

  storage = {
    getString: (key: string): Promise<string | null> =>
      AsyncStorage.getItem(key),
    set: (key: string, value: string): Promise<void> =>
      AsyncStorage.setItem(key, value),
    delete: (key: string): Promise<void> =>
      AsyncStorage.removeItem(key),
    getObject: getObject,
    setObject: setObject,
  };

}

export { storage, isMMKV };