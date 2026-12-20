import { useCallback, useEffect, useRef, useState } from 'react';
import './Navbar.css';
import CartSummary from '../../../features/cart/components/CartSummary';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { increaseCartQuantity, decreaseCartQuantity, clearCart, removeFromCart } from '../../../features/cart/cartSlice';
import { addToast } from '../../../features/feedback/feedbackSlice';
import { Link } from 'react-router-dom';
import ThemeToggle from '../../../components/ui/theme/ThemeToggle';

function Navbar() {
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const menuToggleRef = useRef<HTMLButtonElement>(null);
    const mobileMenuCloseRef = useRef<HTMLButtonElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const cartItems = useAppSelector(state => state.cart.items);
    const { isAuthenticated, user } = useAppSelector(state => state.auth);
    const dispatch = useAppDispatch();
    const accountLink = !isAuthenticated || !user
        ? { to: "/login", label: "Login" }
        : user.role === "admin"
            ? { to: "/panel", label: "Panel" }
            : { to: "/dashboard", label: "Dashboard" };

    const closeMobileMenu = useCallback((restoreFocus = true) => {
        setIsMobileMenuOpen(false);

        if (restoreFocus) {
            window.requestAnimationFrame(() => {
                menuToggleRef.current?.focus();
            });
        }
    }, []);

    useEffect(() => {
        if (!isMobileMenuOpen) return;

        const previousOverflow = document.body.style.overflow;
        const animationFrame = window.requestAnimationFrame(() => {
            mobileMenuCloseRef.current?.focus();
        });

        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeMobileMenu();
                return;
            }

            if (event.key === 'Tab') {
                const focusableElements = Array.from(
                    mobileMenuRef.current?.querySelectorAll<HTMLElement>(
                        'a[href], button:not([disabled])'
                    ) ?? []
                );

                if (focusableElements.length === 0) return;

                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (event.shiftKey && document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement.focus();
                } else if (
                    !event.shiftKey &&
                    document.activeElement === lastElement
                ) {
                    event.preventDefault();
                    firstElement.focus();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.cancelAnimationFrame(animationFrame);
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [closeMobileMenu, isMobileMenuOpen]);

    useEffect(() => {
        const closeMenuOnDesktop = () => {
            if (window.innerWidth > 768) {
                setIsMobileMenuOpen(false);
            }
        };

        window.addEventListener('resize', closeMenuOnDesktop);

        return () => window.removeEventListener('resize', closeMenuOnDesktop);
    }, []);

    return (
        <>
            <nav className="navbar">
                <div className="navbar-container">
                    {/* بخش سمت راست (لوگو و منوها در کنار هم) */}
                    <div className="navbar-left-group">
                        <Link
                            to="/"
                            className="navbar-brand"
                            onClick={() => closeMobileMenu(false)}
                        >
                            <span className="brand-icon">🛍️</span>
                            <span className="navbar-brand-label">Shop Management</span>
                        </Link>

                        <ul className="navbar-nav-links">
                            <li><Link className='nav-link' to="/">Home</Link></li>
                            <li><Link className='nav-link' to="/products">Products</Link></li>
                            <li><Link className='nav-link' to="/blog">Blog</Link></li>
                        </ul>
                    </div>

                    {/* دکمه سبد خرید در سمت چپ */}
                    <div className="navbar-actions">
                        <ThemeToggle />
                        <CartSummary
                            onClick={() => {
                                closeMobileMenu(false);
                                setIsCartOpen(true);
                            }}
                        />
                        {isAuthenticated && user && (
                            <Link
                                className="navbar-account-link navbar-profile-link"
                                to="/profile"
                                onClick={() => closeMobileMenu(false)}
                            >
                                Profile
                            </Link>
                        )}
                        <Link
                            className="navbar-account-link"
                            to={accountLink.to}
                            onClick={() => closeMobileMenu(false)}
                        >
                            {accountLink.label}
                        </Link>
                        <button
                            ref={menuToggleRef}
                            type="button"
                            className="navbar-menu-toggle"
                            aria-label={
                                isMobileMenuOpen
                                    ? "Close navigation menu"
                                    : "Open navigation menu"
                            }
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-navigation"
                            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
                        >
                            <span />
                            <span />
                            <span />
                        </button>
                    </div>
                </div>
            </nav>

            {isMobileMenuOpen && (
                <div
                    className="navbar-mobile-overlay"
                    onClick={() => closeMobileMenu()}
                >
                    <div
                        ref={mobileMenuRef}
                        id="mobile-navigation"
                        className="navbar-mobile-menu"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="mobile-navigation-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="navbar-mobile-menu__header">
                            <h2 id="mobile-navigation-title">Navigation</h2>
                            <button
                                ref={mobileMenuCloseRef}
                                type="button"
                                className="navbar-mobile-menu__close"
                                aria-label="Close navigation menu"
                                onClick={() => closeMobileMenu()}
                            >
                                &times;
                            </button>
                        </div>

                        <ul className="navbar-mobile-menu__links">
                            <li>
                                <Link
                                    className="navbar-mobile-menu__link"
                                    to="/"
                                    onClick={() => closeMobileMenu(false)}
                                >
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link
                                    className="navbar-mobile-menu__link"
                                    to="/products"
                                    onClick={() => closeMobileMenu(false)}
                                >
                                    Products
                                </Link>
                            </li>
                            <li>
                                <Link
                                    className="navbar-mobile-menu__link"
                                    to="/blog"
                                    onClick={() => closeMobileMenu(false)}
                                >
                                    Blog
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            )}

            {/* مودال / کشویی سبد خرید */}
            {isCartOpen && (
                <div className="cart-modal-overlay" onClick={() => setIsCartOpen(false)}>
                    <div className="cart-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="cart-modal-header">
                            <h3>Shopping Cart</h3>
                            <button
                                type="button"
                                className="close-modal-btn"
                                onClick={() => setIsCartOpen(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="cart-modal-body">
                            {cartItems.length === 0 ? (
                                <p className="empty-cart-text">
                                    Your selected products will appear here.
                                </p>
                            ) : (
                                <>
                                    <ul className='cartItems-list'>
                                        {cartItems.map(item => (
                                            <li className='cartItems-list-item' key={item.id}>
                                                <img src={item.image} alt={item.title} className="cartItems-list-item-image" />
                                                <div className="cart-item-details">
                                                    <p className="cart-item-title" title={item.title}>{item.title}</p>
                                                    <p className="cart-item-price">${item.price.toFixed(2)}</p>
                                                </div>
                                                <div className="cart-item-actions">
                                                    <button className="qty-btn" onClick={() => dispatch(increaseCartQuantity(item))}>
                                                        <i className="fa fa-solid fa-plus"></i>
                                                    </button>
                                                    <span className="cart-item-quantity">{item.quantity}</span>
                                                    <button className="qty-btn" onClick={() => dispatch(decreaseCartQuantity(item.id))}>
                                                        <i className="fa fa-solid fa-minus"></i>
                                                    </button>
                                                    <button className="qty-btn delete-btn" onClick={() => {
                                                        dispatch(removeFromCart(item.id))
                                                        dispatch(addToast({ id: `${Date.now()}-${item.id}`, type: "info", message: `${item.title} removed from cart` }))
                                                    }}>
                                                        <i className="fa fa-solid fa-trash"></i>
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="cart-modal-footer">
                                        <div className="cart-summary-total">
                                            <span>Total Amount:</span>
                                            <span className="cart-total-price">
                                                ${cartItems.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}
                                            </span>
                                        </div>

                                        <div className="cart-actions-container">
                                            <button className="checkout-btn" onClick={() => alert('Checkout button clicked!')}>
                                                Checkout
                                            </button>
                                            <button className="clear-cart-btn" onClick={() => dispatch(clearCart())}>
                                                Clear All
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Navbar;