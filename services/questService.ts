
import { QuestState } from '../types';
import { initializeMasterQuest } from './masterQuestService';
import { resetActivityData } from './activityService';
import { getUserProgress, saveUserProgress, deleteUserProgress } from './firestoreService';

/**
 * Retrieves a user's quest progress from the persistence layer.
 * @param {string} username - The username of the user.
 * @returns {Promise<QuestState | null>} The user's quest state or null if not found.
 */
export const getQuestState = (username: string): Promise<QuestState | null> => {
    return getUserProgress(username);
};

/**
 * Saves a user's quest progress to the persistence layer.
 * @param {string} username - The username of the user.
 * @param {QuestState} state - The quest state to save.
 */
export const saveQuestState = (username: string, state: QuestState): Promise<void> => {
    return saveUserProgress(username, state);
};

/**
 * Generates a fresh QuestState object for a user based on the master quest.
 * This function does NOT save the state.
 * @returns {QuestState} A new QuestState object.
 */
export const generateNewQuestState = (): QuestState => {
    const masterQuest = initializeMasterQuest(); // Ensure master quest exists and get it
    
    // Deep clone the master quest and reset all progress for the new user session.
    const userQuest = JSON.parse(JSON.stringify(masterQuest));
    userQuest.tasks.forEach((task: any) => {
        task.isCompleted = false;
        if (task.subTasks) {
            task.subTasks.forEach((subTask: any) => {
                subTask.isCompleted = false;
            });
        }
    });
    
    const newState: QuestState = { quest: userQuest, currentTaskIndex: 0, notifications: [] };
    return newState;
}

/**
 * Creates a brand new quest state for a user and saves it.
 * @param {string} username - The username of the user.
 */
export const createNewQuestState = async (username: string): Promise<void> => {
    const newState = generateNewQuestState();
    await saveQuestState(username, newState);
};

/**
 * Resets a user's quest progress by deleting it from Firestore
 * and also resets their activity data.
 * @param {string} username - The username of the user to reset.
 */
export const resetQuestState = async (username: string) => {
    // Also reset activity data when quest is reset
    resetActivityData(username);
    // Delete from Firestore
    try {
        await deleteUserProgress(username);
    } catch(error) {
        console.error(`Failed to reset quest state in Firestore for user '${username}'`, error);
    }
};
