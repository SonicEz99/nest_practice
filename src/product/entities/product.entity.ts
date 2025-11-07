import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'product' })
export class Product {
  @PrimaryGeneratedColumn('uuid', { name: 'product_id' })
  productId: string;

  @Column({ name: 'product_name', length: 100 })
  productName: string;

  @Column({ name: 'product_qty' })
  productQty: number;

  @Column({ name: 'user_id' })
  userId: string;
}
