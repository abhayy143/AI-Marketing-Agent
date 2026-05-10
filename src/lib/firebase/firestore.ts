import { collection, addDoc, query, where, getDocs, orderBy, serverTimestamp } from "firebase/firestore";
import { db } from "./client";

export interface ProjectData {
  id?: string;
  productName: string;
  productUrl: string;
  niche: string;
  targetAudience: string;
  createdAt?: any;
  createdBy: string;
}

/**
 * Create a new project in Firestore
 */
export async function createProject(data: Omit<ProjectData, "id" | "createdAt">) {
  try {
    const docRef = await addDoc(collection(db, "projects"), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating project:", error);
    throw error;
  }
}

/**
 * Fetch all projects for a specific user
 */
export async function getUserProjects(uid: string): Promise<ProjectData[]> {
  try {
    const projectsRef = collection(db, "projects");
    // Create a query against the collection
    const q = query(
      projectsRef, 
      where("createdBy", "==", uid),
      orderBy("createdAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const projects: ProjectData[] = [];
    
    querySnapshot.forEach((doc) => {
      projects.push({ id: doc.id, ...doc.data() } as ProjectData);
    });
    
    return projects;
  } catch (error) {
    console.error("Error fetching user projects:", error);
    throw error;
  }
}
