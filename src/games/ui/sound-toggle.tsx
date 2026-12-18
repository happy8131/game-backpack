import { setFeedbackSetting, useFeedbackSettings } from '@/feedback';
import { useI18n } from '@/i18n';

import { TopBarButton } from './top-bar-button';

// 위 막대 소리 버튼: 배경음·효과음을 한 번에 끄고 켠다 (설정에 저장, 설정 화면의 두 스위치와 같은 값).
// 둘 중 하나라도 켜져 있으면 켜진 것으로 보고, 누르면 둘 다 끈다
export function SoundToggle() {
  const { t } = useI18n();
  const settings = useFeedbackSettings();
  const on = settings.music || settings.soundEffects;
  const toggle = () => {
    setFeedbackSetting('music', !on);
    setFeedbackSetting('soundEffects', !on);
  };
  return <TopBarButton icon={on ? '🔊' : '🔇'} label={t(on ? 'game.soundOff' : 'game.soundOn')} onPress={toggle} />;
}
