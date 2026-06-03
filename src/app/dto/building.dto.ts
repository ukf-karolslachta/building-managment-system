import { NicknameDto } from './nickname.dto';

export interface BuildingDto {
  id: string;
  name: string;
  address: string;
  description: string;
  nicknames: NicknameDto[];
}
