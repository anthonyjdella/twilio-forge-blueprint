import { User, WorkshopProgress } from '@/types/auth';

export interface Database {
  users: User[];
  workshopProgress: Record<string, WorkshopProgress>;
}

class LocalDatabase {
  private dbPath = './data/users.json';
  private data: Database = {
    users: [],
    workshopProgress: {}
  };

  constructor() {
    this.loadData();
  }

  private loadData() {
    try {
      if (typeof window === 'undefined') {
        const fs = require('fs');
        const path = require('path');
        
        const dataDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(dataDir)) {
          fs.mkdirSync(dataDir, { recursive: true });
        }
        
        const dbFile = path.join(dataDir, 'users.json');
        if (fs.existsSync(dbFile)) {
          const fileContent = fs.readFileSync(dbFile, 'utf8');
          this.data = JSON.parse(fileContent);
        }
      }
    } catch (error) {
      console.error('Error loading database:', error);
      this.data = { users: [], workshopProgress: {} };
    }
  }

  private saveData() {
    try {
      if (typeof window === 'undefined') {
        const fs = require('fs');
        const path = require('path');
        
        const dataDir = path.join(process.cwd(), 'data');
        const dbFile = path.join(dataDir, 'users.json');
        
        fs.writeFileSync(dbFile, JSON.stringify(this.data, null, 2));
      }
    } catch (error) {
      console.error('Error saving database:', error);
    }
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const user: User = {
      ...userData,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        ...userData.profile,
        workshopProgress: {
          currentStepId: 'welcome',
          completedSteps: [],
          startedAt: new Date(),
          lastAccessedAt: new Date(),
          totalTimeSpent: 0
        }
      }
    };

    this.data.users.push(user);
    this.saveData();
    return user;
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return this.data.users.find(user => user.email === email) || null;
  }

  async findUserByPhone(phone: string): Promise<User | null> {
    return this.data.users.find(user => user.profile?.phone === phone) || null;
  }

  async findUserById(id: string): Promise<User | null> {
    return this.data.users.find(user => user.id === id) || null;
  }

  async getAllUsers(): Promise<User[]> {
    return this.data.users;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const userIndex = this.data.users.findIndex(user => user.id === id);
    if (userIndex === -1) return null;

    this.data.users[userIndex] = {
      ...this.data.users[userIndex],
      ...updates,
      updatedAt: new Date()
    };

    this.saveData();
    return this.data.users[userIndex];
  }

  async updateWorkshopProgress(userId: string, progress: Partial<WorkshopProgress>): Promise<void> {
    const user = await this.findUserById(userId);
    if (user && user.profile) {
      user.profile.workshopProgress = {
        ...user.profile.workshopProgress,
        ...progress,
        lastAccessedAt: new Date()
      };
      await this.updateUser(userId, user);
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}

export const db = new LocalDatabase();