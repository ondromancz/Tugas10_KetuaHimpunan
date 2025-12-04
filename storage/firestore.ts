import { db } from '@/firebaseconfig';
import { Candidate, Mahasiswa, VoteRecord } from '@/storage/types';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, increment, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';

const col = collection(db, 'mahasiswa');

export const createMahasiswa = async (data: Mahasiswa) => {
  const payload = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  const ref = await addDoc(col, payload as any);
  return ref.id;
};

export const setMahasiswa = async (id: string, data: Partial<Mahasiswa>) => {
  const ref = doc(db, 'mahasiswa', id);
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
};

export const updateMahasiswa = async (id: string, data: Partial<Mahasiswa>) => {
  const ref = doc(db, 'mahasiswa', id);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() } as any);
};

export const deleteMahasiswa = async (id: string) => {
  const ref = doc(db, 'mahasiswa', id);
  await deleteDoc(ref);
};

export const getMahasiswaById = async (id: string) => {
  const ref = doc(db, 'mahasiswa', id);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as Mahasiswa) : null;
};

export const listMahasiswa = async () => {
  const q = query(col, orderBy('createdAt', 'desc'));
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => ({ id: d.id, ...(d.data() as Mahasiswa) }));
};

// ===== VOTING SYSTEM =====

const votesCol = collection(db, 'votes');
const candidatesCol = collection(db, 'candidates');

// Cek apakah user sudah voting
export const hasUserVoted = async (uid: string): Promise<boolean> => {
  const q = query(votesCol, where('uid', '==', uid));
  const snaps = await getDocs(q);
  return !snaps.empty;
};

// Cek apakah NIM sudah digunakan untuk voting
export const isNimUsedForVoting = async (nim: string): Promise<boolean> => {
  const q = query(votesCol, where('nim', '==', nim));
  const snaps = await getDocs(q);
  return !snaps.empty;
};

// Submit vote - 1 user hanya bisa vote 1x dengan 1 NIM
export const submitVote = async (uid: string, nim: string, email: string, candidateNim: string) => {
  // Validasi: cek apakah user sudah pernah voting
  const hasVoted = await hasUserVoted(uid);
  if (hasVoted) {
    throw new Error('Anda sudah melakukan voting sebelumnya');
  }

  // Validasi: cek apakah NIM sudah digunakan untuk voting
  const nimUsed = await isNimUsedForVoting(nim);
  if (nimUsed) {
    throw new Error('NIM ini sudah digunakan untuk voting');
  }

  // Simpan vote record
  const voteData: VoteRecord = {
    uid,
    nim,
    email,
    votedAt: serverTimestamp(),
  };

  await addDoc(votesCol, voteData);

  // Update vote count kandidat
  const candidateRef = doc(db, 'candidates', candidateNim);
  await updateDoc(candidateRef, {
    voteCount: increment(1),
    updatedAt: serverTimestamp(),
  });
};

// Ambil data voting user (jika sudah voting)
export const getUserVote = async (uid: string): Promise<VoteRecord | null> => {
  const q = query(votesCol, where('uid', '==', uid));
  const snaps = await getDocs(q);
  if (snaps.empty) return null;
  return snaps.docs[0].data() as VoteRecord;
};

// ===== CANDIDATE MANAGEMENT =====

export const createCandidate = async (data: Omit<Candidate, 'voteCount' | 'createdAt' | 'updatedAt'>) => {
  const payload = { 
    ...data, 
    voteCount: 0,
    createdAt: serverTimestamp(), 
    updatedAt: serverTimestamp() 
  };
  const ref = await addDoc(candidatesCol, payload as any);
  return ref.id;
};

export const updateCandidate = async (id: string, data: Partial<Candidate>) => {
  const ref = doc(db, 'candidates', id);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() } as any);
};

export const deleteCandidate = async (id: string) => {
  const ref = doc(db, 'candidates', id);
  await deleteDoc(ref);
};

export const getCandidateById = async (id: string) => {
  const ref = doc(db, 'candidates', id);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as Candidate) : null;
};

export const listCandidates = async () => {
  const q = query(candidatesCol, orderBy('voteCount', 'desc'));
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => ({ id: d.id, ...(d.data() as Candidate) }));
};

// Get voting statistics
export const getVotingStats = async () => {
  const votesSnap = await getDocs(votesCol);
  const candidatesSnap = await getDocs(candidatesCol);
  
  return {
    totalVotes: votesSnap.size,
    totalCandidates: candidatesSnap.size,
  };
};