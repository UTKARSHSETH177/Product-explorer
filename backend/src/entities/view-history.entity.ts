import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('view_history')
@Index(['session_id'])
@Index(['user_id'])
@Index(['created_at'])
export class ViewHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  user_id: string;

  @Column({ type: 'varchar', length: 255 })
  session_id: string;

  @Column({ type: 'jsonb' })
  path_json: Record<string, any>;

  @Column({ type: 'varchar', length: 500, nullable: true })
  path_name: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

