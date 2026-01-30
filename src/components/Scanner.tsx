import React, { useRef, useState, useEffect } from 'react';
import { scanLicensePlate } from '../services/ocrService';
import { db, VehicleLog } from '../db/db';

interface ScannerProps {
  onBack: () => void;
  onLogSaved: () => void;
  activeGuard: string;
  activeGate: string;
}

const Scanner: React.FC<ScannerProps> = ({ onBack, onLogSaved, activeGuard, activeGate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{ plateNumber: string; confidence: number; image: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Logic state
  const [logType, setLogType] = useState<'Entry' | 'Exit'>('Entry');

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  // When result changes (plate found), check DB for status
  useEffect(() => {
    if (result?.plateNumber) {
      checkVehicleStatus(result.plateNumber);
    }
  }, [result]);

  const checkVehicleStatus = async (plate: string) => {
    try {
      const lastLog = await db.vehicleLogs.where('plateNumber').equals(plate).last();
      // If last log was Entry, user is Inside -> Next action Exit
      if (lastLog && lastLog.status === 'Entry') {
        setLogType('Exit');
      } else {
        setLogType('Entry');
      }
    } catch (e) {
      console.error("DB Error", e);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
      setError("Camera access is required for scanning.");
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
  };

  const captureAndScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setScanning(true);
    setError(null);

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Data = canvas.toDataURL('image/jpeg').split(',')[1];
    const imagePreview = canvas.toDataURL('image/jpeg');

    const ocrResult = await scanLicensePlate(base64Data);
    setScanning(false);

    if (ocrResult.plateNumber && ocrResult.plateNumber.length > 2) {
      setResult({
        ...ocrResult,
        image: imagePreview
      });
    } else {
      setError("No valid plate detected. Try closer or better light.");
    }
  };

  const saveLog = async () => {
    if (!result) return;
    try {
      const newLog: VehicleLog = {
        plateNumber: result.plateNumber,
        status: logType,
        timestamp: new Date().toISOString(),
        imageUrl: result.image,
        guardName: activeGuard,
        gateName: activeGate
      };

      await db.vehicleLogs.add(newLog);

      onLogSaved(); // Notify parent
      onBack();
    } catch (e) {
      console.error("Save Error", e);
      setError("Failed to save log.");
    }
  };

  return (
    <div className="flex-1 bg-black flex flex-col relative overflow-hidden h-full">
      {/* Top Bar */}
      <header className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-background-dark/40 backdrop-blur-md">
        <button onClick={onBack} className="p-2 text-white">
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-safety-orange/20 text-safety-orange border border-safety-orange/30">
          <span className="material-symbols-outlined text-[14px]">cloud_off</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Local Mode</span>
        </div>
      </header>

      {/* Video Stream */}
      <div className="flex-1 relative bg-slate-900 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Overlay Grid */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6">
          {!result && (
            <div className="mb-4">
              <h4 className="text-[#90adcb] text-xs font-bold leading-normal tracking-wide bg-background-dark/60 inline-block px-4 py-1.5 rounded-full backdrop-blur-sm">
                ALIGN LICENSE PLATE
              </h4>
            </div>
          )}

          <div className="relative w-full aspect-[16/9] max-w-sm rounded-xl border-2 border-primary/50 bg-primary/5 flex items-center justify-center">
            {/* Corners */}
            <div className="absolute top-0 left-0 size-5 border-t-4 border-l-4 border-primary rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 size-5 border-t-4 border-r-4 border-primary rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 size-5 border-b-4 border-l-4 border-primary rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 size-5 border-b-4 border-r-4 border-primary rounded-br-lg"></div>

            {/* Scanning Line */}
            {scanning && <div className="absolute inset-x-4 top-0 h-1 bg-primary/60 shadow-[0_0_15px_#0d7ff2] scan-line"></div>}

            {!scanning && !result && (
              <p className="text-primary/40 font-mono font-bold text-lg tracking-[0.2em] animate-pulse">
                READY
              </p>
            )}
          </div>

          {error && (
            <div className="mt-4 px-4 py-2 bg-red-500/80 rounded-lg text-white text-sm font-medium">
              {error}
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Bottom Controls */}
      {!result && (
        <div className="shrink-0 bg-background-dark/90 backdrop-blur-xl border-t border-white/5 pb-10 pt-6 px-6 relative z-50">
          <div className="flex items-center justify-center">
            <button
              onClick={captureAndScan}
              disabled={scanning}
              className={`relative flex items-center justify-center rounded-full size-20 text-white shadow-xl border-4 border-white/20 active:scale-95 transition-all ${scanning ? 'bg-gray-600' : 'bg-primary'}`}
            >
              {scanning ? (
                <span className="material-symbols-outlined text-4xl animate-spin">sync</span>
              ) : (
                <span className="material-symbols-outlined text-4xl material-symbols-filled">photo_camera</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Result Modal */}
      {result && (
        <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-end p-0">
          <div className="w-full bg-background-dark rounded-t-3xl border-t border-white/10 overflow-hidden shadow-2xl animate-[slide-up_0.3s_ease-out]">
            <div className="p-6 flex flex-col gap-6">

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#90adcb] uppercase tracking-widest">Confirm Logic</span>
                <button onClick={() => setResult(null)} className="text-gray-400">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="flex gap-4 items-start">
                <img src={result.image} className="w-24 h-16 rounded-lg object-cover border border-white/10" />
                <div className="flex-1">
                  <input
                    type="text"
                    value={result.plateNumber}
                    onChange={(e) => setResult({ ...result, plateNumber: e.target.value.toUpperCase() })}
                    className="w-full bg-transparent text-white text-4xl font-black leading-none uppercase font-mono border-b border-white/20 focus:border-primary outline-none pb-2"
                  />
                  <p className="text-xs text-gray-500 mt-2">Tap text to edit</p>
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex bg-white/5 p-1 rounded-xl">
                <button
                  onClick={() => setLogType('Entry')}
                  className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${logType === 'Entry' ? 'bg-vibrant-teal text-white shadow-lg' : 'text-gray-400'}`}
                >
                  ENTRY IN
                </button>
                <button
                  onClick={() => setLogType('Exit')}
                  className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${logType === 'Exit' ? 'bg-safety-orange text-white shadow-lg' : 'text-gray-400'}`}
                >
                  EXIT OUT
                </button>
              </div>

              <button
                onClick={saveLog}
                className="w-full py-4 rounded-xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 active:scale-95 transition-transform flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">save</span>
                Confirm Log
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scanner;
