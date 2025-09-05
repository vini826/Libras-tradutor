import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
import * as handPoseDetection from '@tensorflow-models/hand-pose-detection';
import { classifyGesture } from './GestureClassifier.js';

// Função para desenhar os pontos e linhas da mão
const drawHand = (hand, ctx) => {
  const keypoints = hand.keypoints;

  // Desenha os pontos
  for (let i = 0; i < keypoints.length; i++) {
    const keypoint = keypoints[i];
    ctx.beginPath();
    ctx.arc(keypoint.x, keypoint.y, 5, 0, 2 * Math.PI);
    ctx.fillStyle = 'gold';
    ctx.fill();
  }

  // Define as conexões dos dedos
  const fingerJoints = {
    thumb: [0, 1, 2, 3, 4],
    indexFinger: [0, 5, 6, 7, 8],
    middleFinger: [0, 9, 10, 11, 12],
    ringFinger: [0, 13, 14, 15, 16],
    pinky: [0, 17, 18, 19, 20],
  };

  // Desenha as linhas
  for (const finger in fingerJoints) {
    const joints = fingerJoints[finger];
    for (let i = 0; i < joints.length - 1; i++) {
      const p1 = keypoints[joints[i]];
      const p2 = keypoints[joints[i + 1]];
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
};


function App() {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [model, setModel] = useState(null);
  const [detectedGesture, setDetectedGesture] = useState('');
  const [lastSpokenGesture, setLastSpokenGesture] = useState('');

  // Lista de gestos para a UI
  const gesturesList = [
    { name: 'Ok', emoji: '👍' },
    { name: 'Paz', emoji: '✌️' },
  ];

  // Carrega o modelo de detecção de mãos
  useEffect(() => {
    const loadModel = async () => {
      const detectorConfig = {
        runtime: 'mediapipe',
        solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/hands',
        modelType: 'lite',
      };
      const handModel = await handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        detectorConfig
      );
      setModel(handModel);
      console.log('Modelo de detecção de mãos carregado via CDN.');
    };
    loadModel();
  }, []);

  // Loop de detecção
  useEffect(() => {
    if (model && webcamRef.current) {
      const detectionInterval = setInterval(async () => {
        if (
          webcamRef.current &&
          webcamRef.current.video.readyState === 4
        ) {
          const video = webcamRef.current.video;
          const { videoWidth, videoHeight } = video;

          webcamRef.current.video.width = videoWidth;
          webcamRef.current.video.height = videoHeight;

          canvasRef.current.width = videoWidth;
          canvasRef.current.height = videoHeight;

          const hands = await model.estimateHands(video);
          
          const ctx = canvasRef.current.getContext('2d');
          
          ctx.save();
          ctx.scale(-1, 1);
          ctx.translate(-videoWidth, 0);

          ctx.clearRect(0, 0, videoWidth, videoHeight);

          if (hands.length > 0) {
            drawHand(hands[0], ctx);
            const gesture = classifyGesture(hands[0].keypoints);
            // Se um gesto válido for detectado, atualiza o estado.
            // Se for '' (nada), não faz nada, mantendo o último gesto na tela.
            if (gesture) {
              setDetectedGesture(gesture);
            }
          } else {
            // Se nenhuma mão for detectada, limpa o gesto.
            setDetectedGesture('');
          }

          ctx.restore();
        }
      }, 100); // Roda a cada 100ms

      return () => clearInterval(detectionInterval);
    }
  }, [model]);

  // Efeito para falar o gesto detectado
  useEffect(() => {
    // Se um gesto é detectado E é diferente do último que falamos
    if (detectedGesture && detectedGesture !== lastSpokenGesture) {
      const utterance = new SpeechSynthesisUtterance(detectedGesture);
      utterance.lang = 'pt-BR';
      window.speechSynthesis.speak(utterance);
      // Marca que já falamos este gesto
      setLastSpokenGesture(detectedGesture);
    } 
    // Se nenhum gesto está na tela, reseta o último gesto falado
    // Isso permite que o mesmo gesto seja falado de novo na próxima vez que aparecer
    else if (!detectedGesture) {
      setLastSpokenGesture('');
    }
  }, [detectedGesture, lastSpokenGesture]);


  return (
    <div className="App container-fluid min-vh-100 d-flex flex-column bg-dark text-white">
      <header className="text-center p-3">
        <h1>Tradutor de Gestos para Som</h1>
        <p>Mostre um dos gestos abaixo para a webcam.</p>
      </header>
      
      <main className="flex-grow-1 d-flex flex-column flex-md-row justify-content-center align-items-center p-3 gap-4">
        
        <div className="card bg-secondary text-white" style={{minWidth: '250px'}}>
          <div className="card-header">Gestos Disponíveis</div>
          <ul className="list-group list-group-flush">
            {gesturesList.map(g => (
              <li key={g.name} className="list-group-item bg-secondary text-white d-flex justify-content-between align-items-center">
                {g.name} <span style={{fontSize: '2rem'}}>{g.emoji}</span>
              </li>
            ))}
          </ul>
        </div>

        <div style={{ position: 'relative', border: '3px solid #555', borderRadius: '10px', overflow: 'hidden' }}>
          <Webcam
            ref={webcamRef}
            mirrored={true}
            style={{
              display: 'block',
              maxWidth: '100%',
            }}
          />
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              zIndex: 1,
            }}
          />
        </div>

        <div className="card bg-secondary text-white" style={{minWidth: '250px'}}>
           <div className="card-header">Gesto Detectado</div>
           <div className="card-body text-center">
            <p className="card-text" style={{fontSize: '3rem', height: '60px'}}>
              {detectedGesture ? 
                gesturesList.find(g => g.name === detectedGesture)?.emoji 
                : '...'}
            </p>
            <h5 className="card-title">{detectedGesture || 'Nenhum gesto'}</h5>
           </div>
        </div>

      </main>

      <footer className="text-center p-2 mt-auto" style={{fontSize: '0.8rem'}}>
        <p>Protótipo desenvolvido com Gemini e TensorFlow.js</p>
      </footer>
    </div>
  );
}

export default App;
