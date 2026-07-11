import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Home,
  Calendar,
  Zap,
  Users,
  BookOpen,
  BarChart2,
  MessageSquare,
  Star,
  Shield,
  Info,
  Phone,
  Layout,
  Map,
  Folder,
  Award,
  Coffee,
  Command,
  ChevronRight,
} from 'lucide-react';

// Navigation commands registry
const NAV_COMMANDS = [
  { id: 'home', label: 'Home', description: 'Go to the homepage', path: '/', icon: Home, color: '#CC1111', category: 'Navigation', keywords: ['home', 'start', 'main', 'index'] },
  { id: 'events', label: 'Events', description: 'Browse all upcoming events', path: '/events', icon: Calendar, color: '#9999ff', category: 'Navigation', keywords: ['events', 'hackathon', 'workshop', 'meetup', 'seminar'] },
  { id: 'activities', label: 'Activities', description: 'Explore club activities', path: '/activities', icon: Zap, color: '#CC1111', category: 'Navigation', keywords: ['activities', 'clubs', 'tech', 'programming'] },
  { id: 'team', label: 'Core Team', description: 'Meet the NexaSphere core team', path: '/team', icon: Users, color: '#00c864', category: 'Navigation', keywords: ['team', 'members', 'core', 'people', 'who'] },
  { id: 'projects', label: 'Projects', description: 'Explore student projects', path: '/projects', icon: Folder, color: '#ffa500', category: 'Navigation', keywords: ['projects', 'portfolio', 'work', 'showcase'] },
  { id: 'roadmaps', label: 'Roadmaps', description: 'Learning roadmaps for various domains', path: '/roadmaps', icon: Map, color: '#00cfff', category: 'Navigation', keywords: ['roadmap', 'learning', 'path', 'guide', 'skills'] },
  { id: 'resources', label: 'Resources', description: 'Curated learning resources & library', path: '/resources', icon: BookOpen, color: '#cc88ff', category: 'Navigation', keywords: ['resources', 'library', 'books', 'links', 'reference'] },
  { id: 'about', label: 'About', description: 'About NexaSphere and GL Bajaj', path: '/about', icon: Info, color: '#4fc3f7', category: 'Navigation', keywords: ['about', 'glbajaj', 'college', 'institution', 'nexasphere'] },
  { id: 'contact', label: 'Contact', description: 'Get in touch with us', path: '/contact', icon: Phone, color: '#81c784', category: 'Navigation', keywords: ['contact', 'reach', 'email', 'message', 'help'] },
  { id: 'forum', label: 'Forum', description: 'Participate in discussions', path: '/forum', icon: MessageSquare, color: '#ffb74d', category: 'Navigation', keywords: ['forum', 'discussion', 'community', 'post', 'thread'] },
  { id: 'dashboard', label: 'Dashboard', description: 'Your personal dashboard', path: '/dashboard', icon: Layout, color: '#f06292', category: 'Navigation', keywords: ['dashboard', 'personal', 'profile', 'account'] },
  { id: 'analytics', label: 'Analytics', description: 'View platform analytics', path: '/analytics', icon: BarChart2, color: '#4db6ac', category: 'Navigation', keywords: ['analytics', 'stats', 'data', 'charts', 'metrics'] },
  { id: 'mentorship', label: 'Mentorship', description: 'Find mentors and learning sessions', path: '/mentorship', icon: Coffee, color: '#a1887f', category: 'Navigation', keywords: ['mentor', 'mentorship', 'guidance', 'coaching', 'learn'] },
  { id: 'sponsors', label: 'Sponsors', description: 'Our valued sponsors & partners', path: '/sponsors', icon: Star, color: '#ffd54f', category: 'Navigation', keywords: ['sponsor', 'partner', 'supporter', 'funding'] },
  { id: 'portfolio', label: 'Portfolio Builder', description: 'Build and showcase your portfolio', path: '/portfolio', icon: Award, color: '#ce93d8', category: 'Navigation', keywords: ['portfolio', 'resume', 'cv', 'showcase', 'profile'] },
  { id: 'apply', label: 'Apply / Join NexaSphere', description: 'Apply to become a NexaSphere member', path: '/apply', icon: Users, color: '#CC1111', category: 'Quick Actions', keywords: ['apply', 'join', 'membership', 'recruit', 'registration'] },
  { id: 'status', label: 'System Status', description: 'Check platform health and status', path: '/status', icon: Shield, color: '#80cbc4', category: 'Quick Actions', keywords: ['status', 'health', 'uptime', 'system', 'server'] },
];

function fuzzyMatch(text, query) {
  if (!query) return true;
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  if (t.includes(q)) return true;
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length;
}

function scoreMatch(item, query) {
  if (!query) return 0;
  const q = query.toLowerCase();
  const label = item.label.toLowerCase();
  const desc = (item.description || '').toLowerCase();
  const keywords = (item.keywords || []).join(' ').toLowerCase();
  if (label === q) return 100;
  if (label.startsWith(q)) return 90;
  if (label.includes(q)) return 80;
  if (keywords.includes(q)) return 60;
  if (desc.includes(q)) return 50;
  return 10;
}

function Highlight({ text, query }) {
  if (!query || !text) return <>{text}</>;
  const safe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = String(text).split(new RegExp(`(${safe})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} style={{ background: 'rgba(204,17,17,0.85)', color: '#fff', borderRadius: '3px', padding: '0 2px', fontWeight: 700 }}>{part}</mark>
        ) : (
          part
        )
      )}
    </>
  );
}

function CommandItem({ cmd, query, isFocused, onMouseEnter, onClick }) {
  const Icon = cmd.icon;
  return (
    <button
      data-cmd-item
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      role="option"
      aria-selected={isFocused}
      style={{
        width: '100%',
        textAlign: 'left',
        background: isFocused ? 'rgba(204,17,17,0.1)' : 'transparent',
        border: 'none',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        padding: '11px 20px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        transition: 'background 0.12s',
        color: 'var(--t1, #fff)',
        outline: isFocused ? '2px solid rgba(204,17,17,0.5)' : 'none',
        outlineOffset: '-2px',
      }}
    >
      <div style={{ width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, background: `${cmd.color}22`, border: `1px solid ${cmd.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={16} color={cmd.color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <Highlight text={cmd.label} query={query} />
        </div>
        {cmd.description && (
          <div style={{ color: 'var(--t2, rgba(255,255,255,0.55))', fontSize: '0.78rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <Highlight text={cmd.description} query={query} />
          </div>
        )}
      </div>
      <span style={{ fontSize: '0.68rem', fontFamily: "'Space Mono', monospace", color: 'var(--t3, rgba(255,255,255,0.3))', background: 'rgba(255,255,255,0.05)', padding: '2px 7px', borderRadius: '5px', flexShrink: 0 }}>
        {cmd.path}
      </span>
      <ChevronRight size={14} color="var(--t3, rgba(255,255,255,0.3))" style={{ flexShrink: 0 }} />
    </button>
  );
}

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [query, setQuery] = useState('');
  const [focusIdx, setFocusIdx] = useState(0);
  const [recentIds, setRecentIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ns_cmd_recent') || '[]');
    } catch {
      return [];
    }
  });

  const results = useMemo(() => {
    if (!query.trim()) {
      const recents = recentIds.map((id) => NAV_COMMANDS.find((c) => c.id === id)).filter(Boolean);
      const rest = NAV_COMMANDS.filter((c) => !recentIds.includes(c.id));
      return [...recents, ...rest];
    }
    return NAV_COMMANDS.filter(
      (cmd) =>
        fuzzyMatch(cmd.label, query) ||
        fuzzyMatch(cmd.description || '', query) ||
        (cmd.keywords || []).some((k) => fuzzyMatch(k, query))
    ).sort((a, b) => scoreMatch(b, query) - scoreMatch(a, query));
  }, [query, recentIds]);

  const grouped = useMemo(() => {
    if (query.trim()) return null;
    const groups = {};
    results.forEach((cmd) => {
      const cat = recentIds.includes(cmd.id) ? 'Recent' : cmd.category;
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(cmd);
    });
    return groups;
  }, [results, query, recentIds]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      setQuery('');
      setFocusIdx(0);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => { setFocusIdx(0); }, [results]);

  const execCommand = useCallback((cmd) => {
    setRecentIds((prev) => {
      const next = [cmd.id, ...prev.filter((id) => id !== cmd.id)].slice(0, 5);
      try { localStorage.setItem('ns_cmd_recent', JSON.stringify(next)); } catch {}
      return next;
    });
    onClose();
    navigate(cmd.path);
  }, [navigate, onClose]);

  useEffect(() => {
    if (!open) return;
    const fn = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); setFocusIdx((prev) => (prev < results.length - 1 ? prev + 1 : 0)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setFocusIdx((prev) => (prev > 0 ? prev - 1 : results.length - 1)); }
      if (e.key === 'Enter' && focusIdx >= 0 && focusIdx < results.length) { e.preventDefault(); execCommand(results[focusIdx]); }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [open, results, focusIdx, execCommand, onClose]);

  useEffect(() => {
    if (listRef.current && focusIdx >= 0) {
      const items = listRef.current.querySelectorAll('[data-cmd-item]');
      items[focusIdx]?.scrollIntoView({ block: 'nearest' });
    }
  }, [focusIdx]);

  const renderItems = () => {
    if (query.trim() || !grouped) {
      return results.map((cmd, idx) => (
        <CommandItem key={cmd.id} cmd={cmd} query={query} isFocused={focusIdx === idx} onMouseEnter={() => setFocusIdx(idx)} onClick={() => execCommand(cmd)} />
      ));
    }
    let globalIdx = 0;
    return Object.entries(grouped).map(([category, cmds]) => (
      <div key={category}>
        <div style={{ padding: '8px 20px 4px', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--t3, rgba(255,255,255,0.4))', fontFamily: "'Space Mono', monospace" }}>
          {category}
        </div>
        {cmds.map((cmd) => {
          const idx = globalIdx++;
          return <CommandItem key={cmd.id} cmd={cmd} query={query} isFocused={focusIdx === idx} onMouseEnter={() => setFocusIdx(idx)} onClick={() => execCommand(cmd)} />;
        })}
      </div>
    ));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          style={{ position: 'fixed', inset: 0, zIndex: 9100, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '80px 16px 32px' }}
          role="presentation"
        >
          <motion.div
            initial={{ y: -24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -12, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: '100%', maxWidth: '640px', background: 'var(--bg, #0d0d0d)', border: '1px solid rgba(204,17,17,0.3)', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 32px 100px rgba(0,0,0,0.65), 0 0 0 1px rgba(204,17,17,0.1), 0 0 60px rgba(204,17,17,0.06)' }}
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
          >
            {/* Input row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <Command size={18} color="var(--c1, #CC1111)" style={{ flexShrink: 0 }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search..."
                aria-label="Command palette search"
                id="command-palette-input"
                autoComplete="off"
                style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--t1, #fff)', fontSize: '1.05rem', fontFamily: "'Rajdhani', sans-serif" }}
              />
              <button onClick={onClose} aria-label="Close command palette" style={{ background: 'rgba(255,255,255,0.07)', border: 'none', cursor: 'pointer', color: 'var(--t2, rgba(255,255,255,0.6))', padding: '4px 9px', borderRadius: '6px', fontSize: '0.72rem', fontFamily: "'Space Mono', monospace", letterSpacing: '0.05em', flexShrink: 0 }}>
                ESC
              </button>
            </div>

            {/* Results */}
            <div ref={listRef} style={{ maxHeight: '440px', overflowY: 'auto' }} role="listbox" aria-label="Commands">
              {results.length === 0 && query.trim() && (
                <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--t2, rgba(255,255,255,0.5))' }}>
                  <Search size={32} color="rgba(204,17,17,0.4)" style={{ margin: '0 auto 12px' }} />
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '6px' }}>No commands for &ldquo;{query}&rdquo;</div>
                  <div style={{ fontSize: '0.82rem', opacity: 0.6 }}>Try a different keyword</div>
                </div>
              )}
              {renderItems()}
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '10px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '0.72rem', color: 'var(--t3, rgba(255,255,255,0.35))', fontFamily: "'Space Mono', monospace" }}>
              <span>?? navigate</span>
              <span>? select</span>
              <span>ESC close</span>
              <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Command size={10} />
                <span>+K toggle</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
