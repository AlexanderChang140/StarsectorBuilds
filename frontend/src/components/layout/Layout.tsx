import { Link, Outlet } from 'react-router';

import useAuth from '@/modules/auth/hooks/useAuth';

import layoutStyles from './Layout.module.css';
import navbarStyles from './Navbar.module.css';

export default function Layout() {
    const { user, logout } = useAuth();
    const username = user?.username;

    return (
        <div className={layoutStyles.layout}>
            <nav>
                <div className={navbarStyles.container}>
                    <div className={navbarStyles.items}>
                        <div className={navbarStyles.start}>
                            <Link to="/home" className={layoutStyles.title}>
                                StarSectorBuilds
                            </Link>
                            <Link to="/ships">Ships</Link>
                            <Link to="/weapons">Weapons</Link>
                            <Link to="/hullmods">Hullmods</Link>
                        </div>
                        <div id="middle"></div>
                        <div className={navbarStyles.end}>
                            {!user && <Link to="/auth">Login</Link>}
                            {user && (
                                <>
                                    <span>{username}</span>
                                    <button onClick={() => logout()}>
                                        Logout
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
            <main className={layoutStyles.background}>
                <Outlet />
            </main>
            <footer>Footer</footer>
        </div>
    );
}
