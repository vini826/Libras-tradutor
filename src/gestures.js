import { Finger, FingerCurl, GestureDescription } from 'fingerpose';

// VERSÃO SUPER SIMPLES

// Gesto de Paz (✌️)
const peaceGesture = new GestureDescription('Paz');
// Apenas checa se os dedos indicador e médio estão esticados.
// Ignora os outros dedos e a direção.
peaceGesture.addCurl(Finger.INDEX, FingerCurl.NO_CURL, 1.0);
peaceGesture.addCurl(Finger.MIDDLE, FingerCurl.NO_CURL, 1.0);

// Gesto de Ok/Polegar para cima (👍)
const thumbsUpGesture = new GestureDescription('Ok');
// Apenas checa se o polegar está esticado e os outros dedos dobrados.
// Ignora a direção.
thumbsUpGesture.addCurl(Finger.THUMB, FingerCurl.NO_CURL, 1.0);
thumbsUpGesture.addCurl(Finger.INDEX, FingerCurl.FULL_CURL, 1.0);
thumbsUpGesture.addCurl(Finger.MIDDLE, FingerCurl.FULL_CURL, 1.0);
thumbsUpGesture.addCurl(Finger.RING, FingerCurl.FULL_CURL, 1.0);
thumbsUpGesture.addCurl(Finger.PINKY, FingerCurl.FULL_CURL, 1.0);


// Exporta os gestos para serem usados na UI e na detecção
export const gestures = [
    { name: 'Ok', emoji: '👍' },
    { name: 'Paz', emoji: '✌️' },
];

export const knownGestures = [
    peaceGesture,
    thumbsUpGesture,
];
