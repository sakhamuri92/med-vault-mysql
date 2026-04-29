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

export class Family extends Model<InferAttributes<Family>, InferCreationAttributes<Family>> {
  declare familyId: CreationOptional<string>;
  declare familyName: string;
  declare createdByUserId: string;
  declare isActive: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Family.init(
  {
    familyId: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: () => uuidv4(),
    },
    familyName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    createdByUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: User,
        key: 'userId',
      },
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
    tableName: 'family',
    timestamps: true,
  },
);

Family.belongsTo(User, { foreignKey: 'createdByUserId', as: 'creator' });
