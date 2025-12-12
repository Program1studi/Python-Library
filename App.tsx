import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { ChatBot } from './components/ChatBot';
import { MOCK_COURSES, MOCK_USER } from './constants';
import { Course, Lesson, ViewState, User, DiscussionComment, Bookmark } from './types';
import { CheckCircle, Award, Clock, Users, Sparkles, PlusCircle, FileQuestion, RefreshCw, AlertCircle, Check, MessageCircle, Send, UserPlus, Lock, Coffee, Mail, Circle, BookOpen, ChevronRight, Globe, Star, Play, BrainCircuit, Pause, Volume2, VolumeX, BookmarkPlus, Trash2 } from 'lucide-react';
import { generateQuickSuggestion, summarizeLessonContent, askLessonQuestion } from './services/geminiService';

// Ensure TS knows about YouTube API
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

// --- Props Interfaces ---
interface LandingPageProps {
  authMode: 'LOGIN' | 'REGISTER';
  setAuthMode: (mode: 'LOGIN' | 'REGISTER') => void;
  usernameInput: string;
  setUsernameInput: (val: string) => void;
  passwordInput: string;
  setPasswordInput: (val: string) => void;
  emailInput: string;
  setEmailInput: (val: string) => void;
  authError: string;
  handleAuthSubmit: (e: React.FormEvent) => void;
}

interface HomeViewProps {
  user: User;
  courses: Course[];
  onCourseSelect: (course: Course) => void;
}

interface CourseDetailViewProps {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
  selectedCourse: Course;
  setSelectedCourse: React.Dispatch<React.SetStateAction<Course | null>>;
  activeLesson: Lesson;
  setActiveLesson: React.Dispatch<React.SetStateAction<Lesson | null>>;
  courses: Course[];
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
  discussions: Record<string, DiscussionComment[]>;
  setDiscussions: React.Dispatch<React.SetStateAction<Record<string, DiscussionComment[]>>>;
  setView: (view: ViewState) => void;
}

interface BuilderViewProps {
  user: User;
  courses: Course[];
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
  setView: (view: ViewState) => void;
}

interface DashboardViewProps {
  user: User;
  courses: Course[];
}

// --- Helper Functions ---
const getYouTubeId = (urlOrId: string) => {
  if (!urlOrId) return "";
  // If it's already a short ID (11 chars, alphanumeric + _ -)
  if (/^[a-zA-Z0-9_-]{11}$/.test(urlOrId)) {
    return urlOrId;
  }
  
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = urlOrId.match(regExp);
  return (match && match[2].length === 11) ? match[2] : "";
};

// --- Components ---

const LandingPage: React.FC<LandingPageProps> = (props) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
           <div className="flex items-center space-x-2">
              <div className="bg-indigo-600 p-2 rounded-xl">
                 <BookOpen size={24} className="text-white" />
              </div>
              <span className="text-2xl font-bold tracking-tight">EduShare</span>
           </div>
           <div className="hidden md:flex space-x-8 text-sm font-medium text-slate-300">
              <a href="#" className="hover:text-white transition-colors">Services</a>
              <a href="#" className="hover:text-white transition-colors">Our Mission</a>
              <a href="#" className="hover:text-white transition-colors">Help</a>
           </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
           <div className="space-y-8 animate-in slide-in-from-left duration-700">
              <div className="inline-flex items-center space-x-2 bg-indigo-900/50 border border-indigo-700/50 rounded-full px-4 py-1.5 text-indigo-300 text-sm font-medium">
                 <Star size={14} className="fill-indigo-300" />
                 <span>Rated #1 Community Learning Platform</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight tracking-tight">
                 Learn smart & <br/>
                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">grow faster.</span>
              </h1>
              <p className="text-lg text-slate-400 max-w-lg leading-relaxed">
                 Access hundreds of community-created courses for free. 
                 Streamline your education journey with our AI-powered platform.
              </p>
              
              <div className="flex items-center space-x-4 pt-4">
                 <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                       <img key={i} src={`https://i.pravatar.cc/100?img=${i+10}`} className="w-10 h-10 rounded-full border-2 border-[#0F172A]" alt="User" />
                    ))}
                 </div>
                 <div className="text-sm">
                    <p className="font-bold text-white">200,000+</p>
                    <p className="text-slate-500">Students joined</p>
                 </div>
              </div>
           </div>

           <div className="relative animate-in slide-in-from-right duration-700 delay-200">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-[2.5rem] blur opacity-30"></div>
              <div className="relative bg-white rounded-[2rem] p-8 shadow-2xl">
                 <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                       {props.authMode === 'LOGIN' ? 'Welcome Back' : 'Join for Free'}
                    </h2>
                    <div className="flex bg-slate-100 p-1 rounded-full">
                       <button 
                          onClick={() => props.setAuthMode('LOGIN')}
                          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${props.authMode === 'LOGIN' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                       >
                          Login
                       </button>
                       <button 
                          onClick={() => props.setAuthMode('REGISTER')}
                          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${props.authMode === 'REGISTER' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                       >
                          Sign Up
                       </button>
                    </div>
                 </div>

                 <form onSubmit={props.handleAuthSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Username</label>
                       <div className="relative group">
                          <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                          <input 
                             type="text" 
                             value={props.usernameInput}
                             onChange={(e) => props.setUsernameInput(e.target.value)}
                             className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent block p-4 pl-12 outline-none transition-all" 
                             placeholder="johndoe"
                          />
                       </div>
                    </div>

                    {props.authMode === 'REGISTER' && (
                       <div className="space-y-1.5 animate-in slide-in-from-top-2 fade-in">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                          <div className="relative group">
                             <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                             <input 
                                type="email" 
                                value={props.emailInput}
                                onChange={(e) => props.setEmailInput(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent block p-4 pl-12 outline-none transition-all" 
                                placeholder="name@company.com"
                             />
                          </div>
                       </div>
                    )}

                    <div className="space-y-1.5">
                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Password</label>
                       <div className="relative group">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                          <input 
                             type="password" 
                             value={props.passwordInput}
                             onChange={(e) => props.setPasswordInput(e.target.value)}
                             className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent block p-4 pl-12 outline-none transition-all" 
                             placeholder="••••••••"
                          />
                       </div>
                    </div>

                    {props.authError && (
                       <div className="flex items-center p-4 mb-4 text-sm text-red-800 rounded-xl bg-red-50 border border-red-100" role="alert">
                          <AlertCircle className="flex-shrink-0 inline w-4 h-4 mr-3" />
                          <span className="font-medium">{props.authError}</span>
                       </div>
                    )}

                    <button 
                       type="submit" 
                       className="w-full text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 font-bold rounded-xl text-lg px-5 py-4 text-center shadow-lg shadow-indigo-600/30 transition-all transform active:scale-95"
                    >
                       {props.authMode === 'LOGIN' ? 'Access Platform' : 'Create Account'}
                    </button>
                 </form>

                 <div className="mt-6 text-center">
                    <p className="text-sm text-slate-400">
                       By continuing, you agree to our <a href="#" className="underline hover:text-indigo-600">Terms</a>.
                    </p>
                 </div>
              </div>
           </div>
        </div>
      </div>
      
      <div className="bg-[#0F172A] py-24 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
              <div className="absolute right-0 top-0 w-1/2 h-full bg-indigo-600 blur-[150px]"></div>
          </div>
          <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
              <h2 className="text-4xl font-bold text-white mb-6">Start your learning journey today.</h2>
              <p className="text-slate-400 mb-10 text-lg">Join a community of lifelong learners and share your knowledge with the world.</p>
          </div>
      </div>
    </div>
  );
};

const HomeView: React.FC<HomeViewProps> = ({ user, courses, onCourseSelect }) => (
  <div className="space-y-10 animate-in fade-in duration-500">
    <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden">
      <div className="relative z-10 max-w-2xl">
        <div className="inline-block bg-white/20 backdrop-blur-md rounded-full px-4 py-1 mb-6 text-sm font-medium border border-white/10">
          👋 Welcome back, {user.name}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">Ready to learn something <br/> new today?</h1>
        <p className="text-lg text-indigo-100 mb-8 max-w-lg">
          Explore our community-driven courses. Completely free and open source.
        </p>
        <div className="flex gap-4">
           <button className="bg-white text-indigo-600 px-8 py-3.5 rounded-full font-bold hover:bg-indigo-50 transition-colors shadow-lg">
             Browse Catalog
           </button>
        </div>
      </div>
      <div className="absolute right-0 bottom-0 h-full w-1/2 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2671&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay mask-image-linear-gradient"></div>
    </div>

    <div>
      <div className="flex items-center justify-between mb-8">
         <h2 className="text-2xl font-bold text-slate-900">Popular Courses</h2>
         <button className="text-indigo-600 font-semibold text-sm hover:underline">View All</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map(course => (
          <div 
            key={course.id} 
            className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-200/50 hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col h-full overflow-hidden border border-slate-100"
            onClick={() => onCourseSelect(course)}
          >
            <div className="relative h-56 overflow-hidden">
               <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
               <div className="absolute top-4 left-4 flex gap-2">
                  {course.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-[10px] font-bold uppercase tracking-wider bg-white/90 backdrop-blur text-indigo-900 px-3 py-1 rounded-full shadow-sm">{tag}</span>
                  ))}
               </div>
            </div>
            <div className="p-8 flex flex-col flex-1">
              <h3 className="text-xl font-bold text-slate-900 mb-3 leading-tight group-hover:text-indigo-600 transition-colors">{course.title}</h3>
              <p className="text-slate-500 text-sm mb-6 flex-1 line-clamp-3 leading-relaxed">{course.description}</p>
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                 <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                       {course.instructor.charAt(0)}
                    </div>
                    <span className="text-xs font-medium text-slate-600">{course.instructor}</span>
                 </div>
                 <div className="flex items-center text-slate-400 text-xs">
                    <Users size={14} className="mr-1" />
                    {course.totalStudents.toLocaleString()}
                 </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const CourseDetailView: React.FC<CourseDetailViewProps> = ({
  user, setUser, selectedCourse, setSelectedCourse, activeLesson, setActiveLesson, courses, setCourses, discussions, setDiscussions, setView
}) => {
  const [commentInput, setCommentInput] = useState("");
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  const [qaInput, setQaInput] = useState("");
  const [qaAnswer, setQaAnswer] = useState("");
  const [isQaLoading, setIsQaLoading] = useState(false);

  // Video Player State
  const playerRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const isLastLesson = selectedCourse.lessons[selectedCourse.lessons.length - 1].id === activeLesson.id;
  const completedCount = selectedCourse.lessons.filter(l => l.completed).length;
  const totalLessons = selectedCourse.lessons.length;
  const progressPercentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  // Reset states on lesson change
  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setSummary("");
    setQaInput("");
    setQaAnswer("");
  }, [activeLesson?.id]);

  // Initialize YouTube Player
  useEffect(() => {
      if (activeLesson.type !== 'video' || !activeLesson.youtubeId) return;

      const cleanVideoId = getYouTubeId(activeLesson.youtubeId);
      if (!cleanVideoId) {
          console.error("Invalid YouTube ID:", activeLesson.youtubeId);
          return;
      }

      const playerDivId = `youtube-player-${activeLesson.id}`;

      const initPlayer = () => {
          // Double check element exists to prevent script error
          if (!document.getElementById(playerDivId)) return;

          if (playerRef.current) {
              try { playerRef.current.destroy(); } catch(e) { console.warn(e); }
          }

          if (window.YT && window.YT.Player) {
            try {
                playerRef.current = new window.YT.Player(playerDivId, {
                    height: '100%',
                    width: '100%',
                    videoId: cleanVideoId,
                    playerVars: {
                        'playsinline': 1,
                        'controls': 0,
                        'modestbranding': 1,
                        'rel': 0,
                        'origin': window.location.origin
                    },
                    events: {
                        'onReady': (event: any) => {
                             if (event.target && typeof event.target.getDuration === 'function') {
                                setDuration(event.target.getDuration());
                             }
                        },
                        'onStateChange': (event: any) => {
                            setIsPlaying(event.data === window.YT.PlayerState.PLAYING);
                        }
                    }
                });
            } catch (err) {
                console.error("Error initializing YT player", err);
            }
          }
      };

      if (!window.YT) {
          const tag = document.createElement('script');
          tag.src = "https://www.youtube.com/iframe_api";
          const firstScriptTag = document.getElementsByTagName('script')[0];
          if(firstScriptTag && firstScriptTag.parentNode) {
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
          } else {
             document.head.appendChild(tag);
          }
          window.onYouTubeIframeAPIReady = initPlayer;
      } else {
          initPlayer();
      }
      
      return () => {
         // Cleanup
         if (playerRef.current) {
             try { playerRef.current.destroy(); } catch(e) {}
         }
      }
  }, [activeLesson.id, activeLesson.type, activeLesson.youtubeId]);

  // Progress Interval
  useEffect(() => {
      const interval = setInterval(() => {
          if (playerRef.current && isPlaying && typeof playerRef.current.getCurrentTime === 'function') {
              try {
                  const currentTime = playerRef.current.getCurrentTime();
                  setProgress(currentTime);
              } catch(e) {}
          }
      }, 1000);
      return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlay = () => {
      if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
          if (isPlaying) playerRef.current.pauseVideo();
          else playerRef.current.playVideo();
      }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      const time = parseFloat(e.target.value);
      if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
          playerRef.current.seekTo(time, true);
          setProgress(time);
      }
  };

  const toggleMute = () => {
      if (playerRef.current && typeof playerRef.current.mute === 'function') {
          if (isMuted) {
              playerRef.current.unMute();
              setIsMuted(false);
          } else {
              playerRef.current.mute();
              setIsMuted(true);
          }
      }
  };

  const formatTime = (seconds: number) => {
      if (isNaN(seconds)) return "0:00";
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const addBookmark = () => {
      let time = 0;
      try {
        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
            time = playerRef.current.getCurrentTime();
        }
      } catch (e) {}
      
      const newBookmark: Bookmark = {
          id: Date.now().toString(),
          courseId: selectedCourse.id,
          lessonId: activeLesson.id,
          time: time,
          note: `Bookmark at ${formatTime(time)}`,
          createdAt: Date.now()
      };
      setUser(prev => ({ ...prev, bookmarks: [...(prev.bookmarks || []), newBookmark] }));
  };

  const jumpToBookmark = (time: number) => {
      if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
          playerRef.current.seekTo(time, true);
          playerRef.current.playVideo();
      }
  };

  const deleteBookmark = (id: string) => {
      setUser(prev => ({ ...prev, bookmarks: prev.bookmarks.filter(b => b.id !== id) }));
  };

  const handleSummarize = async () => {
      setIsSummarizing(true);
      const result = await summarizeLessonContent(activeLesson.title, activeLesson.description);
      setSummary(result);
      setIsSummarizing(false);
  };

  const handleAskQuestion = async () => {
      if (!qaInput.trim()) return;
      setIsQaLoading(true);
      const result = await askLessonQuestion(activeLesson.title, activeLesson.description, qaInput);
      setQaAnswer(result);
      setIsQaLoading(false);
  };

  const toggleLessonCompletion = (lessonId: string) => {
      const updatedCourses = courses.map(c => {
          if (c.id === selectedCourse.id) {
              const updatedLessons = c.lessons.map(l => {
                  if (l.id === lessonId) return { ...l, completed: !l.completed };
                  return l;
              });
              return { ...c, lessons: updatedLessons };
          }
          return c;
      });
      setCourses(updatedCourses);
      const newSelectedCourse = updatedCourses.find(c => c.id === selectedCourse.id);
      if (newSelectedCourse) {
          setSelectedCourse(newSelectedCourse);
          if (activeLesson && activeLesson.id === lessonId) {
              const newActiveLesson = newSelectedCourse.lessons.find(l => l.id === lessonId);
              if (newActiveLesson) setActiveLesson(newActiveLesson);
          }
      }
  };

  const generateAndDownloadCertificate = (studentName: string, courseName: string) => {
    alert(`Certificate for ${studentName} - ${courseName} generated!`);
  };
  
  const handleComplete = () => {
    if (isLastLesson && !user.completedCourses.includes(selectedCourse.id)) {
      setUser(prev => ({...prev, completedCourses: [...prev.completedCourses, selectedCourse.id]}));
      generateAndDownloadCertificate(user.name, selectedCourse.title);
      alert(`Congratulations ${user.name}! You've completed the course.`);
    } else if (user.completedCourses.includes(selectedCourse.id)) {
       if(window.confirm("Download certificate again?")) {
           generateAndDownloadCertificate(user.name, selectedCourse.title);
       }
    }
  };

  const handleOptionSelect = (questionId: string, optionIndex: number) => {
      if (quizSubmitted) return;
      setQuizAnswers(prev => ({...prev, [questionId]: optionIndex}));
  };

  const submitQuiz = () => {
      if (!activeLesson.questions) return;
      let correct = 0;
      activeLesson.questions.forEach(q => {
          if (quizAnswers[q.id] === q.correctAnswer) correct++;
      });
      setQuizScore(correct);
      setQuizSubmitted(true);
  };

  const retryQuiz = () => {
      setQuizAnswers({});
      setQuizSubmitted(false);
      setQuizScore(0);
  };

  const handlePostComment = () => {
      if (!commentInput.trim()) return;
      const newComment: DiscussionComment = {
          id: Date.now().toString(),
          userName: user.name,
          text: commentInput,
          timestamp: Date.now()
      };
      setDiscussions(prev => ({
          ...prev,
          [activeLesson.id]: [...(prev[activeLesson.id] || []), newComment]
      }));
      setCommentInput("");
  };

  const currentComments = discussions[activeLesson.id] || [];
  const lessonBookmarks = (user.bookmarks || []).filter(b => b.courseId === selectedCourse.id && b.lessonId === activeLesson.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
      <div className="lg:col-span-8 space-y-6">
         <button 
           onClick={() => setView('HOME')}
           className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors mb-2 font-medium"
         >
           <ChevronRight className="rotate-180 mr-1" size={18} />
           Back to Courses
         </button>

        <div className="rounded-[2rem] overflow-hidden shadow-2xl shadow-indigo-900/20 bg-black relative aspect-video group">
          {activeLesson.type === 'video' && activeLesson.youtubeId ? (
              <>
                  <div key={activeLesson.id} className="relative w-full h-full">
                     <div id={`youtube-player-${activeLesson.id}`} className="w-full h-full pointer-events-none"></div>
                  </div>
                  
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <input 
                          type="range" 
                          min="0" 
                          max={duration || 100} 
                          value={progress} 
                          onChange={handleSeek}
                          className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer mb-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-500"
                      />
                      
                      <div className="flex items-center justify-between text-white">
                          <div className="flex items-center space-x-4">
                              <button onClick={togglePlay} className="hover:text-indigo-400 transition-colors">
                                  {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                              </button>
                              <div className="flex items-center space-x-2 group/vol">
                                  <button onClick={toggleMute} className="hover:text-indigo-400">
                                      {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                                  </button>
                              </div>
                              <span className="text-xs font-medium font-mono">
                                  {formatTime(progress)} / {formatTime(duration)}
                              </span>
                          </div>

                          <div className="flex items-center space-x-3">
                              <button 
                                  onClick={addBookmark}
                                  className="flex items-center space-x-1 text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full transition-colors backdrop-blur-sm"
                              >
                                  <BookmarkPlus size={14} />
                                  <span>Bookmark</span>
                              </button>
                          </div>
                      </div>
                  </div>
              </>
          ) : activeLesson.type === 'quiz' ? (
               <div className="w-full h-full bg-[#0F172A] p-8 md:p-12 text-white flex flex-col overflow-y-auto custom-scrollbar">
                  <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
                      <div className="flex items-center">
                          <div className="bg-indigo-600 p-2 rounded-xl mr-4">
                             <FileQuestion size={24} className="text-white" />
                          </div>
                          <div>
                              <h3 className="text-2xl font-bold">Quiz Time</h3>
                              <p className="text-slate-400 text-sm">{activeLesson.title}</p>
                          </div>
                      </div>
                      {quizSubmitted && (
                          <div className="bg-indigo-600/20 border border-indigo-500/50 text-indigo-300 px-5 py-2 rounded-full font-bold">
                              Score: {quizScore} / {activeLesson.questions?.length}
                          </div>
                      )}
                  </div>
                  
                  <div className="space-y-6 flex-1">
                      {activeLesson.questions?.map((q, qIdx) => {
                         const userAnswer = quizAnswers[q.id];
                         const isCorrect = userAnswer === q.correctAnswer;
                         return (
                             <div key={q.id} className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                                 <p className="font-semibold text-lg text-slate-200 mb-4 flex">
                                   <span className="text-slate-500 mr-3 font-mono">0{qIdx + 1}</span> 
                                   {q.text}
                                 </p>
                                 <div className="space-y-3 pl-8">
                                     {q.options.map((opt, oIdx) => {
                                         const isSelected = userAnswer === oIdx;
                                         const isTheCorrectAnswer = oIdx === q.correctAnswer;
                                         let optionStyle = "border-slate-700 bg-slate-900/50 text-slate-400 hover:bg-slate-800";
                                         
                                         if (quizSubmitted) {
                                             if (isTheCorrectAnswer) optionStyle = "border-green-500 bg-green-500/10 text-green-400";
                                             else if (isSelected && !isTheCorrectAnswer) optionStyle = "border-red-500 bg-red-500/10 text-red-400";
                                         } else if (isSelected) {
                                             optionStyle = "border-indigo-500 bg-indigo-600 text-white shadow-lg shadow-indigo-900/50";
                                         }

                                         return (
                                             <label key={oIdx} className={`flex items-center p-4 rounded-xl cursor-pointer transition-all border-2 ${optionStyle}`}>
                                                 <input type="radio" name={`q-${q.id}`} checked={isSelected} onChange={() => handleOptionSelect(q.id, oIdx)} disabled={quizSubmitted} className="hidden" />
                                                 <span className="font-medium">{opt}</span>
                                             </label>
                                         );
                                     })}
                                 </div>
                             </div>
                         );
                      })}
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-slate-800">
                      {!quizSubmitted ? (
                         <button onClick={submitQuiz} disabled={Object.keys(quizAnswers).length !== activeLesson.questions?.length} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed">Submit Answers</button>
                      ) : (
                         <button onClick={retryQuiz} className="w-full py-4 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl transition-all flex items-center justify-center"><RefreshCw size={20} className="mr-2"/> Retry Quiz</button>
                      )}
                  </div>
              </div>
          ) : <div className="flex items-center justify-center h-full text-white">Content Unavailable</div>}
        </div>
        
        {/* Rest of the component ... */}
        {activeLesson.type === 'video' && lessonBookmarks.length > 0 && (
           <div className="flex gap-2 overflow-x-auto pb-2">
              {lessonBookmarks.map(b => (
                  <div key={b.id} className="flex-shrink-0 bg-indigo-50 border border-indigo-100 px-3 py-2 rounded-lg flex items-center space-x-2 text-sm text-indigo-900">
                      <button onClick={() => jumpToBookmark(b.time)} className="font-bold hover:underline flex items-center">
                          <Clock size={12} className="mr-1"/>
                          {formatTime(b.time)}
                      </button>
                      <button onClick={() => deleteBookmark(b.id)} className="text-indigo-400 hover:text-red-500 transition-colors">
                          <Trash2 size={12} />
                      </button>
                  </div>
              ))}
           </div>
        )}
        
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
           <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                 <h2 className="text-3xl font-bold text-slate-900 mb-2 leading-tight">{activeLesson.title}</h2>
                 <div className="flex items-center space-x-4 text-sm text-slate-500 mb-4">
                    <span className="flex items-center"><Clock size={16} className="mr-1"/> 15 mins</span>
                    <span className="flex items-center"><Globe size={16} className="mr-1"/> English</span>
                 </div>
                 
                 <div className="flex space-x-3 mb-6">
                    <button 
                      onClick={handleSummarize} 
                      disabled={isSummarizing}
                      className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold hover:bg-indigo-100 transition-colors disabled:opacity-50"
                    >
                       {isSummarizing ? <RefreshCw className="animate-spin mr-2" size={16}/> : <BrainCircuit className="mr-2" size={16} />}
                       {isSummarizing ? 'Analyzing...' : 'Summarize Lesson'}
                    </button>
                 </div>
              </div>
              
              <button 
                onClick={() => toggleLessonCompletion(activeLesson.id)}
                className={`p-4 rounded-full transition-all flex-shrink-0 ${activeLesson.completed ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                title={activeLesson.completed ? "Mark incomplete" : "Mark complete"}
              >
                 {activeLesson.completed ? <CheckCircle size={28} /> : <Circle size={28} />}
              </button>
           </div>
           
           {summary && (
              <div className="bg-indigo-50/50 border border-indigo-100 p-6 rounded-2xl mb-8 animate-in fade-in slide-in-from-top-4">
                 <h4 className="text-indigo-900 font-bold mb-3 flex items-center">
                    <Sparkles size={18} className="mr-2 text-indigo-600"/> 
                    AI Key Takeaways
                 </h4>
                 <div className="prose prose-sm prose-indigo max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
                    {summary}
                 </div>
              </div>
           )}
           
           <div className="prose prose-slate prose-lg max-w-none mb-10 text-slate-600">
              <p>{activeLesson.description}</p>
           </div>

           <div className="bg-indigo-50 rounded-[2rem] p-8 mb-10 border border-indigo-100">
              <h3 className="font-bold text-indigo-900 mb-2 flex items-center text-lg">
                 <BrainCircuit className="mr-2 text-indigo-600" size={24}/> 
                 Ask AI Tutor
              </h3>
              <p className="text-slate-500 mb-6 text-sm">Stuck? Ask a question about this lesson.</p>
              
              <div className="space-y-4">
                 <div className="relative">
                    <input 
                       type="text" 
                       value={qaInput}
                       onChange={(e) => setQaInput(e.target.value)}
                       onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
                       placeholder="e.g., What is the main takeaway?"
                       className="w-full pl-6 pr-14 py-4 rounded-xl border border-indigo-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white shadow-sm text-sm"
                    />
                    <button 
                       onClick={handleAskQuestion}
                       disabled={isQaLoading || !qaInput.trim()}
                       className="absolute right-2 top-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                       {isQaLoading ? <RefreshCw className="animate-spin" size={18} /> : <Send size={18} />}
                    </button>
                 </div>
                 
                 {qaAnswer && (
                    <div className="bg-white p-6 rounded-xl border border-indigo-100 shadow-sm animate-in fade-in slide-in-from-top-2">
                       <div className="flex gap-3">
                          <div className="mt-1">
                             <Sparkles size={16} className="text-indigo-500" />
                          </div>
                          <p className="text-slate-700 text-sm leading-relaxed">{qaAnswer}</p>
                       </div>
                    </div>
                 )}
              </div>
           </div>
           
           <div className="bg-slate-50 rounded-[2rem] p-8">
              <h3 className="font-bold text-slate-900 mb-6 flex items-center text-xl">
                 <MessageCircle className="mr-2 text-indigo-600" size={24}/> Discussion
              </h3>
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                 {currentComments.length > 0 ? currentComments.map(comment => (
                    <div key={comment.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                       <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center space-x-2">
                             <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-600">
                                {comment.userName.charAt(0)}
                             </div>
                             <span className="font-bold text-sm text-slate-900">{comment.userName}</span>
                          </div>
                          <span className="text-xs text-slate-400">{new Date(comment.timestamp).toLocaleDateString()}</span>
                       </div>
                       <p className="text-slate-600 text-sm ml-10">{comment.text}</p>
                    </div>
                 )) : <p className="text-slate-400 text-center text-sm py-4 italic">No comments yet. Be the first to share your thoughts!</p>}
              </div>
              
              <div className="relative">
                 <input 
                    type="text" 
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                    placeholder="Add to the discussion..."
                    className="w-full pl-6 pr-14 py-4 rounded-full border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white shadow-sm"
                 />
                 <button 
                    onClick={handlePostComment}
                    disabled={!commentInput.trim()}
                    className="absolute right-2 top-2 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                 >
                    <Send size={18} />
                 </button>
              </div>
           </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-6">
         <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
            <h3 className="font-bold text-slate-900 mb-4 text-lg">Your Progress</h3>
            <div className="relative pt-1">
               <div className="flex mb-2 items-center justify-between">
                  <div>
                     <span className="text-xs font-bold inline-block py-1 px-3 uppercase rounded-full text-indigo-700 bg-indigo-100">
                        {progressPercentage}% Done
                     </span>
                  </div>
                  <div className="text-right">
                     <span className="text-xs font-bold inline-block text-slate-500">
                        {completedCount}/{totalLessons} Lessons
                     </span>
                  </div>
               </div>
               <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-slate-100">
                  <div style={{ width: `${progressPercentage}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-700 ease-out"></div>
               </div>
            </div>
         </div>

         <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col max-h-[600px]">
            <div className="p-6 bg-[#0F172A] text-white border-b border-slate-800">
               <h3 className="font-bold text-lg">Course Content</h3>
               <p className="text-slate-400 text-sm truncate">{selectedCourse.title}</p>
            </div>
            <div className="overflow-y-auto custom-scrollbar flex-1 p-2 space-y-2">
               {selectedCourse.lessons.map((lesson, idx) => {
                  const isActive = activeLesson.id === lesson.id;
                  return (
                     <button 
                        key={lesson.id} 
                        onClick={() => setActiveLesson(lesson)}
                        className={`w-full p-4 flex items-center space-x-4 rounded-xl transition-all duration-200 text-left group ${isActive ? 'bg-indigo-50 shadow-sm ring-1 ring-indigo-200' : 'hover:bg-slate-50'}`}
                     >
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                            lesson.completed 
                            ? 'bg-green-100 text-green-600' 
                            : isActive 
                              ? 'bg-indigo-600 text-white' 
                              : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                        }`}>
                           {lesson.completed ? <Check size={16} /> : (lesson.type === 'quiz' ? 'Q' : idx + 1)}
                        </div>
                        <div className="flex-1 min-w-0">
                           <h4 className={`text-sm font-semibold truncate ${isActive ? 'text-indigo-900' : 'text-slate-700'}`}>{lesson.title}</h4>
                           <div className="flex items-center text-xs text-slate-400 mt-1 space-x-2">
                              <span className="capitalize">{lesson.type}</span>
                              <span>•</span>
                              <span>15m</span>
                           </div>
                        </div>
                        {isActive && <Play size={16} className="text-indigo-600 fill-current" />}
                     </button>
                  );
               })}
            </div>
         </div>
         
         <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-200">
            <div className="flex items-center space-x-4 mb-6">
               <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm shadow-inner">
                  <Users size={24} />
               </div>
               <div>
                  <p className="text-xs text-indigo-200 uppercase tracking-wider font-bold">Instructor</p>
                  <h4 className="font-bold text-lg">{selectedCourse.instructor}</h4>
               </div>
            </div>
            <a href="https://saweria.co/albaniajhh" target="_blank" rel="noopener noreferrer" className="block w-full bg-white text-indigo-700 font-bold text-center py-4 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg transform hover:-translate-y-1">
               <Coffee className="inline-block mr-2" size={18} /> Support Creator
            </a>
         </div>

         {isLastLesson && (
            <button onClick={handleComplete} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-[1.5rem] shadow-lg shadow-green-200 transition-all transform hover:scale-[1.02] flex items-center justify-center space-x-2">
               <Award size={20} />
               <span>Claim Certificate</span>
            </button>
         )}
      </div>
    </div>
  );
};

const BuilderView: React.FC<BuilderViewProps> = ({ user, courses, setCourses, setView }) => {
  const [topic, setTopic] = useState('');
  const [desc, setDesc] = useState('');
  const [videoLink, setVideoLink] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleMagic = async () => {
      if(!topic) return;
      setIsGenerating(true);
      const suggestion = await generateQuickSuggestion(topic);
      setDesc(suggestion);
      setIsGenerating(false);
  }

  const handlePublish = () => {
      if (!topic || !desc) {
          alert("Please fill in details.");
          return;
      }
      
      const cleanVideoId = getYouTubeId(videoLink) || "dQw4w9WgXcQ";

      const newCourse: Course = {
          id: Date.now().toString(),
          title: topic,
          instructor: user.name,
          description: desc,
          thumbnail: `https://picsum.photos/400/225?random=${Date.now()}`,
          tags: ["Community"],
          totalStudents: 0,
          lessons: [{
              id: `l-${Date.now()}`,
              title: "Introduction",
              description: "Welcome to the course.",
              type: 'video',
              youtubeId: cleanVideoId,
              completed: false
          }]
      };
      setCourses([newCourse, ...courses]);
      setView('HOME');
      alert("Course Published!");
  };

  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 p-10 border border-slate-100">
        <div className="flex items-center space-x-4 mb-8">
           <div className="bg-indigo-100 p-3 rounded-2xl">
              <PlusCircle size={32} className="text-indigo-600" />
           </div>
           <div>
              <h2 className="text-3xl font-bold text-slate-900">Create Course</h2>
              <p className="text-slate-500">Share your knowledge with the community</p>
           </div>
        </div>
        
        <div className="space-y-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Course Title</label>
            <input 
              type="text" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all" 
              placeholder="e.g. Advanced Basket Weaving"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
               <label className="text-sm font-bold text-slate-700">Description</label>
               <button 
                 onClick={handleMagic}
                 disabled={isGenerating || !topic}
                 className="text-xs flex items-center text-indigo-600 hover:text-indigo-700 font-bold bg-indigo-50 px-3 py-1 rounded-full disabled:opacity-50"
               >
                 <Sparkles size={12} className="mr-1" />
                 {isGenerating ? 'Magic...' : 'AI Assist'}
               </button>
            </div>
            <textarea 
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all h-32 resize-none" 
              placeholder="What will students learn in this course?"
            />
          </div>

          <div className="space-y-2">
             <label className="text-sm font-bold text-slate-700 ml-1">First Lesson Video (YouTube URL or ID)</label>
             <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 font-medium">Link:</span>
                <input 
                  type="text" 
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  className="w-full px-6 py-4 pl-14 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono text-sm" 
                  placeholder="e.g., dQw4w9WgXcQ or https://youtu.be/..." 
                />
             </div>
          </div>

          <button 
              onClick={handlePublish}
              className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-colors shadow-xl shadow-indigo-200 mt-4"
          >
            Publish Course
          </button>
        </div>
      </div>
    </div>
  );
};

const DashboardView: React.FC<DashboardViewProps> = ({ user, courses }) => (
  <div className="space-y-8 animate-in fade-in">
    <div className="bg-[#0F172A] rounded-[2.5rem] p-10 shadow-xl flex items-center space-x-8 text-white relative overflow-hidden">
      <div className="relative z-10 flex items-center space-x-8">
         <div className="h-24 w-24 bg-indigo-600 rounded-full flex items-center justify-center text-4xl border-4 border-slate-800 shadow-lg">
           {user.name.charAt(0)}
         </div>
         <div>
            <h2 className="text-3xl font-bold">{user.name}</h2>
            <p className="text-slate-400 mb-2">{user.email}</p>
            <span className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
               Active Learner
            </span>
         </div>
      </div>
      <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-indigo-900/50 to-transparent"></div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
       <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
            <div className="bg-yellow-100 p-2 rounded-lg mr-3">
               <Award className="text-yellow-600" size={20} />
            </div>
            Achievements
          </h3>
          <div className="flex flex-wrap gap-4">
             {user.badges.map(badge => (
               <div key={badge.id} className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 w-24 text-center hover:bg-white hover:shadow-md transition-all">
                  <span className="text-3xl mb-2 filter drop-shadow-sm">{badge.icon}</span>
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wide leading-tight">{badge.name}</span>
               </div>
             ))}
             <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 border-dashed w-24 opacity-60">
                  <span className="text-3xl mb-2 grayscale">🏆</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Next</span>
               </div>
          </div>
       </div>

       <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
            <div className="bg-green-100 p-2 rounded-lg mr-3">
               <CheckCircle className="text-green-600" size={20} />
            </div>
            Completed Courses
          </h3>
          {user.completedCourses.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-slate-400">
               <BookOpen size={40} className="mb-2 opacity-20" />
               <p className="text-sm">No courses completed yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {courses.filter(c => user.completedCourses.includes(c.id)).map(c => (
                <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-slate-100">
                  <div className="flex items-center space-x-3">
                     <img src={c.thumbnail} className="w-10 h-10 rounded-lg object-cover" alt="thumb"/>
                     <span className="text-sm font-bold text-slate-800">{c.title}</span>
                  </div>
                  <div className="bg-green-100 text-green-700 p-1.5 rounded-full">
                     <Award size={16} />
                  </div>
                </div>
              ))}
            </div>
          )}
       </div>
    </div>
  </div>
);

// --- Main App Component ---
const App = () => {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  
  // Database
  const [usersDb, setUsersDb] = useState<Record<string, string>>({
    "Alex Learner": "password123",
    "admin": "admin"
  });
  const [userEmails, setUserEmails] = useState<Record<string, string>>({
    "Alex Learner": "alex@example.com",
    "admin": "admin@edushare.com"
  });

  // Auth Inputs
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [emailInput, setEmailInput] = useState(''); 
  const [authError, setAuthError] = useState('');

  // App State
  const [view, setView] = useState<ViewState>('HOME');
  const [courses, setCourses] = useState<Course[]>(MOCK_COURSES);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [user, setUser] = useState<User>(MOCK_USER);

  // Discussion State
  const [discussions, setDiscussions] = useState<Record<string, DiscussionComment[]>>({
    "l1": [
      { id: "d1", userName: "Python Library", text: "Feel free to ask any questions about the setup here!", timestamp: Date.now() - 10000000 }
    ]
  });

  // Remove the recursive user effect, initialize with defaults
  useEffect(() => {
    if (user && !user.bookmarks) {
        // Safe update only if missing
        setUser(prev => ({ ...prev, bookmarks: [] }));
    }
  }, []); // Run once on mount to fix data structure if needed

  // Auth Logic
  const register_user = (username: string, password: string, email: string): boolean => {
    if (!username || !password || !email) {
      setAuthError("Please fill in all fields.");
      return false;
    }
    if (usersDb[username]) {
      setAuthError("Username already exists.");
      return false;
    }
    setUsersDb(prev => ({ ...prev, [username]: password }));
    setUserEmails(prev => ({ ...prev, [username]: email }));
    setAuthError("");
    setAuthMode('LOGIN');
    setEmailInput(''); 
    alert("Registration successful! Please login.");
    return true;
  };

  const login = (username: string, password: string): boolean => {
    if (usersDb[username]) {
      if (usersDb[username] === password) {
        setAuthError("");
        const email = userEmails[username] || 'user@example.com';
        setUser({ ...user, name: username, email: email, bookmarks: [] });
        setIsAuthenticated(true);
        return true;
      } else {
        setAuthError("Incorrect password.");
        return false;
      }
    } else {
      setAuthError("User not found.");
      return false;
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'LOGIN') {
      login(usernameInput, passwordInput);
    } else {
      register_user(usernameInput, passwordInput, emailInput);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setView('HOME');
    setUsernameInput('');
    setPasswordInput('');
    setEmailInput('');
    setAuthError('');
  };

  if (!isAuthenticated) {
    return <LandingPage 
      authMode={authMode}
      setAuthMode={setAuthMode}
      usernameInput={usernameInput}
      setUsernameInput={setUsernameInput}
      passwordInput={passwordInput}
      setPasswordInput={setPasswordInput}
      emailInput={emailInput}
      setEmailInput={setEmailInput}
      authError={authError}
      handleAuthSubmit={handleAuthSubmit}
    />;
  }

  return (
    <Layout currentView={view} setView={setView} onLogout={handleLogout}>
      {view === 'HOME' && (
        <HomeView 
          user={user} 
          courses={courses} 
          onCourseSelect={(course) => {
            setSelectedCourse(course);
            setActiveLesson(course.lessons[0]);
            setView('COURSE_DETAIL');
          }} 
        />
      )}
      {view === 'COURSE_DETAIL' && selectedCourse && activeLesson && (
        <CourseDetailView 
          user={user}
          setUser={setUser}
          selectedCourse={selectedCourse}
          setSelectedCourse={setSelectedCourse}
          activeLesson={activeLesson}
          setActiveLesson={setActiveLesson}
          courses={courses}
          setCourses={setCourses}
          discussions={discussions}
          setDiscussions={setDiscussions}
          setView={setView}
        />
      )}
      {view === 'BUILDER' && (
        <BuilderView 
          user={user}
          courses={courses}
          setCourses={setCourses}
          setView={setView}
        />
      )}
      {view === 'DASHBOARD' && (
        <DashboardView 
          user={user}
          courses={courses}
        />
      )}
      <ChatBot />
    </Layout>
  );
};

export default App;