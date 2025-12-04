export type StoredUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
};

export type Mahasiswa = {
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
  email: string;
  createdAt?: any;
  updatedAt?: any;
};

export type VoteRecord = {
  uid: string; // User ID yang melakukan voting
  nim: string; // NIM yang dipilih untuk voting
  email: string; // Email user yang voting
  votedAt: any; // Timestamp voting
};

export type Candidate = {
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
  visi: string;
  misi: string;
  photoUrl?: string;
  voteCount: number;
  createdAt?: any;
  updatedAt?: any;
};