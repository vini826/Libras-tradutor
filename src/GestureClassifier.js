/**
 * Lógica de classificação de gestos manual, baseada nas coordenadas Y dos pontos-chave.
 * As coordenadas Y são menores quanto mais alto na tela.
 */

// Enum para facilitar a leitura dos índices dos pontos-chave
const FingerJoints = {
  // Polegar
  THUMB_TIP: 4,
  THUMB_IP: 3,
  THUMB_MCP: 2,
  // Indicador
  INDEX_FINGER_TIP: 8,
  INDEX_FINGER_PIP: 6,
  // Médio
  MIDDLE_FINGER_TIP: 12,
  MIDDLE_FINGER_PIP: 10,
  // Anelar
  RING_FINGER_TIP: 16,
  RING_FINGER_PIP: 14,
  // Mínimo
  PINKY_TIP: 20,
  PINKY_PIP: 18,
};

export function classifyGesture(keypoints) {
  if (!keypoints) {
    return '';
  }

  // Checa por Polegar para Cima (Ok)
  const isThumbsUp = () => {
    const thumbTip = keypoints[FingerJoints.THUMB_TIP];
    const indexPip = keypoints[FingerJoints.INDEX_FINGER_PIP];
    const indexTip = keypoints[FingerJoints.INDEX_FINGER_TIP];

    // Polegar está para cima se sua ponta estiver acima da junta do indicador
    if (thumbTip.y < indexPip.y) {
      // E os outros dedos estão dobrados (ponta abaixo da junta)
      if (
        keypoints[FingerJoints.INDEX_FINGER_TIP].y > keypoints[FingerJoints.INDEX_FINGER_PIP].y &&
        keypoints[FingerJoints.MIDDLE_FINGER_TIP].y > keypoints[FingerJoints.MIDDLE_FINGER_PIP].y &&
        keypoints[FingerJoints.RING_FINGER_TIP].y > keypoints[FingerJoints.RING_FINGER_PIP].y &&
        keypoints[FingerJoints.PINKY_TIP].y > keypoints[FingerJoints.PINKY_PIP].y
      ) {
        return true;
      }
    }
    return false;
  };

  // Checa por Sinal de Paz
  const isPeaceSign = () => {
    // Dedos indicador e médio estão esticados (ponta acima da junta)
    if (
      keypoints[FingerJoints.INDEX_FINGER_TIP].y < keypoints[FingerJoints.INDEX_FINGER_PIP].y &&
      keypoints[FingerJoints.MIDDLE_FINGER_TIP].y < keypoints[FingerJoints.MIDDLE_FINGER_PIP].y
    ) {
      // E os outros dedos estão dobrados (ponta abaixo da junta)
      if (
        keypoints[FingerJoints.RING_FINGER_TIP].y > keypoints[FingerJoints.RING_FINGER_PIP].y &&
        keypoints[FingerJoints.PINKY_TIP].y > keypoints[FingerJoints.PINKY_PIP].y
      ) {
        return true;
      }
    }
    return false;
  };

  if (isThumbsUp()) {
    return 'Ok';
  }

  if (isPeaceSign()) {
    return 'Paz';
  }

  // Nenhum gesto detectado
  return '';
}
