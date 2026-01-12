import { IsOptional, IsString, IsUUID } from 'class-validator';

export class ProductFilterDto {
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  author?: string;
}

