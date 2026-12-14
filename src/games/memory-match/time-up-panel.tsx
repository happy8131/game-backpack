import { useI18n } from '@/i18n';

import { FailPanel } from '../ui/fail-panel';

// 시간 초과: 실패 안내와 다시 하기 (다음 스테이지는 열리지 않음)
export function TimeUpPanel({ onRestart }: { onRestart: () => void }) {
  const { t } = useI18n();
  return <FailPanel icon="⏰" title={t('memoryMatch.timeUp')} hint={t('memoryMatch.timeUpHint')} onRetry={onRestart} />;
}
