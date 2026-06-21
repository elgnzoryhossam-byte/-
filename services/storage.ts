import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  getDocFromServer
} from 'firebase/firestore';
import { Proposal, User } from '../types';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase using dynamic configuration
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Custom Firestore operations error handler
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Initial Owner Account with requested credentials
const INITIAL_OWNER: User = {
  id: 'owner-1',
  email: 'elgnzoryhossam@gmail.com',
  name: 'المالك الرئيسي',
  password: '12345678',
  role: 'OWNER',
  isApproved: true
};

// Validate Connection to Firestore on startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export const storage = {
  getUsers: async (): Promise<User[]> => {
    const path = 'users';
    try {
      const usersCol = collection(db, path);
      const q = query(usersCol);
      const snapshot = await getDocs(q);
      const users: User[] = [];
      snapshot.forEach(docSnap => {
        users.push(docSnap.data() as User);
      });
      
      // Ensure owner always exists and has current credentials in Firestore Database
      const owner = users.find(u => u.role === 'OWNER');
      if (!owner) {
        try {
          await setDoc(doc(db, path, INITIAL_OWNER.id), INITIAL_OWNER);
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, `${path}/${INITIAL_OWNER.id}`);
        }
        users.push(INITIAL_OWNER);
      } else if (owner.email !== INITIAL_OWNER.email || owner.password !== INITIAL_OWNER.password) {
        const updatedOwner = { ...owner, email: INITIAL_OWNER.email, password: INITIAL_OWNER.password };
        try {
          await setDoc(doc(db, path, INITIAL_OWNER.id), updatedOwner);
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, `${path}/${INITIAL_OWNER.id}`);
        }
        const ownerIndex = users.findIndex(u => u.id === INITIAL_OWNER.id);
        if (ownerIndex !== -1) {
          users[ownerIndex] = updatedOwner;
        }
      }
      return users;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [INITIAL_OWNER];
    }
  },
  
  saveUser: async (user: User): Promise<void> => {
    const path = `users/${user.id}`;
    try {
      await setDoc(doc(db, 'users', user.id), user);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  updateUser: async (userId: string, updates: Partial<User>): Promise<User | null> => {
    const path = `users/${userId}`;
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, updates);
      const updatedSnap = await getDoc(userRef);
      if (updatedSnap.exists()) {
        return updatedSnap.data() as User;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
      return null;
    }
  },

  deleteUser: async (userId: string): Promise<void> => {
    const path = `users/${userId}`;
    try {
      await deleteDoc(doc(db, 'users', userId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  getProposals: async (): Promise<Proposal[]> => {
    const path = 'proposals';
    try {
      const proposalsCol = collection(db, path);
      const snapshot = await getDocs(proposalsCol);
      const proposals: Proposal[] = [];
      snapshot.forEach(docSnap => {
        proposals.push(docSnap.data() as Proposal);
      });
      return proposals;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  saveProposal: async (proposal: Proposal): Promise<void> => {
    const path = `proposals/${proposal.id}`;
    try {
      await setDoc(doc(db, 'proposals', proposal.id), proposal);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  updateProposalStatus: async (proposalId: string, managerFeedback: string): Promise<void> => {
    const path = `proposals/${proposalId}`;
    try {
      const proposalRef = doc(db, 'proposals', proposalId);
      await updateDoc(proposalRef, { managerFeedback });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
};
