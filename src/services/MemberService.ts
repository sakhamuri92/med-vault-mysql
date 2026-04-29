import { MemberRepository } from '../repositories/MemberRepository';
import { FamilyRepository } from '../repositories/FamilyRepository';
import { Member } from '../models/Member';

export class MemberService {
  private memberRepository: MemberRepository;
  private familyRepository: FamilyRepository;

  constructor() {
    this.memberRepository = new MemberRepository();
    this.familyRepository = new FamilyRepository();
  }

  async addMemberToFamily(
    familyId: string,
    firstName: string,
    lastName?: string,
    displayName?: string,
  ): Promise<Member> {
    const family = await this.familyRepository.findById(familyId);
    if (!family) {
      throw new Error('Family not found');
    }

    if (!firstName || firstName.trim().length === 0) {
      throw new Error('First name cannot be empty');
    }

    return this.memberRepository.create(familyId, firstName, lastName, displayName);
  }

  async getMemberById(memberId: string): Promise<Member | null> {
    return this.memberRepository.findById(memberId);
  }

  async getFamilyMembers(familyId: string): Promise<Member[]> {
    return this.memberRepository.findByFamilyId(familyId);
  }

  async getMembersByUserId(userId: string): Promise<Member[]> {
    return this.memberRepository.findByUserId(userId);
  }

  async updateMember(memberId: string, updates: Partial<Member>): Promise<Member[]> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) {
      throw new Error('Member not found');
    }
    const [, members] = await this.memberRepository.update(memberId, updates);
    return members;
  }

  async linkUserToMember(memberId: string, userId: string): Promise<void> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) {
      throw new Error('Member not found');
    }
    await this.memberRepository.linkUser(memberId, userId);
  }

  async removeMember(memberId: string): Promise<void> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) {
      throw new Error('Member not found');
    }
    await this.memberRepository.softDelete(memberId);
  }
}
