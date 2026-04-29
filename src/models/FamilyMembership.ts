import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';
import { User } from './User';
import { Family } from './Family';

export enum MembershipRole {
  ADMIN = 'admin',
  VIEWER = 'viewer',
}

export class FamilyMembership extends Model<
  InferAttributes<FamilyMembership>,
  InferCreationAttributes<FamilyMembership>
> {
  declare membershipId: CreationOptional<string>;
  declare userId: string;
  declare familyId: string;
  declare role: MembershipRole;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

FamilyMembership.init(
  {
    membershipId: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: () => uuidv4(),
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: User,
        key: 'userId',
      },
    },
    familyId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: Family,
        key: 'familyId',
      },
    },
    role: {
      type: DataTypes.ENUM(...Object.values(MembershipRole)),
      defaultValue: MembershipRole.ADMIN,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'family_membership',
    timestamps: true,
    indexes: [
      {
        fields: ['userId', 'familyId'],
        unique: true,
      },
    ],
  },
);

FamilyMembership.belongsTo(User, { foreignKey: 'userId', as: 'user' });
FamilyMembership.belongsTo(Family, { foreignKey: 'familyId', as: 'family' });
