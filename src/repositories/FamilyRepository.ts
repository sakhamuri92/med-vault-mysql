import { Family } from '../models/Family';
import { User } from '../models/User';

export class FamilyRepository {
  async create(familyName: string, createdByUserId: string): Promise<Family> {
    return Family.create({ familyName, createdByUserId });
  }

  async findById(familyId: string): Promise<Family | null> {
    return Family.findByPk(familyId, {
      include: [{ model: User, as: 'creator' }],
    });
  }

  async findByCreator(userId: string): Promise<Family[]> {
    return Family.findAll({
      where: { createdByUserId: userId, isActive: true },
      include: [{ model: User, as: 'creator' }],
    });
  }

  async update(familyId: string, updates: Partial<Family>): Promise<[number, Family[]]> {
    return Family.update(updates, {
      where: { familyId },
      returning: true,
    });
  }

  async softDelete(familyId: string): Promise<void> {
    await Family.update({ isActive: false }, { where: { familyId } });
  }
}
