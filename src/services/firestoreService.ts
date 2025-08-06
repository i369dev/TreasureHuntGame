
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, deleteDoc, Firestore } from 'firebase/firestore';
import { QuestState } from '../types';

// In a Vite-based environment, client-side environment variables
// must be prefixed with `VITE_` and are accessed via `process.env`.
const firebaseConfig = {
    apiKey: process.env.VITE_FIREBASE_API_KEY,
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.VITE_FIREBASE_APP_ID,
};

// This check helps diagnose configuration issues early.
if (!firebaseConfig.projectId) {
    console.error("Firebase project ID is missing. Ensure VITE_FIREBASE_PROJECT_ID environment variable is set.");
} else {
    console.log(`Firebase config loaded for project ID: ${firebaseConfig.projectId}`);
}

// Initialize Firebase
let db: Firestore;
try {
    // Throw an error if the config is invalid to prevent the app from continuing in a broken state.
    if (!firebaseConfig.projectId || !firebaseConfig.apiKey) {
        throw new Error("Firebase configuration is invalid. Check your VITE_FIREBASE_* environment variables.");
    }
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
} catch (error) {
    console.error("FATAL: Failed to initialize Firebase. The application cannot connect to its services.", error);
    // In a real app, you'd want to show a persistent error message to the user.
    // For now, we'll throw to halt execution of this module.
    throw error;
}

const USER_PROGRESS_COLLECTION = 'userProgress';

/**
 * Saves a user's quest progress to Firestore.
 * @param userId - The user's unique ID (username).
 * @param state - The QuestState object to save.
 */
export const saveUserProgress = async (userId: string, state: QuestState): Promise<void> => {
    console.log(`Attempting to save progress for user '${userId}' to Firestore.`);
    try {
        const userProgressRef = doc(db, USER_PROGRESS_COLLECTION, userId);
        // Firestore works best with plain objects, so we ensure our state is a clean object.
        await setDoc(userProgressRef, JSON.parse(JSON.stringify(state)));
        console.log(`Progress saved successfully to Firestore for user '${userId}'!`);
    } catch (error) {
        console.error(`Error saving progress to Firestore for user '${userId}':`, error);
        throw error; // Re-throw to be handled by the caller
    }
};

/**
 * Retrieves a user's quest progress from Firestore.
 * @param userId - The user's unique ID (username).
 * @returns The user's QuestState, or null if not found.
 */
export const getUserProgress = async (userId: string): Promise<QuestState | null> => {
    console.log(`Attempting to get progress for user '${userId}' from Firestore.`);
    try {
        const userProgressRef = doc(db, USER_PROGRESS_COLLECTION, userId);
        const docSnap = await getDoc(userProgressRef);

        if (docSnap.exists()) {
            const data = docSnap.data() as QuestState;
            console.log(`Found progress for user '${userId}' in Firestore.`, data);
            return data;
        } else {
            console.log(`No progress found for user '${userId}' in Firestore.`);
            return null;
        }
    } catch (error) {
        console.error(`Error getting progress from Firestore for user '${userId}':`, error);
        throw error; // Re-throw to be handled by the caller
    }
};

/**
 * Deletes a user's quest progress from Firestore.
 * @param userId - The user's unique ID (username).
 */
export const deleteUserProgress = async (userId: string): Promise<void> => {
    console.log(`Attempting to delete progress for user '${userId}' from Firestore.`);
    try {
        const userProgressRef = doc(db, USER_PROGRESS_COLLECTION, userId);
        await deleteDoc(userProgressRef);
        console.log(`Successfully deleted progress for user '${userId}' from Firestore.`);
    } catch (error) {
        console.error(`Error deleting progress for user '${userId}' from Firestore:`, error);
        throw error;
    }
};
