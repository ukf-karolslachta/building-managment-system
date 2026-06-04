import { NicknameDto } from './nickname.dto';

export interface BuildingDto {
  name: string;
  address: string;
  description: string;
  nicknames: NicknameDto[];
}
