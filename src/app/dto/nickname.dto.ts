export type NicknameTargetType = 'building' | 'room';

export interface NicknameDto {
  id: string;
  buildingName: string;
  name: string;
  info: string;
  createdAt: string;
  updatedAt: string;
  targetType: NicknameTargetType;
}

export interface NicknameCreateDto {
  buildingName: string;
  name: string;
  info: string;
}
