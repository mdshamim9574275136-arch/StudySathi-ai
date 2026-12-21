
import React, { useState } from 'react';
import {
  X,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  MessageSquare,
  Loader2,
  Bot,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { QuizQuestion } from './types';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  defaultSubject?: string | null;
  onAskChatQuestion: (question: string) => void;
}

const QuizRobot = () => (
  <div className="flex flex-col items-center py-3">
    <div
      className="relative animate-bounce"
      style={{
        perspective: '500px',
        animationDuration: '2.5s',
      }}
    >
      <div
        className="relative w-24 h-24 rounded-[28px] bg-gradient-to-br from-cyan-300 via-blue-500 to-indigo-800 border-4 border-cyan-200 shadow-[0_12px_30px_rgba(59,130,246,0.4)] flex items-center justify-center"
        style={{
          transform: 'rotateY(-12deg) rotateX(8deg)',
          boxShadow: 'inset -10px -10px 20px rgba(0,0,0,0.3), 0 12px 30px rgba(59,130,246,0.4)',
        }}
      >
        <div className="absolute -top-3 w-3 h-5 bg-cyan-300 rounded-full" />
        <div className="absolute -top-5 w-2 h-3 bg-amber-300 rounded-full animate-pulse" />

        <div className="w-16 h-11 rounded-2xl bg-slate-950 border-2 border-cyan-300 flex items-center justify-center gap-3 shadow-inner">
          <span className="w-3 h-3 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9] animate-pulse" />
          <span className="w-3 h-3 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9] animate-pulse" />
        </div>

        <div className="absolute -left-3 top-9 w-3 h-7 bg-cyan-300 rounded-full" />
        <div className="absolute -right-3 top-9 w-3 h-7 bg-cyan-300 rounded-full" />
        <div className="absolute -bottom-3 w-12 h-4 bg-indigo-900 rounded-b-xl border border-cyan-300" />
      </div>
    </div>

    <div className="mt-3 flex items-center gap-1.5 text-indigo-700">
      <Bot className="w-4 h-4" />
      <span className="text-xs font-extrabold">QUIZ AI ROBOT</span>
      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
    </div>
  </div>
);

export const QuizModal: React.FC<QuizModalProps> = ({
  isOpen,
  onClose,
  initialTopic = '',
  defaultSubject = null,
  onAskChatQuestion,
}) => {
  const [topic, setTopic] = useState(initialTopic || 'Chemical Reactions');
  const [language, setLanguage] = useState<'English' | 'Hindi'>('English');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerateQuiz = async (customTopic?: string) => {
    const searchTopic = customTopic || topic;
    if (!searchTopic.trim()) return;

    setLoading(true);
    setError(null);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setShowHint({});
    setQuizCompleted(false);

    try {
      const res = await fetch('/api/quiz-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: searchTopic,
          subject: defaultSubject || undefined,
          language,
          questionCount: 10,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate quiz');
      }

      if (Array.isArray(data.quiz) && data.quiz.length >= 10) {
        setQuestions(data.quiz.slice(0, 10));
      } else {
        throw new Error(
          'Quiz mein 10 questions nahi mile. Please try again.'
        );
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong while generating quiz.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionIdx: number, optionIdx: number) => {
    if (selectedAnswers[questionIdx] !== undefined) return;

    const newAnswers = {
      ...selectedAnswers,
      [questionIdx]: optionIdx,
    };

    setSelectedAnswers(newAnswers);

    const currentQ = questions[questionIdx];

    if (currentQ && optionIdx === currentQ.correctIndex) {
      try {
        confetti({
          particleCount: 25,
          spread: 40,
          origin: { y: 0.7 },
        });
      } catch {}
    }
  };

  const calculateScore = () => {
    return questions.reduce((score, question, index) => {
      return score + (
        selectedAnswers[index] === question.correctIndex ? 1 : 0
      );
    }, 0);
  };

  const allAnswered =
    questions.length === 10 &&
    Object.keys(selectedAnswers).length === 10;

  const currentQ = questions[currentIndex];
  const score = calculateScore();
  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0;

  const finishQuiz = () => {
    if (!allAnswered) return;

    setQuizCompleted(true);

    if (percentage >= 80) {
      try {
        confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.6 },
        });
      } catch {}
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full max-h-[96dvh] sm:max-h-[90vh] flex flex-col shadow-2xl border border-indigo-100 overflow-hidden">

        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">
                Interactive Practice Quiz
              </h3>
              <p className="text-xs text-indigo-200">
                10 Questions • Learn & Improve
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="p-1 rounded-lg text-indigo-200 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close quiz modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-4 sm:space-y-5 flex-1">

          {/* Topic Generator */}
          {!quizCompleted && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Quiz Topic or Concept
              </label>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter your quiz topic..."
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                  onKeyDown={(e) =>
                    e.key === 'Enter' && handleGenerateQuiz()
                  }
                />

                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as 'English' | 'Hindi')
                  }
                  className="px-2.5 py-2 text-xs rounded-xl border border-slate-300 bg-slate-50 text-slate-700"
                >
                  <option value="English">English</option>
                  <option value="Hindi">हिंदी</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleGenerateQuiz()}
                  disabled={loading || !topic.trim()}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  )}
                  <span>{questions.length > 0 ? 'Regenerate' : 'Create Quiz'}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
                <span className="text-[11px] text-slate-400 self-center">
                  Try:
                </span>

                {[
                  'Photosynthesis',
                  'Pythagoras Theorem',
                  'English Tenses',
                  'Newton Laws',
                  'Periodic Table',
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setTopic(tag);
                      handleGenerateQuiz(tag);
                    }}
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-[11px] font-medium transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="py-8 text-center space-y-3">
              <QuizRobot />
              <p className="text-sm font-semibold text-slate-700">
                StudySaathi is preparing 10 questions...
              </p>
              <p className="text-xs text-slate-400">
                Your quiz is being created. Please wait.
              </p>
            </div>
          )}

          {/* Active Quiz */}
          {!loading && questions.length > 0 && !quizCompleted && currentQ && (
            <div className="space-y-4 pt-2">
              <QuizRobot />

              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold border-b border-slate-100 pb-2">
                <span>
                  Question {currentIndex + 1} of 10
                </span>
                <span className="text-indigo-600 font-bold">
                  Answered: {Object.keys(selectedAnswers).length}/10
                </span>
              </div>

              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{
                    width: `${(Object.keys(selectedAnswers).length / 10) * 100}%`,
                  }}
                />
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                <p className="text-sm font-bold text-slate-800 leading-snug">
                  {currentQ.question}
                </p>
              </div>

              {/* Options with selection animation */}
              <div className="space-y-2">
                {currentQ.options.map((opt, optIdx) => {
                  const isChosen =
                    selectedAnswers[currentIndex] === optIdx;

                  const hasAnswered =
                    selectedAnswers[currentIndex] !== undefined;

                  const isCorrect =
                    optIdx === currentQ.correctIndex;

                  let btnStyle =
                    'bg-white border-slate-200 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:-translate-y-0.5';

                  if (hasAnswered) {
                    if (isCorrect) {
                      btnStyle =
                        'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold ring-2 ring-emerald-300 scale-[1.02] shadow-md';
                    } else if (isChosen) {
                      btnStyle =
                        'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-300 scale-[1.02] shadow-md';
                    } else {
                      btnStyle =
                        'bg-slate-50 border-slate-200 text-slate-400 opacity-50';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() =>
                        handleSelectOption(currentIndex, optIdx)
                      }
                      className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-between gap-3 shadow-sm ${btnStyle}`}
                    >
                      <span>{opt}</span>

                      {hasAnswered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 animate-bounce" />
                      )}

                      {hasAnswered && isChosen && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0 animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Hint */}
              {currentQ.hint &&
                selectedAnswers[currentIndex] === undefined && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setShowHint({
                          ...showHint,
                          [currentIndex]: !showHint[currentIndex],
                        })
                      }
                      className="text-xs text-indigo-600 font-medium flex items-center gap-1"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {showHint[currentIndex] ? 'Hide Hint' : 'Need a Hint?'}
                    </button>

                    {showHint[currentIndex] && (
                      <div className="mt-1.5 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                        💡 {currentQ.hint}
                      </div>
                    )}
                  </div>
                )}

              {selectedAnswers[currentIndex] !== undefined && (
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-800 animate-pulse">
                  <Sparkles className="w-4 h-4 inline mr-1" />
                  Answer saved! Final answers and explanations will appear
                  after all 10 questions.
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() =>
                    setCurrentIndex((prev) => prev - 1)
                  }
                  className="px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  Previous
                </button>

                {currentIndex < 9 ? (
                  <button
                    type="button"
                    disabled={selectedAnswers[currentIndex] === undefined}
                    onClick={() =>
                      setCurrentIndex((prev) => prev + 1)
                    }
                    className="flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                  >
                    Next Question
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!allAnswered}
                    onClick={finishQuiz}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                  >
                    View Final Result
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Final Result */}
          {!loading && quizCompleted && questions.length === 10 && (
            <div className="space-y-5 py-3">

              <QuizRobot />

              <div className="text-center space-y-2">
                <h4 className="text-2xl font-extrabold text-slate-900">
                  Quiz Completed!
                </h4>

                <div className="text-4xl font-black text-indigo-600">
                  {score}/10
                </div>

                <p className="text-sm text-slate-500">
                  Your score: {percentage}%
                </p>

                <div
                  className={`p-3 rounded-2xl border text-sm font-bold ${
                    percentage >= 80
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : percentage >= 50
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  {percentage >= 80
                    ? '🏆 Excellent Work! You’re Doing Amazing!'
                    : percentage >= 50
                    ? '👏 Good Effort! Keep Practicing and Improving!'
                    : '💪 Improve Yourself! Keep Learning!'}
                </div>
              </div>

              {/* Answer Review */}
              <div className="space-y-3">
                <h5 className="font-extrabold text-slate-900 text-sm">
                  Answer Review
                </h5>

                {questions.map((question, index) => {
                  const chosen = selectedAnswers[index];
                  const correct = chosen === question.correctIndex;

                  return (
                    <div
                      key={index}
                      className={`p-3 rounded-xl border ${
                        correct
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-rose-50/60 border-rose-200'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {correct ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        )}

                        <div className="min-w-0 flex-1 space-y-2">
                          <p className="text-xs font-bold text-slate-800">
                            Q{index + 1}. {question.question}
                          </p>

                          <p className="text-xs text-slate-600">
                            Your answer: {question.options[chosen]}
                          </p>

                          <p className="text-xs font-bold text-emerald-700">
                            Correct answer: {question.options[question.correctIndex]}
                          </p>

                          
                          {question.explanation && (
                            <div className="pt-2 border-t border-slate-200">
                              <p className="text-[11px] font-bold text-indigo-700 mb-1">
                                Explanation
                              </p>
                              <p className="text-xs text-slate-700 leading-relaxed">
                                {question.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Result Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setShowHint({});
                    setCurrentIndex(0);
                    setQuizCompleted(false);
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry Quiz</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAskChatQuestion(
                      `Explain "${topic}" in depth with examples and practice problems.`
                    );
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Ask StudySaathi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

          
