import { NavLink } from 'react-router-dom'
import { LayoutGrid, Play, GitBranch, Box, Info, Workflow } from 'lucide-react'
import axonIcon from '../../assets/axon-icon.png'
import axonTitle from '../../assets/axon-title.png'

const workspaceItems = [
  { to: '/', icon: LayoutGrid, label: 'Dashboard', end: true },
  { to: '/deliveries', icon: Play, label: 'Deliveries' },
]

const designItems = [
  { to: '/pipelines', icon: Workflow, label: 'Pipelines' },
  { to: '/pipelines/new', icon: GitBranch, label: 'Pipeline Creator' },
  { to: '/blocks', icon: Box, label: 'Building Blocks' },
]

const systemItems = [
  { to: '/about', icon: Info, label: 'About' },
]

export function Sidebar() {
  return (
    <aside
      className="flex flex-col shrink-0 h-full border-r"
      style={{
        width: 216,
        background: 'var(--axon-bg2)',
        borderColor: 'var(--axon-border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-2.5 px-4 py-[18px] border-b shrink-0"
        style={{ borderColor: 'var(--axon-border)' }}
      >
        <div
          className="flex items-center justify-center h-[50px] rounded-[7px] text-sm shrink-0"
        >
           <img src={axonIcon} alt="AXON" className="h-12 rounded-lg"/>
        </div>
        <div
          className="flex items-center justify-center h-[30px] rounded-[7px] text-sm shrink-0"
        >
          <img src={axonTitle} alt="AXON" className="h-4"/>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-2.5 flex flex-col gap-px overflow-y-auto">
        <span
          className="px-2.5 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.8px]"
          style={{ color: 'var(--axon-t4)' }}
        >
          Workspace
        </span>

        {workspaceItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] border transition-all duration-[130ms] cursor-pointer select-none',
                isActive
                  ? 'border-[rgba(111,95,232,0.18)] text-[var(--axon-nexus2)]'
                  : 'border-transparent text-[var(--axon-t2)] hover:text-[var(--axon-t1)]',
              ].join(' ')
            }
            style={({ isActive }) =>
              isActive ? { background: 'var(--axon-nx-glow)' } : undefined
            }
          >
            <Icon size={14} className="shrink-0" />
            {label}
          </NavLink>
        ))}

        <span
          className="px-2.5 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.8px]"
          style={{ color: 'var(--axon-t4)' }}
        >
          Design
        </span>

        {designItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/pipelines'}
            className={({ isActive }) =>
              [
                'flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] border transition-all duration-[130ms] cursor-pointer select-none',
                isActive
                  ? 'border-[rgba(111,95,232,0.18)] text-[var(--axon-nexus2)]'
                  : 'border-transparent text-[var(--axon-t2)] hover:text-[var(--axon-t1)]',
              ].join(' ')
            }
            style={({ isActive }) =>
              isActive ? { background: 'var(--axon-nx-glow)' } : undefined
            }
          >
            <Icon size={14} className="shrink-0" />
            {label}
          </NavLink>
        ))}

        <span
          className="px-2.5 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.8px]"
          style={{ color: 'var(--axon-t4)' }}
        >
          System
        </span>

        {systemItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] border transition-all duration-[130ms] cursor-pointer select-none',
                isActive
                  ? 'border-[rgba(111,95,232,0.18)] text-[var(--axon-nexus2)]'
                  : 'border-transparent text-[var(--axon-t2)] hover:text-[var(--axon-t1)]',
              ].join(' ')
            }
            style={({ isActive }) =>
              isActive ? { background: 'var(--axon-nx-glow)' } : undefined
            }
          >
            <Icon size={14} className="shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User area */}
      <div
        className="px-2 py-2.5 border-t shrink-0"
        style={{ borderColor: 'var(--axon-border)' }}
      >
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer">
          <div
            className="flex items-center justify-center w-[26px] h-[26px] rounded-full text-[10px] font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg, var(--axon-teal), var(--axon-blue))' }}
          >
            AK
          </div>
          <div>
            <div className="text-xs font-medium" style={{ color: 'var(--axon-t1)' }}>
              Arun Kumar
            </div>
            <div className="text-[10px]" style={{ color: 'var(--axon-t3)' }}>
              Platform Engineer
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
