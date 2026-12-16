/**
 * Real-time facial orientation & expression detector using MediaPipe Face Landmarker.
 * Assets are served locally from /mediapipe/ so detection runs offline-capable at ~30fps.
 */

let landmarkerPromise = null;

export async function getFaceLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision');
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/face_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          outputFaceBlendshapes: true,
          numFaces: 1,
        });
      } catch {
        // Fallback to CPU delegate if WebGL/GPU delegate is unavailable
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/face_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          outputFaceBlendshapes: true,
          numFaces: 1,
        });
      }
    })().catch((err) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  return landmarkerPromise;
}

function getBlendshapeMap(categories = []) {
  const map = {};
  for (let i = 0; i < categories.length; i++) {
    map[categories[i].categoryName] = categories[i].score;
  }
  return map;
}

export function evaluateExpressionFrame(landmarker, video, timestampMs, stepId) {
  if (!landmarker || !video || video.readyState < 2) {
    return { faceFound: false, status: 'no_face', hintText: 'Coloca tu rostro frente a la cámara' };
  }

  const res = landmarker.detectForVideo(video, timestampMs);
  const lm = res?.faceLandmarks?.[0];
  const blendCats = res?.faceBlendshapes?.[0]?.categories;

  if (!lm || !blendCats) {
    return {
      faceFound: false,
      status: 'no_face',
      hintText: 'No detectamos tu rostro — acércate y busca buena luz',
    };
  }

  // 1. Check face centering & head orientation (accounting for CSS scale-x-[-1] mirror)
  const nose = lm[1];
  const leftCheek = lm[234];
  const rightCheek = lm[454];
  const forehead = lm[10];
  const chin = lm[152];
  const midEyeY = (lm[33].y + lm[263].y) * 0.5;

  // Frame centering (mirrored horizontally)
  if (nose.x < 0.28) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'left',
      hintText: 'Centra tu rostro moviéndote ligeramente a la izquierda',
    };
  }
  if (nose.x > 0.72) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'right',
      hintText: 'Centra tu rostro moviéndote ligeramente a la derecha',
    };
  }
  if (nose.y < 0.26) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'down',
      hintText: 'Baja ligeramente la cámara o tu rostro para centrarlo',
    };
  }
  if (nose.y > 0.74) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'up',
      hintText: 'Sube ligeramente tu rostro al centro del óvalo',
    };
  }

  // Head yaw (left/right rotation)
  const dLeft = Math.max(0.001, nose.x - leftCheek.x);
  const dRight = Math.max(0.001, rightCheek.x - nose.x);
  const yawRatio = (dLeft - dRight) / (dLeft + dRight);
  if (yawRatio > 0.36) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'right',
      hintText: 'Gira tu rostro un poco hacia la derecha para mirar al frente',
    };
  }
  if (yawRatio < -0.36) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'left',
      hintText: 'Gira tu rostro un poco hacia la izquierda para mirar al frente',
    };
  }

  // Head pitch (up/down tilt)
  const faceHeight = Math.max(0.05, chin.y - forehead.y);
  const pitchRatio = (nose.y - midEyeY) / faceHeight;
  if (pitchRatio < 0.06) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'down',
      hintText: 'Baja ligeramente el mentón mirando al frente',
    };
  }
  if (pitchRatio > 0.38) {
    return {
      faceFound: true,
      status: 'turn',
      direction: 'up',
      hintText: 'Levanta un poco la mirada hacia la cámara',
    };
  }

  // 2. Evaluate real-time facial blendshapes for the requested expression
  const b = getBlendshapeMap(blendCats);
  const browUp = Math.max(b.browInnerUp || 0, ((b.browOuterUpLeft || 0) + (b.browOuterUpRight || 0)) * 0.5);
  const browDown = ((b.browDownLeft || 0) + (b.browDownRight || 0)) * 0.5;
  const smile = ((b.mouthSmileLeft || 0) + (b.mouthSmileRight || 0)) * 0.5;
  const jawOpen = b.jawOpen || 0;

  const metrics = { browUp, browDown, smile, jawOpen };

  if (stepId === 'neutro') {
    if (smile > 0.28 || browUp > 0.34 || browDown > 0.26 || jawOpen > 0.22) {
      return {
        faceFound: true,
        status: 'wrong_pose',
        hintText: 'Relaja el rostro por completo (sin sonreír ni fruncir)',
        metrics,
      };
    }
    return {
      faceFound: true,
      status: 'valid',
      hintText: 'Rostro relajado detectado — mantente quieto…',
      metrics,
    };
  }

  if (stepId === 'sorpresa') {
    if (smile > 0.38) {
      return {
        faceFound: true,
        status: 'wrong_pose',
        hintText: 'Ese gesto es sonrisa — eleva tus cejas como sorpresa',
        metrics,
      };
    }
    if (browDown > 0.26) {
      return {
        faceFound: true,
        status: 'wrong_pose',
        hintText: 'Estás frunciendo el ceño — sube tus cejas hacia arriba',
        metrics,
      };
    }
    if (browUp >= 0.30) {
      return {
        faceFound: true,
        status: 'valid',
        hintText: '¡Perfecto! Mantén las cejas elevadas…',
        metrics,
      };
    }
    return {
      faceFound: true,
      status: 'prompt',
      direction: 'up',
      hintText: 'Eleva tus cejas lo más arriba posible',
      metrics,
    };
  }

  if (stepId === 'enojo') {
    if (smile > 0.34) {
      return {
        faceFound: true,
        status: 'wrong_pose',
        hintText: 'No sonrías — junta y baja las cejas como enojado(a)',
        metrics,
      };
    }
    if (browUp > 0.38) {
      return {
        faceFound: true,
        status: 'wrong_pose',
        hintText: 'Estás subiendo las cejas — frunce el ceño hacia el centro',
        metrics,
      };
    }
    if (browDown >= 0.16) {
      return {
        faceFound: true,
        status: 'valid',
        hintText: '¡Excelente! Mantén el ceño fruncido…',
        metrics,
      };
    }
    return {
      faceFound: true,
      status: 'prompt',
      direction: 'down',
      hintText: 'Junta y baja las cejas como si estuvieras molesto(a)',
      metrics,
    };
  }

  if (stepId === 'sonrisa') {
    if (browDown > 0.26) {
      return {
        faceFound: true,
        status: 'wrong_pose',
        hintText: 'Relaja el ceño y regala una sonrisa amplia',
        metrics,
      };
    }
    if (smile >= 0.34) {
      return {
        faceFound: true,
        status: 'valid',
        hintText: '¡Genial! Mantén esa sonrisa…',
        metrics,
      };
    }
    return {
      faceFound: true,
      status: 'prompt',
      hintText: 'Sonríe amplio mostrando tu expresión natural',
      metrics,
    };
  }

  return { faceFound: true, status: 'valid', hintText: 'Mantén tu expresión…', metrics };
}
