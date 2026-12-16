import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { logout } from '../../../features/auth/authSlice'
import {
    removeAccessToken,
    removeAuthUser,
} from '../../../features/auth/services/authStorage'
import ThemeToggle from '../../../components/ui/theme/ThemeToggle'
import './PanelLayout.scss'

const navigationGroups = [
    {
        label: 'Management',
        items: [
            { label: 'Dashboard', to: '/panel', icon: '⌂', end: true },
            { label: 'Products', to: '/panel/products', icon: '▦' },
            { label: 'Categories', to: '/panel/categories', icon: '◫' },
            { label: 'Orders', to: '/panel/orders', icon: '▤' },
            { label: 'Comments', to: '/panel/comments', icon: '◌' },
            { label: 'Users', to: '/panel/users', icon: '♙' },
        ],
    },
    {
        label: 'System',
        items: [
            { label: 'Reports', to: '/panel/reports', icon: '▥' },
            { label: 'Settings', to: '/panel/settings', icon: '⚙' },
        ],
    },
]

function PanelLayout() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const { user } = useAppSelector((state) => state.auth)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [openMenu, setOpenMenu] = useState<'notifications' | 'profile' | null>(null)
    const [searchQuery, setSearchQuery] = useState('')

    const pageTitles: Record<string, string> = {
        '/panel': 'Dashboard',
        '/panel/products': 'Products',
        '/panel/categories': 'Categories',
        '/panel/orders': 'Orders',
        '/panel/comments': 'Comments',
        '/panel/users': 'Users',
        '/panel/reports': 'Reports',
        '/panel/settings': 'Settings',
    }
    const currentTitle = pageTitles[location.pathname] ?? 'Panel'
    const adminName = user?.name?.trim() || 'Admin'
    const adminInitial = adminName.charAt(0).toUpperCase()

    useEffect(() => {
        const closeMenus = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpenMenu(null)
        }

        window.addEventListener('keydown', closeMenus)
        return () => window.removeEventListener('keydown', closeMenus)
    }, [])

    const handleLogout = () => {
        removeAuthUser()
        removeAccessToken()
        dispatch(logout())
        navigate('/login', { replace: true })
    }

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const query = searchQuery.trim()
        if (query) navigate(`/panel/products?search=${encodeURIComponent(query)}`)
    }

    return (
        <div className="panel-layout">
            <button
                type="button"
                className="panel-menu-toggle"
                aria-label={isSidebarOpen ? 'Close panel menu' : 'Open panel menu'}
                aria-expanded={isSidebarOpen}
                onClick={() => setIsSidebarOpen((isOpen) => !isOpen)}
            >
                <span />
                <span />
                <span />
            </button>

            <aside className={`panel-sidebar${isSidebarOpen ? ' is-open' : ''}`}>
                <div className="panel-brand">
                    <span className="panel-brand-mark" aria-hidden="true">S</span>
                    <div>
                        <strong>Shop Admin</strong>
                        <span>Management Panel</span>
                    </div>
                </div>

                <nav className="panel-navigation" aria-label="Panel navigation">
                    {navigationGroups.map((group) => (
                        <div className="panel-navigation-group" key={group.label}>
                            <p className="panel-navigation-heading">{group.label}</p>
                            {group.items.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={'end' in item ? item.end : false}
                                    className={({ isActive }) =>
                                        `panel-nav-link${isActive ? ' is-active' : ''}`
                                    }
                                    onClick={() => setIsSidebarOpen(false)}
                                >
                                    <span className="panel-nav-icon" aria-hidden="true">
                                        {item.icon}
                                    </span>
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </nav>
                <div className="mt-3">
                <ThemeToggle />
                </div>

                <button
                    type="button"
                    className="panel-logout"
                    onClick={handleLogout}
                >
                    <span className="panel-nav-icon" aria-hidden="true">↪</span>
                    <span>Log out</span>
                </button>
            </aside>

            <div className="panel-main">
                <header className="panel-topbar">
                    <div className="panel-page-heading">
                        <span>Shop Admin</span>
                        <h1>{currentTitle}</h1>
                    </div>

                    <form className="panel-search" role="search" onSubmit={handleSearch}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M10.5 3a7.5 7.5 0 1 0 4.68 13.38l4.22 4.22 1.42-1.42-4.22-4.22A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z" />
                        </svg>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search panel..."
                            aria-label="Search panel"
                        />
                    </form>

                    <div className="panel-topbar-actions">
                        <button
                            type="button"
                            className="panel-home-button"
                            onClick={() => navigate('/')}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 3 2.5 11.1l1.35 1.58L5 11.69V20h5v-5h4v5h5v-8.31l1.15.99 1.35-1.58L12 3Zm5 15h-1v-5H8v5H7v-7.05l5-4.29 5 4.29V18Z" />
                            </svg>
                            <span>Home</span>
                        </button>

                        <div className="panel-dropdown">
                            <button
                                type="button"
                                className="panel-topbar-button"
                                aria-label="Notifications"
                                aria-expanded={openMenu === 'notifications'}
                                onClick={() => setOpenMenu((menu) =>
                                    menu === 'notifications' ? null : 'notifications'
                                )}
                            >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M18 16v-5a6 6 0 0 0-4.5-5.81V4a1.5 1.5 0 0 0-3 0v1.19A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2Zm-8 5h4a2 2 0 0 1-4 0Z" />
                                </svg>
                                <span className="panel-notification-badge">3</span>
                            </button>

                            {openMenu === 'notifications' && (
                                <div className="panel-dropdown-menu panel-notifications">
                                    <div className="panel-dropdown-title">
                                        <strong>Notifications</strong>
                                        <span>3 new</span>
                                    </div>
                                    <button type="button" className="panel-notification-item">
                                        <span className="panel-notification-dot" />
                                        <span>
                                            <strong>New order received</strong>
                                            <small>Order #1024 - 5 minutes ago</small>
                                        </span>
                                    </button>
                                    <button type="button" className="panel-notification-item">
                                        <span className="panel-notification-dot" />
                                        <span>
                                            <strong>Low stock alert</strong>
                                            <small>2 products need attention</small>
                                        </span>
                                    </button>
                                    <button type="button" className="panel-notification-item">
                                        <span className="panel-notification-dot" />
                                        <span>
                                            <strong>New admin comment</strong>
                                            <small>Review the latest feedback</small>
                                        </span>
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="panel-dropdown">
                            <button
                                type="button"
                                className="panel-profile-button"
                                aria-label="Open admin menu"
                                aria-expanded={openMenu === 'profile'}
                                onClick={() => setOpenMenu((menu) =>
                                    menu === 'profile' ? null : 'profile'
                                )}
                            >
                                {user?.image?.trim() ? (
                                    <img src={user.image.trim()} alt={adminName} />
                                ) : (
                                    <span className="panel-profile-avatar">{adminInitial}</span>
                                )}
                                <span className="panel-profile-copy">
                                    <strong>{adminName}</strong>
                                    <small>Administrator</small>
                                </span>
                                <svg className="panel-profile-chevron" viewBox="0 0 20 20" aria-hidden="true">
                                    <path d="m5 7.5 5 5 5-5" />
                                </svg>
                            </button>

                            {openMenu === 'profile' && (
                                <div className="panel-dropdown-menu panel-profile-menu">
                                    <button type="button" onClick={() => navigate('/profile')}>
                                        <span>Profile</span>
                                    </button>
                                    <button type="button" onClick={() => navigate('/panel/settings')}>
                                        <span>Settings</span>
                                    </button>
                                    <button type="button" className="panel-profile-logout" onClick={handleLogout}>
                                        <span>Log out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="panel-content">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export function PanelSection({ section }: { section: string }) {
    const currentSection = section
    const title = currentSection.charAt(0).toUpperCase() + currentSection.slice(1)

    return (
        <section className="panel-section">
            <p className="panel-section-eyebrow">Shop Management</p>
            <h1>{title}</h1>
            {currentSection === 'dashboard' ? (
                <p>Welcome to your store management panel.</p>
            ) : (
                <p>The {title.toLowerCase()} management page is coming soon.</p>
            )}
        </section>
    )
}

export default PanelLayout