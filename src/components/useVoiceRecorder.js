import { useEffect, useRef, useState } from 'react';
import { track } from '../lib/extras.js';

const FORMATS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
const pickFormat = () => FORMATS.find(format => MediaRecorder.isTypeSupported?.(format)) || '';

// Records from the microphone. Calls onClip with each finished voice note.
export function useVoiceRecorder(onClip) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef(null);
  const starting = useRef(false);
  const left = useRef(false); // true once the user has left the form
  const deliver = useRef(onClip);
  useEffect(() => { deliver.current = onClip; });

  // Leaving the form stops the microphone. What was recorded so far is still delivered.
  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
      const rec = recorder.current;
      if (rec) track(new Promise(done => { rec.addEventListener('stop', done); rec.stop(); }));
    };
  }, []);

  useEffect(() => {
    if (!recording) return;
    const started = Date.now();
    const timer = setInterval(() => setSeconds((Date.now() - started) / 1000), 500);
    return () => clearInterval(timer);
  }, [recording]);

  async function start() {
    if (starting.current) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      alert('Voice recording is not supported in this browser.');
      return;
    }
    starting.current = true;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      if (!left.current) alert('Microphone unavailable: please allow microphone access. (' + e.message + ')');
      return;
    } finally {
      starting.current = false;
    }
    const closeMicrophone = () => stream.getTracks().forEach(track => track.stop());
    if (left.current) return closeMicrophone();

    const format = pickFormat();
    const chunks = [];
    const started = Date.now();
    const rec = new MediaRecorder(stream, format ? { mimeType: format } : undefined);
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      closeMicrophone();
      recorder.current = null;
      setRecording(false);
      if (!chunks.length) return;
      const blob = new Blob(chunks, { type: rec.mimeType || format || 'audio/webm' });
      deliver.current({
        blob, type: blob.type,
        duration: Math.round((Date.now() - started) / 1000),
        recordedAt: new Date().toISOString(),
      });
    };
    rec.start(1000);
    recorder.current = rec;
    setSeconds(0);
    setRecording(true);
  }

  return { recording, seconds, toggle: () => (recorder.current ? recorder.current.stop() : start()) };
}
