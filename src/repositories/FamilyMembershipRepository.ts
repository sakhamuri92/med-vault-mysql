import { FamilyMembership, MembershipRole } from '../models/FamilyMembership';
import { User } from '../models/User';
import { Family } from '../models/Family';

export class FamilyMembershipRepository {
  async create(userId: string, familyId: string, role: MembershipRole): Promise<FamilyMembership> {
    return FamilyMembership.create({ userId, familyId, role });
  }

  async findByUserAndFamily(userId: string, familyId: string): Promise<FamilyMembership | null> {
    return FamilyMembership.findOne({
      where: { userId, familyId },
      include: [
        { model: User, as: 'user' },
        { model: Family, as: 'family' },
      ],
    });
  }

  async findByUserId(userId: string): Promise<FamilyMembership[]> {
    return FamilyMembership.findAll({
      where: { userId },
      include: [
        { model: User, as: 'user' },
        { model: Family, as: 'family' },
      ],
    });
  }

  async findByFamilyId(familyId: string): Promise<FamilyMembership[]> {
    return FamilyMembership.findAll({
      where: { familyId },
      include: [
        { model: User, as: 'user' },
        { model: Family, as: 'family' },
      ],
    });
  }

  async update(
    membershipId: string,
    updates: Partial<FamilyMembership>,
  ): Promise<[number, FamilyMembership[]]> {
    return FamilyMembership.update(updates, {
      where: { membershipId },
      returning: true,
    });
  }

  async delete(membershipId: string): Promise<void> {
    await FamilyMembership.destroy({ where: { membershipId } });
  }
}
