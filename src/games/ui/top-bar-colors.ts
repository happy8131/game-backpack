// 게임 화면 위 막대 색: 어떤 게임 배경 위에서도 보이게 어두운 반투명 바탕에 흰 글자
export const TopBarColors = {
  text: '#ffffff',
  textSecondary: 'rgba(255, 255, 255, 0.75)',
  button: 'rgba(12, 14, 28, 0.7)',
  exit: '#6c4cf5',
  // 위 막대·스테이지 탭 뒤에 까는 바탕, 화면 여백 색
  backdrop: '#0b0d18',
  panel: 'rgba(12, 14, 28, 0.88)',
} as const;

// 위 막대 높이 (기기 노치 여백은 따로 더한다)
export const GAME_TOP_BAR_HEIGHT = 52;
