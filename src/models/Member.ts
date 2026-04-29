import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';
import { Family } from './Family';
import { User } from './User';

export enum Gender {
  Male = 'M',
  Female = 'F',
  Other = 'O',
}

export enum BloodGroup {
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
}

export class Member extends Model<InferAttributes<Member>, InferCreationAttributes<Member>> {
  declare memberId: CreationOptional<string>;
  declare familyId: string;
  declare linkedUserId: CreationOptional<string | null>;
  declare firstName: string;
  declare lastName: CreationOptional<string | null>;
  declare displayName: CreationOptional<string | null>;
  declare dateOfBirth: CreationOptional<Date | null>;
  declare gender: CreationOptional<Gender | null>;
  declare bloodGroup: CreationOptional<BloodGroup | null>;
  declare relationshipToHead: CreationOptional<string | null>;
  declare profilePictureUrl: CreationOptional<string | null>;
  declare displayOrder: CreationOptional<number>;
  declare isActive: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Member.init(
  {
    memberId: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: () => uuidv4(),
    },
    familyId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: Family,
        key: 'familyId',
      },
    },
    linkedUserId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: User,
        key: 'userId',
      },
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    displayName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    dateOfBirth: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    gender: {
      type: DataTypes.ENUM(...Object.values(Gender)),
      allowNull: true,
    },
    bloodGroup: {
      type: DataTypes.ENUM(...Object.values(BloodGroup)),
      allowNull: true,
    },
    relationshipToHead: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    profilePictureUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    displayOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'member',
    timestamps: true,
    indexes: [{ fields: ['familyId'] }, { fields: ['linkedUserId'] }, { fields: ['isActive'] }],
  },
);

Member.belongsTo(Family, { foreignKey: 'familyId', as: 'family' });
Member.belongsTo(User, { foreignKey: 'linkedUserId', as: 'linkedUser' });
