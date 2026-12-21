import { getAccountName } from '@/api/account';
import { useI18n } from '@/i18n';

// 화면에 보여 줄 내 이름: 계정 이름, 계정이 없으면 "손님" (2026-12-21 사용자 결정)
export function useAccountName(): string {
  const { t } = useI18n();
  return getAccountName() ?? t('account.guest');
}
