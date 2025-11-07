import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'user' })
export class Auth {
  @PrimaryGeneratedColumn('uuid', { name: 'user_id' })
  userId: number;

  @Column({ name: 'username', length: 100, unique: true })
  username: string;

  @Column({ name: 'password', length: 100 })
  password: string;

  @Column({ default: true })
  isActive: boolean;
}
