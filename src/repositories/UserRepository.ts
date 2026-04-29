import { User } from '../models/User';

export class UserRepository {
  async findByPhone(phone: string): Promise<User | null> {
    return User.findOne({ where: { phone, isActive: true } });
  }

  async findById(userId: string): Promise<User | null> {
    return User.findByPk(userId);
  }

  async create(phone: string, displayName?: string): Promise<User> {
    return User.create({ phone, displayName });
  }

  async updatePhoneVerified(userId: string): Promise<[number, User[]]> {
    return User.update({ phoneVerifiedAt: new Date() }, { where: { userId }, returning: true });
  }

  async update(userId: string, updates: Partial<User>): Promise<[number, User[]]> {
    return User.update(updates, {
      where: { userId },
      returning: true,
    });
  }

  async softDelete(userId: string): Promise<void> {
    await User.update({ isActive: false }, { where: { userId } });
  }
}
