import { Member } from '../models/Member';
import { Family } from '../models/Family';
import { User } from '../models/User';

export class MemberRepository {
  async create(
    familyId: string,
    firstName: string,
    lastName?: string,
    displayName?: string,
  ): Promise<Member> {
    return Member.create({
      familyId,
      firstName,
      lastName,
      displayName,
    });
  }

  async findById(memberId: string): Promise<Member | null> {
    return Member.findByPk(memberId, {
      include: [
        { model: Family, as: 'family' },
        { model: User, as: 'linkedUser' },
      ],
    });
  }

  async findByFamilyId(familyId: string): Promise<Member[]> {
    return Member.findAll({
      where: { familyId, isActive: true },
      include: [
        { model: Family, as: 'family' },
        { model: User, as: 'linkedUser' },
      ],
      order: [['displayOrder', 'ASC']],
    });
  }

  async findByUserId(userId: string): Promise<Member[]> {
    return Member.findAll({
      where: { linkedUserId: userId, isActive: true },
      include: [
        { model: Family, as: 'family' },
        { model: User, as: 'linkedUser' },
      ],
    });
  }

  async update(memberId: string, updates: Partial<Member>): Promise<[number, Member[]]> {
    return Member.update(updates, {
      where: { memberId },
      returning: true,
    });
  }

  async linkUser(memberId: string, userId: string): Promise<void> {
    await Member.update({ linkedUserId: userId }, { where: { memberId } });
  }

  async softDelete(memberId: string): Promise<void> {
    await Member.update({ isActive: false }, { where: { memberId } });
  }
}
