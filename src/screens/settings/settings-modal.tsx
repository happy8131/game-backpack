import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { GeneralSettings } from './general-settings';
import { LanguageSettings } from './language-settings';
import { SettingsMenu, type SettingsPage } from './settings-menu';
import { SettingsPanel } from './settings-panel';

type SettingsModalProps = {
  visible: boolean;
  onClose: () => void;
};

// 지금 보이는 창: 첫 화면(아이콘 칸) 또는 하위 설정 창
type ModalView = 'menu' | SettingsPage;

// 설정 모달: 화면 위에 창을 띄우고, 하위 설정은 같은 창의 내용을 바꿔서 보여준다
export function SettingsModal({ visible, onClose }: SettingsModalProps) {
  const { t } = useI18n();
  const [view, setView] = useState<ModalView>('menu');

  const close = () => {
    onClose();
    // 다음에 열 때는 첫 화면부터
    setView('menu');
  };
  const backToMenu = () => setView('menu');

  // 안드로이드 뒤로 버튼: 하위 창이면 첫 화면으로, 첫 화면이면 닫기
  const handleRequestClose = () => (view === 'menu' ? close() : backToMenu());

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleRequestClose}>
      <View style={styles.backdrop}>
        {/* 창 바깥 어두운 곳을 누르면 닫는다 */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={t('settings.close')}
        />
        <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
          <View style={styles.panelWrap} pointerEvents="box-none">
            {view === 'menu' && (
              <SettingsPanel title={t('settings.title')} onClose={close}>
                <SettingsMenu onOpen={setView} />
              </SettingsPanel>
            )}
            {view === 'general' && (
              <SettingsPanel title={t('settings.general')} onClose={close} onBack={backToMenu}>
                <GeneralSettings />
              </SettingsPanel>
            )}
            {view === 'language' && (
              <SettingsPanel title={t('settings.language')} onClose={close} onBack={backToMenu}>
                <LanguageSettings onDone={backToMenu} />
              </SettingsPanel>
            )}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const PANEL_MAX_WIDTH = 420;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.three,
  },
  // 창이 화면보다 길어지지 않게 높이를 제한한다 (내용은 창 안에서 스크롤)
  panelWrap: {
    width: '100%',
    maxWidth: PANEL_MAX_WIDTH,
    maxHeight: '85%',
  },
});
