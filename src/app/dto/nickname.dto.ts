export type NicknameTargetType = 'building' | 'room';

export interface NicknameDto {
  id: string;
  name: string;
  info: string;
  createdAt: string;
  updatedAt: string;
  targetType: NicknameTargetType;
}
