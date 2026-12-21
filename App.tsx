/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Loader2, 
  AlertCircle, 
  Mic, 
  MicOff, 
  Sparkles, 
  RotateCcw, 
  Camera, 
  Image as ImageIcon, 
  X, 
  Check, 
  Upload,
  HelpCircle,
  ListOrdered,
  Lightbulb,
  Baby
} from 'lucide-react';
import Header from './Header';
import { SubjectBar } from './SubjectBar';
import { MessageBubble } from './MessageBubble';
import { SuggestedQuestions } from './SuggestedQuestions';
import { QuizModal } from './QuizModal';
import { PrivacyModal } from './PrivacyModal';
import type { Message, MessageImage, SubjectItem, ExplanationMode } from './types';


// Default fallback subjects
const DEFAULT_SUBJECTS: SubjectItem[] = [
  {
    id: 'maths',
    name: 'Mathematics',
    nameHindi: 'गणित',
    icon: 'Calculator',
    color: 'from-blue-600 to-indigo-600',
    prompts: [
      'Explain Pythagoras theorem with a real-life example and proof',
      'Solve quadratic equation: 2x² - 7x + 3 = 0 step-by-step',
      'How does compound interest work? Explain with formula and example',
      'त्रिकोणमिति (Trigonometry) की sin, cos, tan तालिका याद रखने की आसान ट्रिक',
    ],
  },
  {
    id: 'science',
    name: 'Science (Phy/Chem/Bio)',
    nameHindi: 'विज्ञान',
    icon: 'Atom',
    color: 'from-emerald-600 to-teal-600',
    prompts: [
      'प्रकाश संश्लेषण (Photosynthesis) क्या है? इसके मुख्य चरण समझाइए',
      'Explain Newton’s Three Laws of Motion with cricket examples',
      'How to balance chemical equations? Teach me with 2 examples',
      'What is DNA and how does it store genetic information?',
    ],
  },
  {
    id: 'english',
    name: 'English & Grammar',
    nameHindi: 'अंग्रेजी',
    icon: 'BookOpen',
    color: 'from-purple-600 to-pink-600',
    prompts: [
      'Explain Present, Past and Future tenses with simple sentence tables',
      'How to write a formal letter to the school principal for leave',
      'Difference between Active and Passive Voice with 5 practice sentences',
      'Important rules for Direct and Indirect Speech with examples',
    ],
  },
  {
    id: 'social',
    name: 'Social Science',
    nameHindi: 'सामाजिक विज्ञान',
    icon: 'Globe',
    color: 'from-amber-600 to-orange-600',
    prompts: [
      'What were the main causes of the Indian Revolt of 1857?',
      'भारतीय संविधान की प्रस्तावना (Preamble) और मौलिक अधिकार समझाइए',
      'Explain the water cycle and monsoon mechanism in India',
      'Difference between Democracy and Monarchy with historical context',
    ],
  },
  {
    id: 'coding',
    name: 'Computer Science & Coding',
    nameHindi: 'कंप्यूटर और कोडिंग',
    icon: 'Code2',
    color: 'from-violet-600 to-purple-600',
    prompts: [
      'Write a Python program to check if a number is prime, with comments',
      'Explain Loops (for and while) in programming with dry-run examples',
      'What are Variables, Data Types and Functions in JavaScript?',
      'Binary search vs Linear search: Time complexity comparison',
    ],
  },
  {
    id: 'exam_prep',
    name: 'Exam Prep & Revision',
    nameHindi: 'परीक्षा रणनीति और रिवीज़न',
    icon: 'GraduationCap',
    color: 'from-rose-600 to-red-600',
    prompts: [
      'How to create an effective 30-day board exam revision timetable?',
      'Active recall और Pomodoro technique से पढ़ाई कैसे करें?',
      'How to write neat, high-scoring answers in Science & Social exams?',
      'Give me a 5-question quick diagnostic test for Class 10 Light chapter',
    ],
  },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = sessionStorage.getItem('studysaathi_chat_session');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverReady, setServerReady] = useState(true);

  // Subject and Mode state
  const [subjects, setSubjects] = useState<SubjectItem[]>(DEFAULT_SUBJECTS);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedMode, setSelectedMode] = useState<ExplanationMode>('normal');

  // Homework Photo State
  const [attachedImage, setAttachedImage] = useState<MessageImage | null>(null);
  const [isPhotoMenuOpen, setIsPhotoMenuOpen] = useState(false);

  // Language & Simple Mode preferences (stored safely in localStorage)
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
    try {
      return localStorage.getItem('studysaathi_preferred_lang') || 'auto';
    } catch {
      return 'auto';
    }
  });

  const [simpleMode, setSimpleMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('studysaathi_simple_mode') === 'true';
    } catch {
      return false;
    }
  });

  // Modals state
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizTopic, setQuizTopic] = useState('');
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  // NCERT Library State
const [showNcertLibrary, setShowNcertLibrary] = useState(false);
const [ncertClass, setNcertClass] = useState('10');
const [ncertLanguage, setNcertLanguage] = useState('Hindi');
  // GSEB Previous Year Papers Library
const [showGsebLibrary, setShowGsebLibrary] = useState(false);
const [gsebClass, setGsebClass] = useState('10');
const [gsebStream, setGsebStream] = useState('SSC');
const [gsebYear, setGsebYear] = useState('2022');

  // Voice recording state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // DOM Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Save session messages to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem('studysaathi_chat_session', JSON.stringify(messages));
    } catch {
      // Ignore sessionStorage errors
    }
  }, [messages]);

  // Save language preference
  const handleSelectLanguage = (langCode: string) => {
    setSelectedLanguage(langCode);
    try {
      localStorage.setItem('studysaathi_preferred_lang', langCode);
    } catch {}
  };

  // Toggle simple mode preference
  const handleToggleSimpleMode = () => {
    const nextState = !simpleMode;
    setSimpleMode(nextState);
    try {
      localStorage.setItem('studysaathi_simple_mode', String(nextState));
    } catch {}
  };

  // Initial server health and subjects fetch
  useEffect(() => {
    const fetchHealthAndSubjects = async () => {
      try {
        const [healthRes, subjectsRes] = await Promise.allSettled([
          fetch('/api/health'),
          fetch('/api/subjects'),
        ]);

        if (healthRes.status === 'fulfilled' && healthRes.value.ok) {
          const healthData = await healthRes.value.json();
          setServerReady(Boolean(healthData.hasApiKey));
        }

        if (subjectsRes.status === 'fulfilled' && subjectsRes.value.ok) {
          const subjectsData = await subjectsRes.value.json();
          if (Array.isArray(subjectsData.subjects) && subjectsData.subjects.length > 0) {
            setSubjects(subjectsData.subjects);
          }
        }
      } catch {
        // Fallback already present
      }
    };

    fetchHealthAndSubjects();
  }, []);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Adjust textarea height automatically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  // Homework Photo File Handler: resize/compress before upload so Netlify
  // receives a small, reliable payload on both mobile data and desktop.
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setIsPhotoMenuOpen(false);
    setError(null);

    if (!file.type.startsWith('image/')) {
      setError('Please select a JPG, PNG or WEBP image.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Photo is too large (maximum 12 MB). Please choose a smaller image.');
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const maxSide = 1600;
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not prepare this photo.');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      const dataUrl = await new Promise<string>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error('Could not compress this photo.'));
          if (blob.size > 1.8 * 1024 * 1024) return reject(new Error('Photo is still too large. Please crop it and try again.'));
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Could not read this photo.'));
          reader.readAsDataURL(blob);
        }, 'image/jpeg', 0.82);
      });

      setAttachedImage({ data: dataUrl, mimeType: 'image/jpeg', name: file.name });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to prepare photo. Please try another image.');
    }
  };

  // Speech to Text support
  const toggleSpeechRecognition = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. You can type your question directly.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      // Match voice language to student preference
      if (selectedLanguage === 'hi') {
        recognition.lang = 'hi-IN';
      } else if (selectedLanguage === 'gu') {
        recognition.lang = 'gu-IN';
      } else if (selectedLanguage === 'bn') {
        recognition.lang = 'bn-IN';
      } else if (selectedLanguage === 'mr') {
        recognition.lang = 'mr-IN';
      } else if (selectedLanguage === 'ta') {
        recognition.lang = 'ta-IN';
      } else if (selectedLanguage === 'te') {
        recognition.lang = 'te-IN';
      } else {
        recognition.lang = 'en-IN';
      }

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSendMessage = async (customMessage?: string) => {
    const textToSend = (customMessage !== undefined ? customMessage : input).trim();
    const imageToSend = attachedImage;

    // Must have either text or image
    if (!textToSend && !imageToSend) return;
    if (isLoading) return;

    setError(null);
    setInput('');
    setAttachedImage(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const displayText = textToSend || '📷 Photo attached — reading the visible questions now.';

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: displayText,
      timestamp: new Date().toISOString(),
      subject: selectedSubject || undefined,
      mode: selectedMode,
      image: imageToSend || undefined,
      language: selectedLanguage,
      simpleMode,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // Build safe conversation history (last 8 messages)
      const historyPayload = messages.slice(-8).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const dateTimeQuestion =
  /(today|date|day|time|year|din|tareekh|tarikh|samay|waqt|baje|aaj|abhi|kaunsa din|kaun sa din|kitne baje)/i.test(textToSend);

if (dateTimeQuestion && !imageToSend) {
  const now = new Date();

  const date = new Intl.DateTimeFormat('hi-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const time = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now);

  setMessages((prev) => [
    ...prev,
    {
      id: `model-${Date.now()}`,
      role: 'model',
      text: `आज ${date} है। अभी भारत में ${time} बजे हैं।`,
      timestamp: now.toISOString(),
    },
  ]);

  return;
}

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend || (imageToSend ? 'Please read this uploaded homework photo and give the direct answers to all clearly visible questions, in order.' : ''),
          image: imageToSend || undefined,
          history: historyPayload,
          subject: selectedSubject,
          mode: selectedMode,
          language: selectedLanguage,
          simpleMode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get answer from StudySaathi');
      }

      const modelMessage: Message = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: data.timestamp || new Date().toISOString(),
        subject: selectedSubject || undefined,
      };

      setMessages((prev) => [...prev, modelMessage]);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please check your connection or try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleStartNewChat = () => {
    if (messages.length === 0) return;
    setShowClearConfirm(true);
  };

  const confirmClearChat = () => {
    setMessages([]);
    setError(null);
    setInput('');
    setAttachedImage(null);
    setShowClearConfirm(false);
    try {
      sessionStorage.removeItem('studysaathi_chat_session');
    } catch {}
  };

  const handleOpenQuizWithTopic = (topic: string) => {
    setQuizTopic(topic);
    setIsQuizOpen(true);
  };

  return (
    <div className="ss-app-shell flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Hidden File Inputs for Device Camera and Gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoSelect}
        className="hidden"
        aria-hidden="true"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/heic"
        onChange={handlePhotoSelect}
        className="hidden"
        aria-hidden="true"
      />

      {/* Sticky top header with futuristic StudySaathi AI identity */}
      <Header
        onNewChat={handleStartNewChat}
        onOpenQuiz={() => {
          setQuizTopic('');
          setIsQuizOpen(true);
        }}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
        messageCount={messages.length}
        serverReady={serverReady}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleSelectLanguage}
        simpleMode={simpleMode}
        onToggleSimpleMode={handleToggleSimpleMode}
      />
            <div className="w-full max-w-6xl mx-auto px-3 pt-3">
        <button
          type="button"
          onClick={() => setShowNcertLibrary(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white border border-indigo-200 text-indigo-700 font-bold shadow-sm hover:bg-indigo-50 transition-colors"
        >
          <span className="text-xl">📚</span>
          NCERT Digital Library
          <span>→</span>
        </button>
      </div>

      {showNcertLibrary && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">

            <div className="bg-gradient-to-r from-indigo-700 to-purple-700 p-5 text-white rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-widest text-indigo-200">
                    STUDYSAATHI AI
                  </p>
                  <h2 className="text-2xl font-black mt-1">
                    📚 NCERT Library
                  </h2>
                  <p className="text-sm text-indigo-100 mt-1">
                    Your official digital study collection
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNcertLibrary(false)}
                  className="w-9 h-9 rounded-full bg-white/20 text-white text-xl"
                  aria-label="Close NCERT Library"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-5 space-y-5">

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Select Your Class
                </label>

                <select
                  value={ncertClass}
                  onChange={(e) => setNcertClass(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={String(i + 1)}>
                      Class {i + 1}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Select Language
                </label>

                <select
                  value={ncertLanguage}
                  onChange={(e) => setNcertLanguage(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold"
                >
                  <option value="Hindi">हिंदी (Hindi)</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4">
                <p className="font-bold text-indigo-900">
                  Your selected books
                </p>
                <p className="text-sm text-indigo-700 mt-1">
                  Class {ncertClass} · {ncertLanguage}
                </p>
                <p className="text-xs text-slate-600 mt-2">
                  Open the official NCERT portal and select your class,
                  subject and language to access textbooks.
                </p>
              </div>

              <a
                href="https://ncert.nic.in/textbook.php"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full p-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md"
              >
                📖 Open Official NCERT Textbooks
                <span>↗</span>
              </a>

              <a
                href="https://epathshala.nic.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full p-3 rounded-xl border border-indigo-200 text-indigo-700 font-bold hover:bg-indigo-50"
              >
                📱 Explore ePathshala
                <span>↗</span>
              </a>

              <a
                href="https://diksha.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full p-3 rounded-xl border border-emerald-200 text-emerald-700 font-bold hover:bg-emerald-50"
              >
                🎓 Explore DIKSHA
                <span>↗</span>
              </a>

              <p className="text-center text-[11px] text-slate-400">
                Official educational resources · NCERT / ePathshala / DIKSHA
              </p>

            </div>
          </div>
        </div>
      )}
      
{/* GSEB Previous Year Papers Button */}
<div className="w-full max-w-6xl mx-auto px-3 pt-3">
  <button
    type="button"
    onClick={() => setShowGsebLibrary(true)}
    className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white border border-emerald-200 text-emerald-700 font-bold shadow-sm hover:bg-emerald-50"
  >
    📚 GSEB Previous Year Papers →
  </button>
</div>

{showGsebLibrary && (
  <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3">
    <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">
      <div className="bg-gradient-to-r from-emerald-700 to-teal-700 p-5 text-white rounded-t-3xl flex justify-between">
        <div>
          <p className="text-xs tracking-widest text-emerald-200">STUDYSAATHI AI</p>
          <h2 className="text-2xl font-black mt-1">GSEB Papers</h2>
          <p className="text-sm text-emerald-100">Previous Year Question Papers</p>
        </div>
        <button
          onClick={() => setShowGsebLibrary(false)}
          className="w-9 h-9 rounded-full bg-white/20 text-xl"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <div className="p-5 space-y-4">
        <label className="block text-sm font-bold">Select Class</label>
        <select
          value={gsebClass}
          onChange={(e) => {
            setGsebClass(e.target.value);
            setGsebStream(e.target.value === '10' ? 'SSC' : 'Commerce');
          }}
          className="w-full p-3 rounded-xl border"
        >
          <option value="10">Class 10 SSC</option>
          <option value="12">Class 12 HSC</option>
        </select>

        {gsebClass === '12' && (
          <>
            <label className="block text-sm font-bold">Select Stream</label>
            <select
              value={gsebStream}
              onChange={(e) => setGsebStream(e.target.value)}
              className="w-full p-3 rounded-xl border"
            >
              <option value="Commerce">Commerce</option>
              <option value="Science">Science</option>
              <option value="Arts">Arts / General</option>
            </select>
          </>
        )}

        <label className="block text-sm font-bold">Select Year</label>
        <select
          value={gsebYear}
          onChange={(e) => setGsebYear(e.target.value)}
          className="w-full p-3 rounded-xl border"
        >
          <option value="2020">2020</option>
          <option value="2021">2021</option>
          <option value="2022">2022</option>
        </select>

        <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
          <p className="font-bold text-emerald-900">
            Class {gsebClass} · {gsebStream} · {gsebYear}
          </p>
          <p className="text-sm text-emerald-700 mt-1">
            Official GSEB question paper resources.
          </p>
        </div>

        {gsebClass === '12' && gsebStream === 'Science' &&
         gsebYear === '2021' && (
          <a
            href="https://www.gsebeservice.com/assets/pdf/quepaper/12S/12S960119.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center p-4 rounded-xl bg-emerald-600 text-white font-bold"
          >
            📄 Open Official 2021 PDF
          </a>
        )}

        {gsebClass === '12' && gsebStream === 'Science' &&
         gsebYear === '2022' && (
          <a
            href="https://www.gsebeservice.com/assets/pdf/quepaper/12S/12S587541.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center p-4 rounded-xl bg-emerald-600 text-white font-bold"
          >
            📄 Open Official 2022 PDF
          </a>
        )}

        <a
          href={
            gsebClass === '10'
              ? 'https://www.gsebeservice.com/Web/get_quepaper_list?type=10'
              : gsebStream === 'Science'
                ? 'https://www.gsebeservice.com/Web/get_quepaper_list?type=12S'
                : 'https://www.gsebeservice.com/Web/get_quepaper_list?type=12'
          }
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center p-4 rounded-xl border border-emerald-200 text-emerald-800 font-bold"
        >
          Browse Official GSEB Papers ↗
        </a>

        <p className="text-xs text-slate-500 text-center">
          Only verified direct PDFs are shown. Other papers can be checked in the official GSEB collection.
        </p>
      </div>
    </div>
  </div>
)}
      

      {/* Clean AI-only StudySaathi dashboard */}
      <section className="ss-dashboard-hero mx-auto w-full max-w-6xl px-3 sm:px-5 pt-4 pb-3">
        <div className="ss-hero-card">
          <div className="ss-hero-copy">
            <div className="ss-eyebrow"><span className="ss-live-dot" /> HELLO, LEARNER</div>
            <h1>Your Study Partner<br /><span>in Every Step.</span></h1>
            <p>AI-powered learning for better understanding, higher scores and a brighter future.</p>
            <div className="ss-feature-pills">
              <span>✦ AI Chat · 24/7</span><span>▣ Homework Help</span><span>文 Multi-language</span><span>✧ Smart Learning</span>
            </div>
          </div>
          <div className="ss-hero-art" aria-hidden="true">
            <div className="ss-orbit ss-orbit-one" /><div className="ss-orbit ss-orbit-two" />
            <div className="ss-robot" role="img" aria-label="Animated StudySaathi AI robot">
              <svg viewBox="0 0 160 150" className="ss-robot-svg" aria-hidden="true">
                <path d="M80 17v13" stroke="#6675e8" strokeWidth="5" strokeLinecap="round"/>
                <circle cx="80" cy="12" r="6" fill="#8b5cf6" className="ss-robot-antenna"/>
                <rect x="31" y="32" width="98" height="83" rx="27" fill="url(#ssRobotBody)" stroke="#aeb9ff" strokeWidth="3"/>
                <rect x="43" y="46" width="74" height="54" rx="17" fill="#172554"/>
                <g className="ss-robot-eyes"><ellipse cx="64" cy="72" rx="7" ry="10" fill="#6ff5ed"/><ellipse cx="96" cy="72" rx="7" ry="10" fill="#6ff5ed"/></g>
                <path d="M68 88q12 8 24 0" fill="none" stroke="#9ca8ff" strokeWidth="3" strokeLinecap="round"/>
                <path d="M31 61 17 71v25l15 4M129 61l14 10v25l-15 4" fill="none" stroke="#8b5cf6" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M56 117v13m48-13v13" stroke="#6675e8" strokeWidth="9" strokeLinecap="round"/>
                <defs><linearGradient id="ssRobotBody" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#dfe5ff"/></linearGradient></defs>
              </svg>
              <span className="ss-robot-glow" />
            </div>
            <div className="ss-floating-note">Dream · Learn · Achieve</div>
            <div className="ss-books"><i /><i /><i /></div>
          </div>
          <div className="ss-hero-foot">SMART LEARNING <b>•</b> AI POWERED <b>•</b> FOR EVERY STUDENT</div>
        </div>
        <div className="ss-shortcuts">
          <button type="button" className="ss-shortcut-button" onClick={() => { textareaRef.current?.focus(); document.getElementById('ss-chat-input')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}><span>💬</span><strong>AI Chat</strong><small>Ask anything, anytime</small></button>
          <div><span>✦</span><strong>AI Study Partner</strong><small>One smart assistant</small></div>
          <div><span>📸</span><strong>Homework Help</strong><small>Scan and solve</small></div>
          <div><span>🌐</span><strong>Languages</strong><small>Learn your way</small></div>
          <div><span>🏆</span><strong>Exam Coach</strong><small>Plan · Practise · Score</small></div>
        </div>
      </section>

      {/* Subject & Tutor Mode Bar */}
      <SubjectBar
        subjects={subjects}
        selectedSubject={selectedSubject}
        onSelectSubject={setSelectedSubject}
        selectedMode={selectedMode}
        onSelectMode={setSelectedMode}
      />

      {/* Main Chat Scrollable Container */}
      <main className="ss-main-chat flex-1 px-3 sm:px-4 py-4 max-w-4xl w-full mx-auto space-y-4">
        {messages.length === 0 ? (
          <SuggestedQuestions
            subjects={subjects}
            selectedSubject={selectedSubject}
            onSelectPrompt={(prompt) => {
              handleSendMessage(prompt);
            }}
            onTriggerPhotoUpload={() => cameraInputRef.current?.click()}
          />
        ) : (
          <div className="space-y-4 pb-4">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onGenerateQuizFromTopic={handleOpenQuizWithTopic}
              />
            ))}

            {/* Loading / Thinking Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2.5 sm:gap-3 my-3">
                <div className="shrink-0 w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-700 via-purple-700 to-indigo-900 flex items-center justify-center text-white shadow-xs border border-indigo-300/40">
                  <span className="font-black text-[11px] tracking-tight">SS</span>
                </div>
                <div className="bg-white border border-indigo-100 rounded-2xl rounded-tl-xs px-4 py-3 shadow-xs max-w-[85%] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                    <span>StudySaathi AI is formulating step-by-step solution...</span>
                  </div>
                  <div className="flex items-center gap-1.5 py-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-600 animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-bounce"></span>
                  </div>
                  <p className="text-[10px] text-slate-400">Transcribing formulas, analyzing steps, and formatting answer</p>
                </div>
              </div>
            )}

            {/* Error Message Alert with Easy Retry */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 my-2 shadow-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <div className="space-y-1.5 flex-1">
                  <p className="font-semibold">{error}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setError(null)}
                      className="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 font-semibold text-[11px] transition-colors"
                    >
                      Dismiss
                    </button>
                    {messages.length > 0 && messages[messages.length - 1].role === 'user' && (
                      <button
                        type="button"
                        onClick={() => handleSendMessage(messages[messages.length - 1].text)}
                        className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[11px] shadow-2xs transition-colors"
                      >
                        Retry Question
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Floating Bottom Input Area (Pinned) */}
      <footer id="ss-chat-input" className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-indigo-100/90 px-3 sm:px-4 py-2.5 sm:py-3 shadow-lg">
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Homework Photo Attachment Preview Card */}
          {attachedImage && (
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-indigo-50/90 border border-indigo-200 shadow-sm animate-fade-in">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={attachedImage.data}
                  alt="Homework attachment thumbnail"
                  className="w-12 h-12 rounded-xl object-cover border border-indigo-300 shadow-2xs"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-indigo-950 truncate">
                    {attachedImage.name || 'Homework Photo Attached'}
                  </p>
                  <p className="text-[11px] text-indigo-700 flex items-center gap-1 font-medium">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Gemini Vision will solve & explain step-by-step</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="p-1.5 rounded-xl bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors"
                title="Remove photo"
                aria-label="Remove photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Quick Helper Chips Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
            <span className="text-slate-400 font-medium shrink-0">Quick format:</span>
            <button
              type="button"
              onClick={() => setInput((prev) => (prev ? `${prev} Please explain step-by-step with an example.` : 'Please explain step-by-step with an example: '))}
              className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 font-medium transition-colors"
            >
              Step-by-Step
            </button>
            <button
              type="button"
              onClick={() => setInput((prev) => (prev ? `${prev} इसे हिंदी में सरल उदाहरण के साथ समझाइए।` : 'इसे हिंदी में सरल उदाहरण के साथ समझाइए: '))}
              className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 font-medium transition-colors"
            >
              सरल हिंदी में
            </button>
            <button
              type="button"
              onClick={() => setInput((prev) => (prev ? `${prev} Give me 3 practice quiz questions on this topic.` : 'Give me 3 practice quiz questions on: '))}
              className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-medium transition-colors"
            >
              Practice Quiz
            </button>
            {simpleMode && (
              <span className="shrink-0 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1">
                <Baby className="w-3 h-3 text-amber-600" /> Simple Language Mode Active
              </span>
            )}
          </div>

          {/* Primary Input Container */}
          <div className="relative flex items-end gap-1.5 sm:gap-2 bg-slate-50 border border-slate-300 rounded-2xl p-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-200 transition-all shadow-inner">
            {/* Camera / Photo Button with Options Popover */}
            <div className="relative shrink-0 pb-1 pl-1">
              <button
                type="button"
                onClick={() => setIsPhotoMenuOpen(!isPhotoMenuOpen)}
                className={`p-2 rounded-xl transition-all active:scale-95 flex items-center justify-center ${
                  attachedImage 
                    ? 'bg-indigo-600 text-white shadow-xs' 
                    : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50'
                }`}
                title="Attach photo of homework or textbook question"
                aria-label="Upload or take photo"
              >
                <Camera className="w-4 h-4" />
              </button>

              {/* Photo Input Choice Popover */}
              {isPhotoMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsPhotoMenuOpen(false)} />
                  <div className="absolute bottom-12 left-0 w-52 bg-white rounded-2xl shadow-xl border border-indigo-100 p-2 z-50 space-y-1 animate-fade-in">
                    <p className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Homework Photo (तस्वीर)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPhotoMenuOpen(false);
                        cameraInputRef.current?.click();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 transition-colors"
                    >
                      <Camera className="w-4 h-4 text-indigo-600" />
                      <span>Take Photo with Camera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPhotoMenuOpen(false);
                        galleryInputRef.current?.click();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 transition-colors"
                    >
                      <ImageIcon className="w-4 h-4 text-purple-600" />
                      <span>Choose from Gallery</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Input Textarea */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                attachedImage 
                  ? 'Ask any specific question about this photo (or just click Send to solve)...' 
                  : 'Ask anything in Hindi, English, or your language (e.g. 2x+5=15 or प्रकाश संश्लेषण)...'
              }
              className="w-full max-h-40 py-2 px-2 text-xs sm:text-sm bg-transparent resize-none focus:outline-none text-slate-900 placeholder:text-slate-400"
              maxLength={2500}
            />

            {/* Action buttons on right */}
            <div className="flex items-center gap-1 shrink-0 pb-1 pr-1">
              {/* Mic Speech Button */}
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                className={`p-2 rounded-xl transition-all active:scale-95 ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50'
                }`}
                title={isListening ? 'Listening... click to stop' : 'Speak your question'}
                aria-label="Voice input"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={isLoading || (!input.trim() && !attachedImage)}
                className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-indigo-500/25 active:scale-95 flex items-center justify-center"
                title="Send message (Enter)"
                aria-label="Send message"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Footer Subtext with Shaikh Sahewaz Attribution */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
            <div className="flex items-center gap-1.5 truncate">
              <span>StudySaathi AI • Created by <strong className="text-slate-600 font-semibold">Shaikh Sahewaz</strong></span>
            </div>
            <span className="shrink-0">
              {input.length} / 2500
            </span>
          </div>
        </div>
      </footer>

      {/* Clear Chat Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Start a New Chat?</h4>
                <p className="text-xs text-slate-500">This will clear your current conversation history.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmClearChat}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 shadow-xs"
              >
                Clear & Start New
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Practice Quiz Modal */}
      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        initialTopic={quizTopic}
        defaultSubject={selectedSubject}
        onAskChatQuestion={(question) => {
          handleSendMessage(question);
        }}
      />

      {/* Safety, Privacy & Creator Attribution Modal */}
      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
}
