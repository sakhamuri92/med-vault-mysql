import { UserRepository } from '../repositories/UserRepository';
import { User } from '../models/User';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async getUserByPhone(phone: string): Promise<User | null> {
    return this.userRepository.findByPhone(phone);
  }

  async getUserById(userId: string): Promise<User | null> {
    return this.userRepository.findById(userId);
  }

  async createUser(phone: string, displayName?: string): Promise<User> {
    const existingUser = await this.userRepository.findByPhone(phone);
    if (existingUser) {
      throw new Error('User with this phone already exists');
    }
    return this.userRepository.create(phone, displayName);
  }

  async verifyPhoneForUser(userId: string): Promise<User[]> {
    const [, users] = await this.userRepository.updatePhoneVerified(userId);
    return users;
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User[]> {
    const [, users] = await this.userRepository.update(userId, updates);
    return users;
  }

  async deactivateUser(userId: string): Promise<void> {
    await this.userRepository.softDelete(userId);
  }
}
