export interface Workspace {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  ownerId: string;
  data: string; // JSON string of the tree state (nodes and edges)
}

export interface PersonData {
  name: string;
  relation: string;
  contact: string;
  bio: string;
  photoUrl?: string;
}
