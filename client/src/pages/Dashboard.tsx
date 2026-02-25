import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { 
  Search, 
  Moon, 
  Sun, 
  Plus, 
  Trash2, 
  MessageSquare,
  Globe,
  Youtube,
  Github,
  Twitter,
  Twitch,
  Code,
  Music,
  CloudLightning,
  ChevronDown,
  Command,
  Zap,
  Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import bgDark from "@/assets/bg-dark.png";
import bgLight from "@/assets/bg-light.png";

// Sound Effects System using Web Audio API
const playSound = (type: 'click' | 'hover' | 'success') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'hover') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    }
  } catch (e) {
    // Ignore audio errors
  }
};

const searchEngines = [
  { name: "Google", url: "https://www.google.com/search?q=" },
  { name: "DuckDuckGo", url: "https://duckduckgo.com/?q=" },
  { name: "Bing", url: "https://www.bing.com/search?q=" },
  { name: "Yandex", url: "https://yandex.com/search/?text=" },
  { name: "Brave", url: "https://search.brave.com/search?q=" },
];

const quickLinks = [
  { name: "GitHub", icon: Github, url: "https://github.com" },
  { name: "YouTube", icon: Youtube, url: "https://youtube.com" },
  { name: "Twitter", icon: Twitter, url: "https://twitter.com" },
  { name: "Twitch", icon: Twitch, url: "https://twitch.tv" },
  { name: "Reddit", icon: Globe, url: "https://reddit.com" },
  { name: "CodePen", icon: Code, url: "https://codepen.io" },
  { name: "Spotify", icon: Music, url: "https://spotify.com" },
  { name: "Figma", icon: Cpu, url: "https://figma.com" },
];

export default function Dashboard() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [engineIndex, setEngineIndex] = useState(0);
  const [showEngines, setShowEngines] = useState(false);
  
  // Todos state
  const [todos, setTodos] = useState<{id: number, text: string, done: boolean}[]>([]);
  const [newTodo, setNewTodo] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    const savedTodos = localStorage.getItem("nexus_todos");
    if (savedTodos) {
      try { setTodos(JSON.parse(savedTodos)); } catch (e) {}
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Command/Ctrl + K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    const handleClickOutside = () => setShowEngines(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('click', handleClickOutside);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('click', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("nexus_todos", JSON.stringify(todos));
    }
  }, [todos, mounted]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      playSound('click');
      window.open(`${searchEngines[engineIndex].url}${encodeURIComponent(searchQuery)}`, "_blank");
      setSearchQuery("");
    }
  };

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim()) {
      playSound('click');
      setTodos([...todos, { id: Date.now(), text: newTodo.trim(), done: false }]);
      setNewTodo("");
    }
  };

  const toggleTodo = (id: number) => {
    playSound('click');
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const removeTodo = (id: number) => {
    playSound('click');
    setTodos(todos.filter(t => t.id !== id));
  };

  if (!mounted) return null;

  const currentBg = theme === 'dark' ? bgDark : bgLight;
  
  const formatTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; 
    return { time: `${hours}:${minutes}`, ampm };
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const { time: timeStr, ampm } = formatTime(time);

  return (
    <div 
      className="min-h-screen w-full relative overflow-hidden flex items-center justify-center p-4 md:p-8 transition-colors duration-1000"
      style={{
        backgroundImage: `url(${currentBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Background Overlay for better readability */}
      <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px] z-0"></div>

      {/* Main Content Grid */}
      <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-[85vh]">
        
        {/* Left Column: Clock & Search */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Top Bar: Weather & Theme Toggle */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-between items-center glass-panel rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <CloudLightning className="text-primary h-6 w-6" />
              <div className="font-mono text-lg font-medium">
                24°C <span className="text-muted-foreground ml-2">Neo-Tokyo</span>
              </div>
            </div>
            
            <button 
              onClick={() => {
                playSound('click');
                setTheme(theme === 'dark' ? 'light' : 'dark');
              }}
              onMouseEnter={() => playSound('hover')}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
              data-testid="btn-theme-toggle"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5 text-accent" /> : <Moon className="h-5 w-5 text-primary" />}
            </button>
          </motion.div>

          {/* Clock Widget */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-panel rounded-3xl p-8 md:p-12 flex flex-col items-center justify-center relative overflow-hidden"
          >
            {/* Subtle glow behind clock */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 blur-[100px] rounded-full z-0"></div>
            
            <div className="relative z-10 flex items-baseline gap-4">
              <h1 className="font-display text-7xl md:text-9xl font-bold text-glow tracking-wider">
                {timeStr}
              </h1>
              <span className="font-display text-2xl md:text-4xl text-primary font-bold">{ampm}</span>
            </div>
            <p className="font-mono text-xl md:text-2xl text-muted-foreground mt-4 uppercase tracking-[0.2em]">
              {formatDate(time)}
            </p>
          </motion.div>

          {/* Search Widget */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={`glass-panel rounded-2xl p-2 relative flex items-center group focus-within:ring-2 ring-primary/50 transition-all ${showEngines ? 'z-50' : 'z-20'}`}
          >
            <div className="relative">
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowEngines(!showEngines);
                }}
                onMouseEnter={() => playSound('hover')}
                className="flex items-center gap-2 px-4 py-3 rounded-xl hover:bg-white/10 transition-colors font-mono text-sm"
              >
                {searchEngines[engineIndex].name}
                <ChevronDown className="h-4 w-4 opacity-50" />
              </button>
              
              <AnimatePresence>
                {showEngines && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-48 glass-panel rounded-xl overflow-hidden z-50 py-2"
                  >
                    {searchEngines.map((engine, idx) => (
                      <button
                        key={engine.name}
                        onClick={() => {
                          playSound('click');
                          setEngineIndex(idx);
                          setShowEngines(false);
                          searchInputRef.current?.focus();
                        }}
                        onMouseEnter={() => playSound('hover')}
                        className={`w-full text-left px-4 py-2 text-sm font-mono transition-colors hover:bg-primary/20 ${idx === engineIndex ? 'text-primary font-bold' : ''}`}
                      >
                        {engine.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-[1px] h-8 bg-border mx-2"></div>

            <form onSubmit={handleSearch} className="flex-1 flex items-center relative">
              <Search className="h-5 w-5 text-muted-foreground ml-2 absolute pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Initialize search sequence..."
                className="w-full bg-transparent border-none outline-none text-lg font-mono px-10 py-3 placeholder:text-muted-foreground/50"
                data-testid="input-search"
              />
              <div className="hidden md:flex items-center gap-1 absolute right-4 pointer-events-none opacity-50 font-mono text-xs">
                <Command className="h-3 w-3" />
                <span>K</span>
              </div>
            </form>
          </motion.div>

          {/* Quick Links Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {quickLinks.map((link, idx) => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => playSound('hover')}
                onClick={() => playSound('click')}
                className="glass-panel glass-panel-hover rounded-xl p-4 flex flex-col items-center justify-center gap-3 group"
              >
                <div className="p-3 rounded-full bg-white/5 group-hover:bg-primary/20 transition-colors">
                  <link.icon className="h-6 w-6 group-hover:text-primary transition-colors" />
                </div>
                <span className="font-mono text-sm">{link.name}</span>
              </a>
            ))}
          </motion.div>

        </div>

        {/* Right Column: Tools & Widgets */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-full">
          
          {/* AI Placeholder */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass-panel rounded-2xl p-6 flex flex-col relative overflow-hidden h-[300px]"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap className="w-32 h-32 text-primary" />
            </div>
            
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-glow">NEXUS AI</h3>
                <p className="font-mono text-xs text-primary">SYSTEM ONLINE // STANDBY</p>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-end relative z-10">
              <div className="glass-panel rounded-xl p-4 mb-4 backdrop-blur-md bg-black/20 border-white/5 text-sm font-mono text-muted-foreground">
                <p>&gt; Awaiting neural link connection...</p>
                <p className="mt-2 animate-pulse text-primary">_</p>
              </div>
              <div className="relative">
                <input 
                  type="text" 
                  disabled
                  placeholder="Chat sequence locked..."
                  className="w-full glass-panel rounded-xl px-4 py-3 text-sm font-mono opacity-50 cursor-not-allowed"
                />
              </div>
            </div>
          </motion.div>

          {/* Todo List */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="glass-panel rounded-2xl p-6 flex-1 flex flex-col min-h-[300px]"
          >
            <h3 className="font-display font-bold text-lg mb-4 text-glow-accent">DIRECTIVES</h3>
            
            <form onSubmit={addTodo} className="mb-4 relative">
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                placeholder="New directive..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm font-mono focus:outline-none focus:border-accent/50 transition-colors"
              />
              <button 
                type="submit"
                onMouseEnter={() => playSound('hover')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-accent/20 text-accent rounded-lg hover:bg-accent/40 transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              <AnimatePresence>
                {todos.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="h-full flex items-center justify-center opacity-50 font-mono text-sm"
                  >
                    No active directives
                  </motion.div>
                ) : (
                  todos.map((todo) => (
                    <motion.div
                      key={todo.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`group flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        todo.done 
                          ? 'bg-white/5 border-white/5 opacity-50' 
                          : 'bg-white/10 border-white/10 hover:border-accent/30'
                      }`}
                    >
                      <button
                        onClick={() => toggleTodo(todo.id)}
                        className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                          todo.done ? 'bg-accent border-accent text-white' : 'border-white/20 hover:border-accent'
                        }`}
                      >
                        {todo.done && <Zap className="h-3 w-3" />}
                      </button>
                      <span className={`flex-1 font-mono text-sm ${todo.done ? 'line-through text-muted-foreground' : ''}`}>
                        {todo.text}
                      </span>
                      <button
                        onClick={() => removeTodo(todo.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-destructive/70 hover:text-destructive hover:bg-destructive/20 rounded-md transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </motion.div>

        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--color-accent);
        }
      `}} />
    </div>
  );
}