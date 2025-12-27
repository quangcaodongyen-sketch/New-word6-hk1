
import React, { useState, useRef, useEffect } from 'react';
import { Question } from './types';
import { VOCAB_POOL } from './constants';
import { beautifyPortrait, generateQuestionImage } from './services/geminiService';

// Removed conflicting window.aistudio declaration. 
// The environment provides this global under the AIStudio type.

const SHUFFLE = <T,>(arr: T[], count: number): T[] => {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, count);
};

const SOUNDS = {
  correct: "https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3",
  wrong: "https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3",
  final: "https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3"
};

const PRAISE_MESSAGES = ["Tuyệt vời! 🏆", "Em thông minh quá! 🧠", "Chính xác rồi! 🌟", "Làm tốt lắm em! 👍"];
const ENCOURAGE_MESSAGES = ["Cố gắng câu sau nhé! 💪", "Gần đúng rồi em! ✨", "Đừng nản chí nhé! 🌈"];

const App: React.FC = () => {
  const [phase, setPhase] = useState<'REG' | 'PHOTO' | 'QUIZ' | 'CERT'>('REG');
  const [userName, setUserName] = useState('');
  const [userClass, setUserClass] = useState('');
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [processedPhoto, setProcessedPhoto] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasKey, setHasKey] = useState<boolean>(true);
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'NONE' | 'CORRECT' | 'WRONG'>('NONE');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState(1200); 

  const [qImage, setQImage] = useState<string | null>(null);
  const [isImgLoading, setIsImgLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  // Use useEffect to check for API key on mount
  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore - aistudio is injected by the environment
      if (window.aistudio) {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeySettings = async () => {
    // @ts-ignore
    if (window.aistudio) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      // Assume the key selection was successful to mitigate race conditions
      setHasKey(true);
    } else {
      alert("Tính năng này chỉ hoạt động trong môi trường AI Studio.");
    }
  };

  useEffect(() => {
    if (phase === 'QUIZ' && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setPhase('CERT');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  useEffect(() => {
    if (phase === 'QUIZ' && questions[currentIdx]) {
      loadQuestionImage();
    }
  }, [currentIdx, phase]);

  const loadQuestionImage = async () => {
    setQImage(null);
    setIsImgLoading(true);
    const q = questions[currentIdx];
    const prompt = q.emoji ? q.question + " " + q.options[q.correctAnswer] : q.question;
    try {
      const img = await generateQuestionImage(prompt);
      setQImage(img);
    } catch (e) {}
    setIsImgLoading(false);
  };

  const startQuiz = () => {
    setQuestions(SHUFFLE(VOCAB_POOL, 20)); 
    setTimeLeft(1200);
    setPhase('QUIZ');
    setCurrentIdx(0);
    setScore(0);
    setFeedback('NONE');
  };

  const handleAnswer = (idx: number) => {
    if (feedback !== 'NONE') return;
    const isCorrect = idx === questions[currentIdx].correctAnswer;
    if (isCorrect) {
      setScore(s => s + 1);
      setFeedback('CORRECT');
      setFeedbackMsg(PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)]);
      if (audioRef.current) { audioRef.current.src = SOUNDS.correct; audioRef.current.play().catch(() => {}); }
      // @ts-ignore
      if (window.confetti) window.confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } else {
      setFeedback('WRONG');
      setFeedbackMsg(ENCOURAGE_MESSAGES[Math.floor(Math.random() * ENCOURAGE_MESSAGES.length)]);
      if (audioRef.current) { audioRef.current.src = SOUNDS.wrong; audioRef.current.play().catch(() => {}); }
    }
    setTimeout(() => {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(i => i + 1);
        setFeedback('NONE');
      } else {
        setPhase('CERT');
        if (audioRef.current) { audioRef.current.src = SOUNDS.final; audioRef.current.play().catch(() => {}); }
      }
    }, 2500);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setUserPhoto(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleBeautify = async () => {
    if (!userPhoto) return;
    setIsProcessing(true);
    try {
      const result = await beautifyPortrait(userPhoto);
      setProcessedPhoto(result);
    } catch (error: any) {
      // If error occurs, check if it's due to an invalid/missing API key
      if (error.message?.includes("Requested entity was not found")) {
        setHasKey(false);
      }
    }
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center font-sans selection:bg-indigo-100 overflow-x-hidden pt-20">
      {/* Header Bar */}
      <header className="fixed top-0 left-0 right-0 h-20 bg-white/90 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-4 md:px-12 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl">📗</div>
          <span className="font-black text-slate-800 text-lg md:text-xl hidden sm:inline tracking-tight uppercase">Siêu nhớ Từ vựng</span>
        </div>
        <div className="flex items-center gap-4 text-right">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-red-600 uppercase tracking-widest leading-none">Lấy API key để sử dụng app</span>
            <a href="https://tinyurl.com/hdsdpmTHT" target="_blank" className="text-[10px] font-bold text-indigo-500 hover:underline">Click xem hướng dẫn tại đây</a>
          </div>
          <button onClick={handleOpenKeySettings} className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-2xl hover:bg-slate-100 transition-all group shadow-sm">
            <span className="text-xl group-hover:rotate-45 transition-transform">⚙️</span>
            <span className="font-bold text-slate-600 text-sm hidden xs:inline">Settings (API Key)</span>
          </button>
        </div>
      </header>

      {/* Mandatory Key Selection Modal */}
      {!hasKey && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95">
          <div className="w-24 h-24 bg-red-50 text-red-500 rounded-[2.5rem] flex items-center justify-center text-5xl mb-8 shadow-inner animate-bounce">🔑</div>
          <h2 className="text-3xl font-black text-slate-800 mb-4 uppercase tracking-tighter">Cần thiết lập API Key</h2>
          <p className="text-slate-500 font-medium max-w-sm mb-10 leading-relaxed">
            Chào em! Để khởi động trí tuệ nhân tạo (tạo hình ảnh & giải thích), em hãy vào <a href="https://aistudio.google.com/api-keys" target="_blank" className="text-indigo-600 underline">Google AI Studio</a> để lấy Key và nhấn nút bên dưới để cài đặt nhé.
          </p>
          <div className="space-y-4 w-full max-w-xs">
            <button onClick={handleOpenKeySettings} className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black text-lg shadow-2xl shadow-indigo-200 active:scale-95 transition-all">Thiết lập ngay 🚀</button>
            <a href="https://tinyurl.com/hdsdpmTHT" target="_blank" className="block text-indigo-500 font-bold hover:underline py-2">Xem hướng dẫn chi tiết cách lấy Key</a>
          </div>
          <p className="mt-20 text-[10px] text-slate-300 font-black uppercase tracking-[0.2em]">Teacher Đinh Văn Thành • Global Success</p>
        </div>
      )}

      <audio ref={audioRef} />

      <main className="w-full flex-1 flex flex-col items-center justify-center p-4">
        {phase === 'REG' && (
          <div className="w-full max-w-md bg-white p-8 rounded-[3rem] shadow-xl border-b-[10px] border-indigo-100 text-center animate-in zoom-in-95">
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg transform rotate-3">
              <span className="text-5xl">📘</span>
            </div>
            <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Siêu nhớ Từ vựng</h2>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-8">Học kỳ 1 • Global Success</p>
            <div className="space-y-4 mb-8">
              <input type="text" placeholder="Họ và tên của em" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-800 outline-none focus:border-indigo-400 transition-all text-center" value={userName} onChange={e => setUserName(e.target.value)} />
              <input type="text" placeholder="Lớp (Ví dụ: 6A1)" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-800 outline-none focus:border-indigo-400 transition-all text-center" value={userClass} onChange={e => setUserClass(e.target.value)} />
            </div>
            <button disabled={!userName || !userClass} onClick={() => setPhase('PHOTO')} className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black shadow-xl disabled:opacity-30 active:scale-95 transition-all uppercase tracking-widest">Bắt đầu ➡️</button>
          </div>
        )}

        {phase === 'PHOTO' && (
          <div className="w-full max-w-sm bg-white p-8 rounded-[3rem] shadow-xl text-center animate-in zoom-in-95">
            <h2 className="text-xl font-black text-slate-800 mb-6 uppercase">Ảnh thẻ AI ✨</h2>
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
            {!userPhoto ? (
              <button onClick={() => fileInputRef.current?.click()} className="w-full py-16 bg-indigo-50 text-indigo-500 rounded-3xl border-4 border-dashed border-indigo-100 flex flex-col items-center gap-4 hover:bg-indigo-100/50 transition-all">
                <span className="text-5xl">📷</span>
                <span className="font-bold text-xs uppercase">Tải ảnh khuôn mặt em</span>
              </button>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-8 border-white aspect-[3/4] w-48 mx-auto bg-slate-50">
                  <img src={processedPhoto || userPhoto} className="w-full h-full object-cover" />
                  {isProcessing && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
                      <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                      <span className="text-[10px] font-black text-indigo-600 uppercase">AI đang xử lý...</span>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => fileInputRef.current?.click()} className="p-3 bg-slate-100 text-slate-500 rounded-xl font-bold text-xs">Đổi ảnh</button>
                  <button onClick={handleBeautify} disabled={isProcessing} className="p-3 bg-indigo-100 text-indigo-700 rounded-xl font-bold text-xs">Làm đẹp AI ✨</button>
                </div>
                <button onClick={startQuiz} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg active:scale-95 transition-all">VÀO PHÒNG THI 🚀</button>
              </div>
            )}
          </div>
        )}

        {phase === 'QUIZ' && (
          <div className="w-full max-w-2xl animate-in slide-in-from-bottom-5 duration-500">
            <div className="flex justify-between items-center mb-4 px-4">
              <div className="bg-white px-5 py-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
                <span className="text-xl">⏰</span>
                <span className="font-black text-slate-700">{Math.floor(timeLeft/60)}:{(timeLeft%60).toString().padStart(2,'0')}</span>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{questions[currentIdx]?.unit}</p>
                <p className="text-lg font-black text-slate-800">Câu {currentIdx + 1}/20</p>
              </div>
            </div>
            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border-b-[15px] border-slate-100">
              <div className="h-2 bg-slate-100 w-full"><div className="h-full bg-indigo-500 transition-all duration-700" style={{width: `${((currentIdx+1)/questions.length)*100}%`}} /></div>
              <div className="p-8 md:p-12">
                <div className="mb-10 text-center">
                  {isImgLoading ? (
                    <div className="w-48 h-48 bg-slate-50 rounded-3xl mx-auto mb-6 flex flex-col items-center justify-center animate-pulse border-2 border-dashed border-indigo-50"><div className="w-8 h-8 border-4 border-indigo-300 border-t-transparent rounded-full animate-spin"></div></div>
                  ) : qImage ? (
                    <img src={qImage} className="w-48 h-48 object-cover rounded-3xl mx-auto mb-6 shadow-xl border-4 border-white animate-in zoom-in-90" />
                  ) : <div className="text-8xl mb-6 animate-bounce-slow drop-shadow-sm select-none">{questions[currentIdx]?.emoji}</div>}
                  <h3 className="text-xl md:text-3xl font-black text-slate-800 leading-tight">{questions[currentIdx]?.question}</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {questions[currentIdx]?.options.map((opt, i) => {
                    const isCorrect = i === questions[currentIdx].correctAnswer;
                    let style = "w-full p-5 text-left rounded-2xl border-4 font-bold flex items-center gap-4 transition-all active:scale-95 ";
                    if (feedback === 'NONE') style += "bg-slate-50 border-slate-100 text-slate-700 hover:border-indigo-200 hover:bg-white";
                    else if (isCorrect) style += "border-emerald-500 bg-emerald-50 text-emerald-900 animate-correct shadow-lg";
                    else style += "border-slate-50 bg-white opacity-40 grayscale blur-[0.5px]";
                    return (
                      <button key={i} onClick={() => handleAnswer(i)} disabled={feedback !== 'NONE'} className={style}>
                        <span className={`w-10 h-10 min-w-[2.5rem] rounded-xl flex items-center justify-center text-sm font-black text-white ${feedback === 'NONE' ? 'bg-indigo-400' : isCorrect ? 'bg-emerald-500' : 'bg-slate-300'}`}>{String.fromCharCode(65+i)}</span>
                        <span className="text-sm md:text-base">{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {feedback !== 'NONE' && (
                  <div className={`mt-8 p-6 rounded-3xl animate-in zoom-in-95 border-2 ${feedback === 'CORRECT' ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{feedback === 'CORRECT' ? '🎉' : '💡'}</span>
                      <p className="font-black text-lg text-slate-800">{feedbackMsg}</p>
                    </div>
                    <p className="text-sm font-medium text-slate-500 italic ml-11">"{questions[currentIdx]?.explanation}"</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === 'CERT' && (
          <div className="w-full max-md flex flex-col items-center text-center animate-in fade-in py-10">
            <div className="inline-block px-8 py-3 bg-yellow-400 text-white rounded-full font-black text-lg shadow-xl animate-bounce mb-6 uppercase">HOÀN THÀNH! 🏆</div>
            <h2 className="text-4xl font-black text-slate-800 mb-2 tracking-tighter">XUẤT SẮC!</h2>
            <div className="w-full bg-white rounded-[3rem] p-10 shadow-2xl border-t-8 border-indigo-600 mb-10 relative overflow-hidden">
              <h1 className="text-3xl font-black text-slate-900 cert-font mb-8">BẢNG VÀNG</h1>
              <div className="flex items-center gap-6 text-left mb-8">
                <img src={processedPhoto || userPhoto || ""} className="w-24 aspect-[3/4] object-cover rounded-2xl shadow-lg border-2 border-white" />
                <div>
                  <h2 className="text-2xl font-black text-rose-600 uppercase leading-none mb-1">{userName}</h2>
                  <p className="font-bold text-slate-400 text-sm">Lớp: {userClass}</p>
                </div>
              </div>
              <div className="bg-indigo-50 py-6 rounded-3xl flex flex-col items-center border-2 border-indigo-100">
                <p className="text-7xl font-black text-indigo-600 leading-none">{score * 5}</p>
                <p className="text-[10px] font-black text-indigo-300 uppercase mt-2 tracking-widest">ĐIỂM SỐ TIẾNG ANH 6</p>
              </div>
            </div>
            <div className="w-full space-y-3 px-4">
              <button onClick={startQuiz} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg">LUYỆN TẬP LẠI ⚔️</button>
              <button onClick={() => window.location.reload()} className="w-full bg-slate-100 text-slate-400 py-3 rounded-xl text-xs font-black uppercase">Thoát 🔄</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
